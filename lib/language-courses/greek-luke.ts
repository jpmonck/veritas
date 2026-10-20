import type { CourseLesson } from './types'

const luke1 = '/word/read?book=Luke&chapter=1&translation=ESV'
const luke2 = '/word/read?book=Luke&chapter=2&translation=ESV'

export const lukeReaderLessons: CourseLesson[] = [
  {
    slug: 'luke-many-undertook',
    title: 'Many have undertaken',
    aim: 'Hear ἐπεχείρησαν as the aorist main verb: many undertook a narrative.',
    practices: ['Say Ἐπειδήπερ πολλοὶ ἐπεχείρησαν', 'Name the main verb of verse 1, then of verse 2'],
    passage: { reference: 'Luke 1:1–2', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'The aorist carries the story',
        body: 'The verb ἐπεχείρησαν is aorist. The English is have undertaken. It is the main verb. ἀνατάξασθαι is an infinitive, to set in order, and the main verb stays ἐπεχείρησαν. In verse 2 the main verb is the aorist παρέδοσαν. γενόμενοι is a participle, those who became. Machen treats the aorist as the ordinary past of a narrative.',
      },
    ],
    steps: [
      {
        title: 'Since many undertook',
        body: 'Say the line. The grave on πολλοὶ softened because the verb follows.',
        lines: [
          { form: 'Ἐπειδήπερ πολλοὶ ἐπεχείρησαν', sound: 'e-pee-DAY-per pol-LOY e-pe-KHEE-ray-san', gloss: 'since many undertook', note: 'ἐπεχείρησαν is aorist, and it is the main verb.', href: '/lexicon/G2021' },
        ],
      },
      {
        title: 'A few words',
        body: 'The infinitive tells what they undertook. Verse 2 names the people who handed the story on.',
        lines: [
          { form: 'διήγησιν', sound: 'dee-AY-ghay-sin', gloss: 'a narrative', href: '/lexicon/G1335' },
          { form: 'πεπληροφορημένων', sound: 'pe-play-ro-fo-ray-ME-non', gloss: 'of the things accomplished', note: 'A participle. The things that have been accomplished.', href: '/lexicon/G4135' },
          { form: 'αὐτόπται καὶ ὑπηρέται γενόμενοι', sound: 'ow-TOP-tahee kahee hoo-pay-RE-tahee ghe-NO-me-noy', gloss: 'eyewitnesses and servants', note: 'γενόμενοι is a participle, not the main verb of verse 2.', href: '/lexicon/G845' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:1, and what tense is it?', answer: 'ἐπεχείρησαν. Aorist. The English is have undertaken.' },
      { prompt: 'What does ἀνατάξασθαι do in the line?', answer: 'It is an infinitive: to compile, to set the narrative in order. The main verb remains ἐπεχείρησαν.' },
      { prompt: 'What is the main verb of Luke 1:2?', answer: 'παρέδοσαν, they delivered them. γενόμενοι is a participle.' },
    ],
  },
  {
    slug: 'luke-it-seemed-good',
    title: 'It seemed good to me',
    aim: 'Read ἔδοξεν as the main verb, and ἵνα as purpose: in order that you may know.',
    practices: ['Say ἔδοξεν κἀμοὶ', 'Keep ἐπιγνῷς inside ἵνα, and κατηχήθης inside ὧν'],
    passage: { reference: 'Luke 1:3–4', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'In order that you may know',
        body: 'ἔδοξεν is aorist, and it is the main verb: it seemed good. ἵνα with ἐπιγνῷς is purpose, in order that you may know. Burton’s name for this ἵνα is purpose. ἐπιγνῷς stands inside ἵνα, so the main verb remains ἔδοξεν. κατηχήθης stands inside the relative ὧν.',
      },
    ],
    steps: [
      {
        title: 'It seemed good',
        body: 'The grave on κἀμοὶ softened because another word follows. κἀμοὶ is καί and me, written as one word.',
        lines: [
          { form: 'ἔδοξεν κἀμοὶ', sound: 'E-dox-en ka-MOY', gloss: 'it seemed good to me also', note: 'ἔδοξεν is aorist, and it is the main verb.', href: '/lexicon/G1380' },
          { form: 'γράψαι κράτιστε Θεόφιλε', sound: 'GRA-psahee KRA-tee-ste the-O-fee-le', gloss: 'to write, most excellent Theophilus', note: 'γράψαι is an infinitive.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'In order that',
        body: 'The purpose clause tells why he writes. The relative tells which matters.',
        lines: [
          { form: 'ἵνα ἐπιγνῷς', sound: 'HEE-na e-pee-GNOCE', gloss: 'in order that you may know', note: 'Purpose. ἐπιγνῷς stands inside ἵνα.', href: '/lexicon/G2443' },
          { form: 'ὧν κατηχήθης', sound: 'HON ka-tay-KHAY-thace', gloss: 'concerning the things you were taught', note: 'κατηχήθης stands inside the relative ὧν.', href: '/lexicon/G2727' },
          { form: 'ἀσφάλειαν', sound: 'as-FA-lee-an', gloss: 'the certainty', href: '/lexicon/G803' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:3–4?', answer: 'ἔδοξεν, it seemed good.' },
      { prompt: 'What does ἵνα ἐπιγνῷς mean here?', answer: 'In order that you may know. Burton calls this purpose.' },
      { prompt: 'Where does κατηχήθης sit?', answer: 'Inside the relative ὧν. It is not the main verb.' },
    ],
  },
  {
    slug: 'luke-a-priest-named-zechariah',
    title: 'A priest named Zechariah',
    aim: 'Hear Ἐγένετο as there was: a priest named Zechariah.',
    practices: ['Say Ἐγένετο', 'Name Zechariah, his division, and Elizabeth'],
    passage: { reference: 'Luke 1:5', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'There was a priest',
        body: 'Ἐγένετο is aorist, and it is the main verb. The English is there was. ὀνόματι is in the dative: by name. The line names the priest, then his wife.',
      },
    ],
    steps: [
      {
        title: 'There was a priest',
        body: 'Say the naming line. Ἐγένετο opens the story the way a Hebrew narrative often opens.',
        lines: [
          { form: 'Ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'there was', note: 'Aorist. The main verb.', href: '/lexicon/G1096' },
          { form: 'ἱερεύς τις ὀνόματι Ζαχαρίας', sound: 'hee-e-RYOOCE tis o-NO-ma-tee dza-kha-REE-as', gloss: 'a priest named Zechariah', href: '/lexicon/G2197' },
        ],
      },
      {
        title: 'A few words',
        body: 'His division, his wife, and her name.',
        lines: [
          { form: 'ἐξ ἐφημερίας Ἀβιά', sound: 'ex e-fay-me-REE-as a-bee-A', gloss: 'of the division of Abijah', href: '/lexicon/G2183' },
          { form: 'γυνὴ αὐτῷ', sound: 'goo-NAY ow-TO', gloss: 'and he had a wife', note: 'A wife to him.', href: '/lexicon/G1135' },
          { form: 'τὸ ὄνομα αὐτῆς Ἐλισάβετ', sound: 'to O-no-ma ow-TACE e-lee-SA-bet', gloss: 'and her name was Elizabeth', href: '/lexicon/G1665' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:5?', answer: 'Ἐγένετο. There was.' },
      { prompt: 'How does the line give his name?', answer: 'ὀνόματι Ζαχαρίας: by name, Zechariah.' },
      { prompt: 'Who is named last in the verse?', answer: 'Ἐλισάβετ, his wife.' },
    ],
  },
  {
    slug: 'luke-both-were-righteous',
    title: 'They were both righteous',
    aim: 'Hear ἦσαν as the imperfect of I am: they were righteous, and they had no child.',
    practices: ['Say ἦσαν δὲ δίκαιοι ἀμφότεροι', 'Keep the ἦν after καθότι inside that clause'],
    passage: { reference: 'Luke 1:6–7', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'They were',
        body: 'ἦσαν is imperfect of the verb to be. The English is they were. It is the main verb of verse 6. In verse 7 the main denial is οὐκ ἦν: there was not a child to them. The next ἦν stands inside καθότι, because Elizabeth was barren. The last ἦσαν is the main verb of the closing clause: both were advanced in days. Machen reads this imperfect as a state that was going on.',
      },
    ],
    steps: [
      {
        title: 'Both righteous',
        body: 'Say the line. πορευόμενοι is a participle: walking.',
        lines: [
          { form: 'ἦσαν δὲ δίκαιοι ἀμφότεροι', sound: 'AY-san de DEE-kahee-oy am-FO-te-roy', gloss: 'and they were both righteous', note: 'ἦσαν is imperfect, and it is the main verb.', href: '/lexicon/G1510' },
          { form: 'πορευόμενοι', sound: 'po-ryoo-O-me-noy', gloss: 'walking', note: 'A participle.', href: '/lexicon/G4198' },
          { form: 'ἄμεμπτοι', sound: 'A-memp-toy', gloss: 'blameless', href: '/lexicon/G273' },
        ],
      },
      {
        title: 'No child',
        body: 'The because-clause has its own verb. It is not the main verb of the denial.',
        lines: [
          { form: 'οὐκ ἦν αὐτοῖς τέκνον', sound: 'ook AYN ow-TOICE TEK-non', gloss: 'they had no child', note: 'ἦν is the main verb of this denial.', href: '/lexicon/G1510' },
          { form: 'καθότι ἦν ἡ Ἐλισάβετ στεῖρα', sound: 'ka-THO-tee AYN hay e-lee-SA-bet STEE-ra', gloss: 'because Elizabeth was barren', note: 'ἦν stands inside καθότι.', href: '/lexicon/G1510' },
          { form: 'ἀμφότεροι προβεβηκότες ἐν ταῖς ἡμέραις αὐτῶν ἦσαν', sound: 'am-FO-te-roy pro-be-bay-KO-tes en TAHEECE hay-ME-raheece ow-TON AY-san', gloss: 'and both were advanced in years', note: 'ἦσαν is the main verb of this clause. προβεβηκότες is a participle.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἦσαν, and what does it mean?', answer: 'Imperfect. They were. A state that was going on.' },
      { prompt: 'Which verb stands inside καθότι?', answer: 'ἦν. Because Elizabeth was barren.' },
      { prompt: 'What is the main verb of the last clause of verse 7?', answer: 'ἦσαν. Both were advanced in years.' },
    ],
  },
  {
    slug: 'luke-chosen-by-lot',
    title: 'He was chosen by lot',
    aim: 'Hear ἔλαχεν as the aorist main verb: his lot was to burn incense.',
    practices: ['Say ἔλαχεν τοῦ θυμιᾶσαι', 'Hear ἦν with προσευχόμενον as the crowd was praying'],
    passage: { reference: 'Luke 1:8–10', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'The lot fell',
        body: 'ἔλαχεν is aorist, and it is the main verb of verse 9: he was chosen by lot. θυμιᾶσαι is an infinitive, to burn incense. εἰσελθὼν is a participle, when he entered. In verse 10 ἦν with the participle προσευχόμενον says the crowd was praying. ἱερατεύειν is an infinitive inside ἐν τῷ, while he was serving.',
      },
    ],
    steps: [
      {
        title: 'His lot',
        body: 'Say the line. The infinitive names the duty the lot gave him.',
        lines: [
          { form: 'ἔλαχεν τοῦ θυμιᾶσαι', sound: 'E-la-khen TOO thoo-mee-A-sahee', gloss: 'he was chosen by lot to burn incense', note: 'ἔλαχεν is aorist, and it is the main verb. θυμιᾶσαι is an infinitive.', href: '/lexicon/G2975' },
          { form: 'εἰσελθὼν εἰς τὸν ναὸν', sound: 'ee-sel-THON ice ton na-ON', gloss: 'entering the temple', note: 'εἰσελθὼν is a participle.', href: '/lexicon/G1525' },
        ],
      },
      {
        title: 'A few words',
        body: 'The service, and the crowd outside.',
        lines: [
          { form: 'ἐν τῷ ἱερατεύειν', sound: 'en TO hee-e-ra-TYOO-in', gloss: 'while he was serving as priest', note: 'ἱερατεύειν is an infinitive.', href: '/lexicon/G2407' },
          { form: 'πᾶν τὸ πλῆθος ἦν τοῦ λαοῦ προσευχόμενον', sound: 'PAN to PLAY-thos AYN TOO la-OO pro-syoo-KHO-me-non', gloss: 'the whole crowd of the people was praying', note: 'ἦν is imperfect, with the participle προσευχόμενον.', href: '/lexicon/G1510' },
          { form: 'ὥρᾳ τοῦ θυμιάματος', sound: 'HO-ra TOO thoo-mee-A-ma-tos', gloss: 'at the hour of incense', href: '/lexicon/G2368' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:9?', answer: 'ἔλαχεν. He was chosen by lot.' },
      { prompt: 'What is θυμιᾶσαι?', answer: 'An infinitive: to burn incense.' },
      { prompt: 'How does verse 10 say the crowd was praying?', answer: 'ἦν with the participle προσευχόμενον.' },
    ],
  },
  {
    slug: 'luke-an-angel-appeared',
    title: 'An angel of the Lord appeared',
    aim: 'Hear Ὤφθη as the aorist: an angel appeared, and Zechariah was troubled.',
    practices: ['Say Ὤφθη δὲ αὐτῷ ἄγγελος κυρίου', 'Keep ἰδών a participle'],
    passage: { reference: 'Luke 1:11–12', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He appeared',
        body: 'Ὤφθη is aorist, and it is the main verb: there appeared. The English is appeared. ἑστὼς is a participle: standing. ἐταράχθη is aorist passive: he was troubled. Robertson notes that this passive aorist presents the man as the one who receives the shock. ἰδών is a participle: when he saw. ἐπέπεσεν is aorist: fear fell on him.',
      },
    ],
    steps: [
      {
        title: 'An angel appeared',
        body: 'Say the line. The participle tells how the angel was standing.',
        lines: [
          { form: 'Ὤφθη δὲ αὐτῷ ἄγγελος κυρίου', sound: 'OF-thay de ow-TO ANG-ghe-los koo-REE-oo', gloss: 'an angel of the Lord appeared to him', note: 'Ὤφθη is aorist, and it is the main verb.', href: '/lexicon/G3700' },
          { form: 'ἑστὼς', sound: 'he-STOCE', gloss: 'standing', note: 'A participle.', href: '/lexicon/G2476' },
        ],
      },
      {
        title: 'Zechariah was troubled',
        body: 'The seeing is a participle. The fear has its own verb.',
        lines: [
          { form: 'ἐταράχθη Ζαχαρίας ἰδών', sound: 'e-ta-RAKH-thay dza-kha-REE-as ee-DON', gloss: 'Zechariah was troubled when he saw him', note: 'ἐταράχθη is aorist. ἰδών is a participle.', href: '/lexicon/G5015' },
          { form: 'φόβος ἐπέπεσεν ἐπ᾽ αὐτόν', sound: 'FO-bos e-PE-pe-sen ep ow-TON', gloss: 'and fear fell upon him', href: '/lexicon/G1968' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is Ὤφθη, and what is the English?', answer: 'Aorist. There appeared, an angel of the Lord appeared.' },
      { prompt: 'What does ἰδών do?', answer: 'It is a participle: when he saw him. The main verb of that clause is ἐταράχθη.' },
      { prompt: 'What fell on Zechariah?', answer: 'φόβος, fear. The verb is ἐπέπεσεν.' },
    ],
  },
  {
    slug: 'luke-do-not-be-afraid',
    title: 'Do not be afraid, Zechariah',
    aim: 'Hear μὴ φοβοῦ as the present imperative, and γεννήσει as the future: she will bear a son.',
    practices: ['Say μὴ φοβοῦ Ζαχαρία', 'Keep εἰσηκούσθη inside διότι'],
    passage: { reference: 'Luke 1:13–14', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Do not fear',
        body: 'μὴ φοβοῦ is a present imperative: do not be afraid. It is the main verb of the command. εἰσηκούσθη is aorist, your prayer has been heard, and it stands inside διότι, for. γεννήσει and καλέσεις are future: she will bear a son, and you shall call his name John. ἔσται is future: there will be joy.',
      },
    ],
    steps: [
      {
        title: 'Do not fear',
        body: 'Say the command, then the future.',
        lines: [
          { form: 'μὴ φοβοῦ Ζαχαρία', sound: 'may fo-BOO dza-kha-REE-a', gloss: 'do not be afraid, Zechariah', note: 'Present imperative. The main verb of the command.', href: '/lexicon/G5399' },
          { form: 'διότι εἰσηκούσθη', sound: 'dee-O-tee ee-say-KOO-sthay', gloss: 'for your prayer has been heard', note: 'εἰσηκούσθη is aorist, and it stands inside διότι.', href: '/lexicon/G1522' },
          { form: 'ἡ γυνή σου Ἐλισάβετ γεννήσει υἱόν σοι', sound: 'hay goo-NAY soo e-lee-SA-bet ghen-NAY-see hwee-ON soy', gloss: 'your wife Elizabeth will bear you a son', note: 'γεννήσει is future.', href: '/lexicon/G1080' },
        ],
      },
      {
        title: 'A few words',
        body: 'The name, and the joy.',
        lines: [
          { form: 'καλέσεις τὸ ὄνομα αὐτοῦ Ἰωάννην', sound: 'ka-LE-sice to O-no-ma ow-TOO ee-o-AN-nayn', gloss: 'and you shall call his name John', note: 'καλέσεις is future.', href: '/lexicon/G2564' },
          { form: 'ἔσται χαρά', sound: 'E-stahee kha-RA', gloss: 'and you will have joy', note: 'ἔσται is future.', href: '/lexicon/G1510' },
          { form: 'χαρήσονται', sound: 'kha-RAY-son-tahee', gloss: 'they will rejoice', note: 'Future.', href: '/lexicon/G5463' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of imperative is φοβοῦ?', answer: 'Present imperative: do not be afraid.' },
      { prompt: 'Where does εἰσηκούσθη sit, and what tense is it?', answer: 'Inside διότι. It is aorist. The English is has been heard.' },
      { prompt: 'What tense is γεννήσει?', answer: 'Future. She will bear a son.' },
    ],
  },
  {
    slug: 'luke-he-will-be-great',
    title: 'He will be great',
    aim: 'Hear ἔσται as future, and οὐ μὴ πίῃ as the strong he must not drink.',
    practices: ['Say ἔσται γὰρ μέγας', 'Mark ἐπιστρέψαι and ἑτοιμάσαι as infinitives'],
    passage: { reference: 'Luke 1:15–17', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He must not drink',
        body: 'ἔσται is future: he will be great. It is the main verb of that clause. οὐ μὴ πίῃ is a strong denial. Burton’s name for οὐ μὴ with the subjunctive is a denial that expects no: he must not drink. ἐπιστρέψει and προελεύσεται are future main verbs: he will turn, he will go before. ἐπιστρέψαι and ἑτοιμάσαι are infinitives: to turn, to make ready.',
      },
    ],
    steps: [
      {
        title: 'He will be great',
        body: 'Say the future, then the denial.',
        lines: [
          { form: 'ἔσται γὰρ μέγας', sound: 'E-stahee gar ME-gas', gloss: 'for he will be great', note: 'ἔσται is future, and it is the main verb.', href: '/lexicon/G1510' },
          { form: 'οἶνον καὶ σίκερα οὐ μὴ πίῃ', sound: 'OY-non kahee SEE-ke-ra oo may PEE-ay', gloss: 'and he must not drink wine or strong drink', note: 'πίῃ is the verb of the strong denial.', href: '/lexicon/G4095' },
          { form: 'πλησθήσεται', sound: 'play-STHAY-se-tahee', gloss: 'he will be filled', note: 'Future.', href: '/lexicon/G4130' },
        ],
      },
      {
        title: 'To turn, to make ready',
        body: 'The futures carry the promise. The infinitives tell the work.',
        lines: [
          { form: 'πολλοὺς τῶν υἱῶν Ἰσραὴλ ἐπιστρέψει', sound: 'pol-LOOCE TON hwee-ON is-ra-AYL e-pee-STRE-psee', gloss: 'he will turn many of the sons of Israel', note: 'ἐπιστρέψει is future, and it is the main verb.', href: '/lexicon/G1994' },
          { form: 'προελεύσεται', sound: 'pro-e-LYOO-se-tahee', gloss: 'he will go before', note: 'Future.', href: '/lexicon/G4281' },
          { form: 'ἐπιστρέψαι', sound: 'e-pee-STRE-psahee', gloss: 'to turn', note: 'An infinitive.', href: '/lexicon/G1994' },
          { form: 'ἑτοιμάσαι', sound: 'he-toy-MA-sahee', gloss: 'to make ready', note: 'An infinitive.', href: '/lexicon/G2090' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐ μὴ πίῃ mean?', answer: 'He must not drink. Burton’s strong denial.' },
      { prompt: 'What tense is ἐπιστρέψει?', answer: 'Future. He will turn many.' },
      { prompt: 'What are ἐπιστρέψαι and ἑτοιμάσαι?', answer: 'Infinitives: to turn the hearts, and to make ready a people.' },
    ],
  },
  {
    slug: 'luke-i-am-gabriel',
    title: 'I am Gabriel',
    aim: 'Hear εἰμι as a state, I am, and ἔσῃ as the future main verb of the warning.',
    practices: ['Say ἐγώ εἰμι Γαβριὴλ', 'Keep ἐπίστευσας inside ὧν, and πληρωθήσονται inside οἵτινες'],
    passage: { reference: 'Luke 1:18–20', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'I am, and you will be silent',
        body: 'εἰμι names a state: I am an old man. εἰμι names a state: I am Gabriel. ἀπεστάλην is aorist passive: I was sent. ἔσῃ is future, and it is the main verb of the warning: you will be silent. γένηται stands inside the relative ἧς. ἐπίστευσας stands inside ὧν, because of which you did not believe. πληρωθήσονται stands inside the relative οἵτινες.',
      },
    ],
    steps: [
      {
        title: 'I am Gabriel',
        body: 'Say the two I am lines. Each one names what someone is.',
        lines: [
          { form: 'ἐγὼ γάρ εἰμι πρεσβύτης', sound: 'e-GO GAR ee-mee pres-BOO-tace', gloss: 'for I am an old man', note: 'εἰμι names a state.', href: '/lexicon/G1510' },
          { form: 'ἐγώ εἰμι Γαβριὴλ', sound: 'e-GO ee-mee ga-bree-AYL', gloss: 'I am Gabriel', note: 'εἰμι names a state.', href: '/lexicon/G1510' },
          { form: 'ἀπεστάλην', sound: 'a-pe-STA-layn', gloss: 'I was sent', note: 'Aorist passive.', href: '/lexicon/G649' },
        ],
      },
      {
        title: 'You will be silent',
        body: 'The futures and the verbs inside the relatives.',
        lines: [
          { form: 'ἔσῃ σιωπῶν', sound: 'E-say see-o-PON', gloss: 'you will be silent', note: 'ἔσῃ is future, and it is the main verb of the warning.', href: '/lexicon/G1510' },
          { form: 'ἀνθ᾽ ὧν οὐκ ἐπίστευσας', sound: 'anth HON ook e-PEE-styoo-sas', gloss: 'because you did not believe', note: 'ἐπίστευσας stands inside ὧν.', href: '/lexicon/G4100' },
          { form: 'οἵτινες πληρωθήσονται', sound: 'HOY-tee-nes play-ro-THAY-son-tahee', gloss: 'which will be fulfilled', note: 'πληρωθήσονται stands inside the relative οἵτινες.', href: '/lexicon/G4137' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰμι name?', answer: 'A state: I am Gabriel.' },
      { prompt: 'What is the main verb of the warning in verse 20?', answer: 'ἔσῃ. You will be silent.' },
      { prompt: 'Where do ἐπίστευσας and πληρωθήσονται sit?', answer: 'ἐπίστευσας stands inside ὧν. πληρωθήσονται stands inside the relative οἵτινες.' },
    ],
  },
  {
    slug: 'luke-unable-to-speak',
    title: 'He was unable to speak',
    aim: 'Hear ἐδύνατο as the imperfect main verb, and keep ἑώρακεν inside ὅτι.',
    practices: ['Say οὐκ ἐδύνατο λαλῆσαι', 'Name the tense of ἑώρακεν and keep the English had seen'],
    passage: { reference: 'Luke 1:21–23', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Inside that',
        body: 'ἐδύνατο is imperfect, and it is the main verb: he was unable to speak. ἐπέγνωσαν is aorist: they realized. ἑώρακεν is perfect, he had seen, and it stands inside ὅτι. The English keeps had seen. ἦν with διανεύων is imperfect: he kept making signs. ἀπῆλθεν is aorist: he went away to his house. ἐπλήσθησαν stands in the ὡς clause, when the days were fulfilled.',
      },
    ],
    steps: [
      {
        title: 'He could not speak',
        body: 'Say the line. The vision sits inside ὅτι.',
        lines: [
          { form: 'οὐκ ἐδύνατο λαλῆσαι αὐτοῖς', sound: 'ook e-DOO-na-to la-LAY-sahee ow-TOICE', gloss: 'he was unable to speak to them', note: 'ἐδύνατο is imperfect, and it is the main verb.', href: '/lexicon/G1410' },
          { form: 'ἐπέγνωσαν ὅτι ὀπτασίαν ἑώρακεν', sound: 'e-PE-gno-san HO-tee op-ta-SEE-an he-O-ra-ken', gloss: 'and they realized that he had seen a vision', note: 'ἑώρακεν is perfect, and it stands inside ὅτι. The English is had seen.', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'A few words',
        body: 'The signs, the silence, and the going home.',
        lines: [
          { form: 'αὐτὸς ἦν διανεύων', sound: 'ow-TOS AYN dee-a-NYOO-on', gloss: 'and he kept making signs to them', note: 'ἦν is imperfect.', href: '/lexicon/G1510' },
          { form: 'διέμενεν κωφός', sound: 'dee-E-me-nen ko-FOS', gloss: 'and he remained mute', note: 'διέμενεν is imperfect.', href: '/lexicon/G1265' },
          { form: 'ἀπῆλθεν', sound: 'a-PAYL-then', gloss: 'he went away', note: 'Aorist. The main verb of the going home.', href: '/lexicon/G565' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of οὐκ ἐδύνατο λαλῆσαι?', answer: 'ἐδύνατο. Imperfect: he was unable.' },
      { prompt: 'What tense is ἑώρακεν, and where does it sit?', answer: 'Perfect. It stands inside ὅτι. The English is had seen.' },
      { prompt: 'What tense is ἀπῆλθεν?', answer: 'Aorist. He went away to his house.' },
    ],
  },
  {
    slug: 'luke-the-lord-has-done',
    title: 'The Lord has done this',
    aim: 'Hear συνέλαβεν as the aorist main verb, and πεποίηκεν as a perfect inside ὅτι.',
    practices: ['Say συνέλαβεν Ἐλισάβετ', 'Keep ἐπεῖδεν inside the relative αἷς'],
    passage: { reference: 'Luke 1:24–25', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Has done, inside that',
        body: 'συνέλαβεν is aorist, and it is the main verb: Elizabeth conceived. περιέκρυβεν is imperfect: she kept herself hidden. πεποίηκεν is perfect, the Lord has done, and it stands inside ὅτι. The English keeps has done. ἐπεῖδεν stands inside the relative αἷς, in the days in which he looked on her.',
      },
    ],
    steps: [
      {
        title: 'Elizabeth conceived',
        body: 'Say the aorist. The hiding is imperfect.',
        lines: [
          { form: 'συνέλαβεν Ἐλισάβετ', sound: 'soo-NE-la-ben e-lee-SA-bet', gloss: 'Elizabeth conceived', note: 'συνέλαβεν is aorist, and it is the main verb.', href: '/lexicon/G4815' },
          { form: 'περιέκρυβεν ἑαυτὴν μῆνας πέντε', sound: 'pe-ree-E-kroo-ben he-ow-TAYN MAY-nas PEN-te', gloss: 'and she hid herself five months', note: 'περιέκρυβεν is imperfect.', href: '/lexicon/G4032' },
        ],
      },
      {
        title: 'Thus the Lord has done',
        body: 'The saying sits inside ὅτι. The looking sits inside the relative.',
        lines: [
          { form: 'ὅτι οὕτως μοι πεποίηκεν κύριος', sound: 'HO-tee HOO-toce moy pe-POY-ay-ken KOO-ree-os', gloss: 'that thus the Lord has done for me', note: 'πεποίηκεν is perfect, and it stands inside ὅτι.', href: '/lexicon/G4160' },
          { form: 'ἡμέραις αἷς ἐπεῖδεν', sound: 'hay-ME-raheece HAHEES e-PEE-den', gloss: 'in the days when he looked on me', note: 'ἐπεῖδεν stands inside the relative αἷς.', href: '/lexicon/G1896' },
          { form: 'ὄνειδός', sound: 'O-nee-dos', gloss: 'my reproach', href: '/lexicon/G3681' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:24?', answer: 'συνέλαβεν. Aorist: she conceived.' },
      { prompt: 'What tense is πεποίηκεν, and where does it sit?', answer: 'Perfect. It stands inside ὅτι. The English is has done.' },
      { prompt: 'Where does ἐπεῖδεν sit?', answer: 'Inside the relative αἷς.' },
    ],
  },
  {
    slug: 'luke-hail-favored-one',
    title: 'Greetings, favored one',
    aim: 'Hear ἀπεστάλη as the aorist was sent, and χαῖρε as the greeting.',
    practices: ['Say χαῖρε κεχαριτωμένη', 'Keep ὄνομα inside the relative ᾗ'],
    passage: { reference: 'Luke 1:26–28', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Favored',
        body: 'ἀπεστάλη is aorist passive, and it is the main verb: the angel was sent. ὄνομα stands inside the relative ᾗ, a city to which the name was Nazareth. χαῖρε is an imperative: greetings. κεχαριτωμένη is a perfect participle: favored one. Thayer takes this participle as highly favored, endued with grace. The main verb of verse 28 is εἶπεν, he said.',
      },
    ],
    steps: [
      {
        title: 'The angel was sent',
        body: 'Say the sending. The name of the town sits inside the relative.',
        lines: [
          { form: 'ἀπεστάλη ὁ ἄγγελος Γαβριὴλ', sound: 'a-pe-STA-lay ho ANG-ghe-los ga-bree-AYL', gloss: 'the angel Gabriel was sent', note: 'ἀπεστάλη is aorist passive, and it is the main verb.', href: '/lexicon/G649' },
          { form: 'ᾗ ὄνομα Ναζαρὲθ', sound: 'HAY O-no-ma na-dza-RETH', gloss: 'to a city named Nazareth', note: 'ὄνομα stands inside the relative ᾗ.', href: '/lexicon/G3478' },
        ],
      },
      {
        title: 'Greetings',
        body: 'The greeting, and the participle.',
        lines: [
          { form: 'χαῖρε κεχαριτωμένη', sound: 'KHAHEE-re ke-kha-ree-to-ME-nay', gloss: 'greetings, favored one', note: 'χαῖρε is an imperative. κεχαριτωμένη is a perfect participle.', href: '/lexicon/G5487' },
          { form: 'ὁ κύριος μετὰ σοῦ', sound: 'ho KOO-ree-os me-TA SOO', gloss: 'the Lord is with you', href: '/lexicon/G2962' },
          { form: 'παρθένον ἐμνηστευμένην', sound: 'par-THE-non em-nay-styoo-ME-nayn', gloss: 'to a virgin betrothed', note: 'ἐμνηστευμένην is a participle.', href: '/lexicon/G3423' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 1:26?', answer: 'ἀπεστάλη. Aorist passive: was sent.' },
      { prompt: 'Where does the name Nazareth sit?', answer: 'Inside the relative ᾗ: a city whose name is Nazareth.' },
      { prompt: 'What is κεχαριτωμένη?', answer: 'A perfect participle: favored one. Thayer takes it as highly favored.' },
    ],
  },
  {
    slug: 'luke-you-will-conceive',
    title: 'You will conceive',
    aim: 'Keep εἴη inside the question ποταπὸς, and hear εὗρες as the aorist you have found.',
    practices: ['Say εὗρες γὰρ χάριν', 'Hear συλλήμψῃ as future'],
    passage: { reference: 'Luke 1:29–31', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'What sort of greeting',
        body: 'διεταράχθη is aorist, and it is the main verb: she was greatly troubled. εἴη is optative, and it stands inside the indirect question ποταπὸς, what sort of greeting this might be. Smyth reads an optative in an indirect question as the mood of that dependent question. εὗρες is aorist: you have found favor. συλλήμψῃ and τέξῃ are future: you will conceive, and you will bear.',
      },
    ],
    steps: [
      {
        title: 'She was troubled',
        body: 'The optative belongs to the question, not to the main clause.',
        lines: [
          { form: 'διεταράχθη', sound: 'dee-e-ta-RAKH-thay', gloss: 'she was greatly troubled', note: 'Aorist. The main verb.', href: '/lexicon/G1298' },
          { form: 'διελογίζετο ποταπὸς εἴη ὁ ἀσπασμὸς οὗτος', sound: 'dee-e-lo-GHEE-dze-to po-ta-POS EE-ay ho a-spas-MOS HOO-tos', gloss: 'and considered what sort of greeting this might be', note: 'εἴη stands inside ποταπὸς.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'You have found favor',
        body: 'The aorist of finding, then the futures.',
        lines: [
          { form: 'φοβοῦ Μαριάμ εὗρες γὰρ χάριν', sound: 'fo-BOO ma-ree-AM HYOO-res gar KHA-rin', gloss: 'do not be afraid, Mary, for you have found favor', note: 'εὗρες is aorist. The English is have found.', href: '/lexicon/G2147' },
          { form: 'συλλήμψῃ ἐν γαστρὶ καὶ τέξῃ', sound: 'sool-LAYM-psay en ga-STREE kahee TEX-ay', gloss: 'you will conceive and bear a son', note: 'συλλήμψῃ and τέξῃ are future.', href: '/lexicon/G4815' },
          { form: 'καλέσεις τὸ ὄνομα αὐτοῦ Ἰησοῦν', sound: 'ka-LE-sice to O-no-ma ow-TOO ee-ay-SOON', gloss: 'and you shall call his name Jesus', note: 'καλέσεις is future.', href: '/lexicon/G2424' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does εἴη sit?', answer: 'Inside the question ποταπὸς. It is optative, and it is not the main verb.' },
      { prompt: 'What is the main verb of the first clause of verse 29?', answer: 'διεταράχθη. Aorist: she was greatly troubled.' },
      { prompt: 'What tense is εὗρες, and what is the English?', answer: 'Aorist. You have found favor.' },
    ],
  },
  {
    slug: 'luke-son-of-the-most-high',
    title: 'Son of the Most High',
    aim: 'Hear the futures κληθήσεται and βασιλεύσει, and keep γινώσκω inside ἐπεὶ.',
    practices: ['Say υἱὸς ὑψίστου κληθήσεται', 'Say ἄνδρα οὐ γινώσκω and name its tense'],
    passage: { reference: 'Luke 1:32–34', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'I do not know a man',
        body: 'ἔσται, κληθήσεται, δώσει, and βασιλεύσει are future: he will be, he will be called, he will give, he will reign. Each is a main verb of its clause. Mary’s question has the main verb ἔσται, how will this be. γινώσκω is present, I do not know a man, and it stands inside ἐπεὶ. The English is I am a virgin. The Greek tense is present.',
      },
    ],
    steps: [
      {
        title: 'He will be called',
        body: 'Say the futures.',
        lines: [
          { form: 'οὗτος ἔσται μέγας καὶ υἱὸς ὑψίστου κληθήσεται', sound: 'HOO-tos E-stahee ME-gas kahee hwee-OS hoo-PSEE-stoo klay-THAY-se-tahee', gloss: 'he will be great and will be called Son of the Most High', note: 'ἔσται and κληθήσεται are future.', href: '/lexicon/G2564' },
          { form: 'δώσει', sound: 'DO-see', gloss: 'he will give', note: 'Future.', href: '/lexicon/G1325' },
          { form: 'βασιλεύσει', sound: 'ba-see-LYOO-see', gloss: 'he will reign', note: 'Future.', href: '/lexicon/G936' },
        ],
      },
      {
        title: 'How will this be',
        body: 'Her question, and the present inside ἐπεὶ.',
        lines: [
          { form: 'πῶς ἔσται τοῦτο', sound: 'POS E-stahee TOO-to', gloss: 'how will this be', note: 'ἔσται is future, and it is the main verb of the question.', href: '/lexicon/G1510' },
          { form: 'ἐπεὶ ἄνδρα οὐ γινώσκω', sound: 'e-PEE AN-dra oo ghee-NO-sko', gloss: 'since I do not know a man', note: 'γινώσκω is present, and it stands inside ἐπεὶ. The English is I am a virgin.', href: '/lexicon/G1097' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is κληθήσεται?', answer: 'Future. He will be called.' },
      { prompt: 'What is the main verb of Mary’s question?', answer: 'ἔσται. How will this be.' },
      { prompt: 'What tense is γινώσκω, and where does it sit?', answer: 'Present. It stands inside ἐπεὶ. The English is I am a virgin.' },
    ],
  },
  {
    slug: 'luke-let-it-be-to-me',
    title: 'Let it be to me',
    aim: 'Hear γένοιτό as an optative of wish, and keep ἀδυνατήσει inside ὅτι.',
    practices: ['Say γένοιτό μοι', 'Say ἐπελεύσεται and name its tense'],
    passage: { reference: 'Luke 1:35–38', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Let it be',
        body: 'ἐπελεύσεται and ἐπισκιάσει are future: the Holy Spirit will come, and the power will overshadow. ἀδυνατήσει is future, and it stands inside ὅτι: nothing will be impossible. γένοιτό is an optative of wish: let it be to me. Smyth reads this optative as a wish. ἀπῆλθεν is aorist: the angel departed. Thayer takes δούλη as a female slave. The English of the line is servant.',
      },
    ],
    steps: [
      {
        title: 'The Spirit will come',
        body: 'Two futures, then the verb inside ὅτι.',
        lines: [
          { form: 'πνεῦμα ἅγιον ἐπελεύσεται ἐπὶ σὲ', sound: 'PNYOO-ma HA-ghee-on e-pe-LYOO-se-tahee e-PEE se', gloss: 'the Holy Spirit will come upon you', note: 'ἐπελεύσεται is future.', href: '/lexicon/G1904' },
          { form: 'δύναμις ὑψίστου ἐπισκιάσει σοι', sound: 'DOO-na-mis hoo-PSEE-stoo e-pee-skee-A-see soy', gloss: 'and the power of the Most High will overshadow you', note: 'ἐπισκιάσει is future.', href: '/lexicon/G1982' },
          { form: 'ὅτι οὐκ ἀδυνατήσει', sound: 'HO-tee ook a-doo-na-TAY-see', gloss: 'for nothing will be impossible', note: 'ἀδυνατήσει stands inside ὅτι.', href: '/lexicon/G101' },
        ],
      },
      {
        title: 'Let it be',
        body: 'The wish, and the angel’s leaving.',
        lines: [
          { form: 'ἰδοὺ ἡ δούλη κυρίου γένοιτό μοι', sound: 'ee-DOO hay DOO-lay koo-REE-oo GHE-noy-to moy', gloss: 'behold, I am the servant of the Lord; let it be to me', note: 'γένοιτό is an optative of wish.', href: '/lexicon/G1096' },
          { form: 'δούλη', sound: 'DOO-lay', gloss: 'servant', note: 'Thayer takes the word as a female slave. The English is servant.', href: '/lexicon/G1401' },
          { form: 'ἀπῆλθεν ἀπ᾽ αὐτῆς ὁ ἄγγελος', sound: 'a-PAYL-then ap ow-TACE ho ANG-ghe-los', gloss: 'and the angel departed from her', note: 'ἀπῆλθεν is aorist.', href: '/lexicon/G565' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is γένοιτό?', answer: 'Optative of wish: let it be to me. Smyth reads it as a wish.' },
      { prompt: 'Where does ἀδυνατήσει sit?', answer: 'Inside ὅτι.' },
      { prompt: 'What tense is ἐπελεύσεται?', answer: 'Future. The Holy Spirit will come upon you.' },
    ],
  },
  {
    slug: 'luke-the-baby-leaped',
    title: 'The baby leaped',
    aim: 'Hear ἐσκίρτησεν as the aorist the baby leaped, and εὐλογημένη as blessed.',
    practices: ['Say ἐπορεύθη', 'Say ἐσκίρτησεν τὸ βρέφος'],
    passage: { reference: 'Luke 1:39–42', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Leaped',
        body: 'ἐπορεύθη is aorist, and it is the main verb: Mary went. Ἀναστᾶσα is a participle: having risen. ἐσκίρτησεν is aorist: the baby leaped. ἐπλήσθη is aorist passive: Elizabeth was filled. εὐλογημένη is a perfect participle: blessed. The English is blessed.',
      },
    ],
    steps: [
      {
        title: 'She went with haste',
        body: 'The rising is a participle. The going is the verb.',
        lines: [
          { form: 'Ἀναστᾶσα', sound: 'a-na-STA-sa', gloss: 'having risen', note: 'A participle.', href: '/lexicon/G450' },
          { form: 'ἐπορεύθη εἰς τὴν ὀρεινὴν μετὰ σπουδῆς', sound: 'e-po-RYOO-thay ice tayn o-ree-NAYN me-TA spoo-DACE', gloss: 'she went into the hill country with haste', note: 'ἐπορεύθη is aorist, and it is the main verb.', href: '/lexicon/G4198' },
          { form: 'ἠσπάσατο τὴν Ἐλισάβετ', sound: 'ay-SPA-sa-to tayn e-lee-SA-bet', gloss: 'and she greeted Elizabeth', note: 'ἠσπάσατο is aorist.', href: '/lexicon/G782' },
        ],
      },
      {
        title: 'The baby leaped',
        body: 'The leap, the filling, and the blessing.',
        lines: [
          { form: 'ἐσκίρτησεν τὸ βρέφος', sound: 'e-SKIR-tay-sen to BRE-fos', gloss: 'the baby leaped', note: 'ἐσκίρτησεν is aorist, and it is the main verb of that clause.', href: '/lexicon/G4640' },
          { form: 'ἐπλήσθη', sound: 'e-PLAY-sthay', gloss: 'she was filled', note: 'Aorist passive.', href: '/lexicon/G4130' },
          { form: 'εὐλογημένη', sound: 'yoo-lo-ghay-ME-nay', gloss: 'blessed', note: 'Perfect participle. The English is blessed.', href: '/lexicon/G2127' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Mary’s journey in verse 39?', answer: 'ἐπορεύθη. Aorist: she went.' },
      { prompt: 'What tense is ἐσκίρτησεν?', answer: 'Aorist. The baby leaped.' },
      { prompt: 'What is εὐλογημένη?', answer: 'A perfect participle: blessed.' },
    ],
  },
  {
    slug: 'luke-she-who-believed',
    title: 'She who believed',
    aim: 'Hear ἵνα ἔλθῃ as explaining this, and not as in order that.',
    practices: ['Say πόθεν μοι τοῦτο ἵνα ἔλθῃ', 'Keep ἔσται inside ὅτι'],
    passage: { reference: 'Luke 1:43–45', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'That she should come',
        body: 'ἵνα ἔλθῃ explains τοῦτο: that the mother of my Lord should come to me. It is not purpose. Burton keeps the name purpose for ἵνα when the clause means in order that. This clause does not. ἔσται stands inside ὅτι. πιστεύσασα is an aorist participle: she who believed. The blessing line has no finite main verb of its own.',
      },
    ],
    steps: [
      {
        title: 'Why is this to me',
        body: 'Say the line. The ἵνα explains this.',
        lines: [
          { form: 'πόθεν μοι τοῦτο ἵνα ἔλθῃ', sound: 'PO-then moy TOO-to HEE-na EL-thay', gloss: 'and why is this granted to me, that she should come', note: 'ἔλθῃ stands inside ἵνα. This is not in order that.', href: '/lexicon/G2443' },
          { form: 'ἡ μήτηρ τοῦ κυρίου μου', sound: 'hay MAY-tayr TOO koo-REE-oo moo', gloss: 'the mother of my Lord', href: '/lexicon/G3384' },
        ],
      },
      {
        title: 'She who believed',
        body: 'The participle, and the verb inside ὅτι.',
        lines: [
          { form: 'μακαρία ἡ πιστεύσασα', sound: 'ma-ka-REE-a hay pee-STYOO-sa-sa', gloss: 'and blessed is she who believed', note: 'πιστεύσασα is an aorist participle.', href: '/lexicon/G4100' },
          { form: 'ὅτι ἔσται τελείωσις', sound: 'HO-tee E-stahee te-LEE-o-sis', gloss: 'that there would be a fulfillment', note: 'ἔσται stands inside ὅτι.', href: '/lexicon/G1510' },
          { form: 'ἐσκίρτησεν', sound: 'e-SKIR-tay-sen', gloss: 'the baby leaped', note: 'Aorist, in the line before.', href: '/lexicon/G4640' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does ἵνα ἔλθῃ mean in order that she might come?', answer: 'No. It explains τοῦτο: that the mother of my Lord should come. It is not purpose.' },
      { prompt: 'Where does ἔσται sit?', answer: 'Inside ὅτι.' },
      { prompt: 'What is πιστεύσασα?', answer: 'An aorist participle: she who believed.' },
    ],
  },
  {
    slug: 'luke-my-soul-magnifies',
    title: 'My soul magnifies the Lord',
    aim: 'Hear μεγαλύνει as present, and ἠγαλλίασεν as aorist while the English says rejoices.',
    practices: ['Say μεγαλύνει ἡ ψυχή μου τὸν κύριον', 'Keep ἐπέβλεψεν and ἐποίησέν inside ὅτι'],
    passage: { reference: 'Luke 1:46–49', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Magnifies, and rejoiced',
        body: 'μεγαλύνει is present, and it is the main verb: my soul magnifies the Lord. ἠγαλλίασεν is aorist. The English is rejoices. Keep the English, and name the aorist. ἐπέβλεψεν stands inside ὅτι. μακαριοῦσίν is future, and it is the main verb of the behold clause: all generations will call me blessed. ἐποίησέν stands inside ὅτι.',
      },
    ],
    steps: [
      {
        title: 'My soul magnifies',
        body: 'Say the present, then the aorist.',
        lines: [
          { form: 'μεγαλύνει ἡ ψυχή μου τὸν κύριον', sound: 'me-ga-LOO-nee hay psoo-KHAY moo ton KOO-ree-on', gloss: 'my soul magnifies the Lord', note: 'μεγαλύνει is present, and it is the main verb.', href: '/lexicon/G3170' },
          { form: 'ἠγαλλίασεν τὸ πνεῦμά μου', sound: 'ay-gal-LEE-a-sen to PNYOO-ma moo', gloss: 'and my spirit rejoices', note: 'ἠγαλλίασεν is aorist. The English is rejoices.', href: '/lexicon/G21' },
        ],
      },
      {
        title: 'Inside that',
        body: 'The reason, and the future of the generations.',
        lines: [
          { form: 'ὅτι ἐπέβλεψεν', sound: 'HO-tee e-PE-ble-psen', gloss: 'for he has looked', note: 'ἐπέβλεψεν is aorist, and it stands inside ὅτι. The English is has looked.', href: '/lexicon/G1914' },
          { form: 'μακαριοῦσίν', sound: 'ma-ka-ree-OO-sin', gloss: 'they will call blessed', note: 'Future. The main verb of the behold clause.', href: '/lexicon/G3106' },
          { form: 'ὅτι ἐποίησέν', sound: 'HO-tee e-POY-ay-sen', gloss: 'for he has done great things', note: 'ἐποίησέν stands inside ὅτι. Aorist. The English is has done.', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is μεγαλύνει?', answer: 'Present. My soul magnifies the Lord.' },
      { prompt: 'What tense is ἠγαλλίασεν, and what is the English?', answer: 'Aorist. The English is rejoices.' },
      { prompt: 'Where do ἐπέβλεψεν and ἐποίησέν sit?', answer: 'Each stands inside ὅτι.' },
    ],
  },
  {
    slug: 'luke-he-has-filled-the-hungry',
    title: 'He has filled the hungry',
    aim: 'Hear ἐνέπλησεν as aorist while the English says has filled.',
    practices: ['Say πεινῶντας ἐνέπλησεν ἀγαθῶν', 'Hear the same aorist in ἐποίησεν and καθεῖλεν'],
    passage: { reference: 'Luke 1:50–53', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Aorist, and the English has',
        body: 'ἐνέπλησεν is aorist, and it is the main verb: he filled the hungry. The English is has filled. ἐποίησεν, διεσκόρπισεν, καθεῖλεν, ὕψωσεν, and ἐξαπέστειλεν are the same aorist. The English keeps has shown, has scattered, has brought down, has exalted, has sent away. Verse 50 has no finite verb: his mercy is for those who fear him. φοβουμένοις is a participle.',
      },
    ],
    steps: [
      {
        title: 'He filled the hungry',
        body: 'Say the line. Name the aorist, and keep the English.',
        lines: [
          { form: 'πεινῶντας ἐνέπλησεν ἀγαθῶν', sound: 'pee-NON-tas e-NE-play-sen a-ga-THON', gloss: 'he has filled the hungry with good things', note: 'ἐνέπλησεν is aorist. The English is has filled.', href: '/lexicon/G1705' },
          { form: 'πλουτοῦντας ἐξαπέστειλεν κενούς', sound: 'ploo-TOON-tas ex-a-PE-stee-len ke-NOOCE', gloss: 'and the rich he has sent away empty', note: 'ἐξαπέστειλεν is aorist. The English is has sent away.', href: '/lexicon/G1821' },
        ],
      },
      {
        title: 'A few words',
        body: 'The arm, the thrones, and the mercy with no finite verb.',
        lines: [
          { form: 'ἐποίησεν κράτος', sound: 'e-POY-ay-sen KRA-tos', gloss: 'he has shown strength', note: 'ἐποίησεν is aorist. The English is has shown.', href: '/lexicon/G4160' },
          { form: 'καθεῖλεν', sound: 'ka-THEE-len', gloss: 'he has brought down', note: 'Aorist. The English is has brought down.', href: '/lexicon/G2507' },
          { form: 'τὸ ἔλεος αὐτοῦ', sound: 'to E-le-os ow-TOO', gloss: 'and his mercy', note: 'No finite verb in the clause.', href: '/lexicon/G1656' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐνέπλησεν, and what is the English?', answer: 'Aorist. The English is has filled.' },
      { prompt: 'What tense is καθεῖλεν?', answer: 'Aorist. The English is has brought down.' },
      { prompt: 'Does verse 50 have a finite verb?', answer: 'No. His mercy is for those who fear him. φοβουμένοις is a participle.' },
    ],
  },
  {
    slug: 'luke-he-has-helped-israel',
    title: 'He has helped Israel',
    aim: 'Hear ἀντελάβετο as the aorist he has helped, and Ἔμεινεν as she remained.',
    practices: ['Say ἀντελάβετο Ἰσραὴλ', 'Mark μνησθῆναι as an infinitive'],
    passage: { reference: 'Luke 1:54–56', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He helped',
        body: 'ἀντελάβετο is aorist, and it is the main verb: he has helped Israel. The English is has helped. μνησθῆναι is an infinitive: to remember mercy. ἐλάλησεν is aorist: as he spoke. Ἔμεινεν is aorist: Mary remained. ὑπέστρεψεν is aorist: she returned.',
      },
    ],
    steps: [
      {
        title: 'He helped his servant',
        body: 'Say the aorist. The remembering is an infinitive.',
        lines: [
          { form: 'ἀντελάβετο Ἰσραὴλ παιδὸς αὐτοῦ', sound: 'an-te-LA-be-to is-ra-AYL pahee-DOS ow-TOO', gloss: 'he has helped Israel his servant', note: 'ἀντελάβετο is aorist. The English is has helped.', href: '/lexicon/G482' },
          { form: 'μνησθῆναι ἐλέους', sound: 'mnay-STHAY-nahee e-LE-ooce', gloss: 'to remember mercy', note: 'An infinitive.', href: '/lexicon/G3403' },
          { form: 'καθὼς ἐλάλησεν', sound: 'ka-THOCE e-LA-lay-sen', gloss: 'as he spoke', note: 'ἐλάλησεν is aorist.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'Mary remained',
        body: 'Two aorists at the close of the visit.',
        lines: [
          { form: 'Ἔμεινεν δὲ Μαριὰμ σὺν αὐτῇ', sound: 'E-mee-nen de ma-ree-AM soon ow-TAY', gloss: 'and Mary remained with her', note: 'Ἔμεινεν is aorist, and it is the main verb.', href: '/lexicon/G3306' },
          { form: 'ὑπέστρεψεν', sound: 'hoo-PE-stre-psen', gloss: 'and she returned', note: 'Aorist.', href: '/lexicon/G5290' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἀντελάβετο, and what is the English?', answer: 'Aorist. He has helped.' },
      { prompt: 'What is μνησθῆναι?', answer: 'An infinitive: to remember mercy.' },
      { prompt: 'What tense is Ἔμεινεν?', answer: 'Aorist. Mary remained.' },
    ],
  },
  {
    slug: 'luke-she-bore-a-son',
    title: 'She bore a son',
    aim: 'Hear ἐγέννησεν as the aorist she bore a son, and keep ἐμεγάλυνεν inside ὅτι.',
    practices: ['Say ἐγέννησεν υἱόν', 'Hear συνέχαιρον as imperfect'],
    passage: { reference: 'Luke 1:57–58', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'She bore',
        body: 'ἐπλήσθη is aorist passive: the time was fulfilled. ἐγέννησεν is aorist, and it is the main verb of the birth: she bore a son. ἤκουσαν is aorist: they heard. ἐμεγάλυνεν stands inside ὅτι. συνέχαιρον is imperfect: they rejoiced with her.',
      },
    ],
    steps: [
      {
        title: 'She bore a son',
        body: 'The time, then the birth.',
        lines: [
          { form: 'ἐπλήσθη', sound: 'e-PLAY-sthay', gloss: 'the time was fulfilled', note: 'Aorist passive.', href: '/lexicon/G4130' },
          { form: 'ἐγέννησεν υἱόν', sound: 'e-GHEN-nay-sen hwee-ON', gloss: 'and she bore a son', note: 'ἐγέννησεν is aorist, and it is the main verb of the birth.', href: '/lexicon/G1080' },
        ],
      },
      {
        title: 'They rejoiced with her',
        body: 'The hearing is the main verb. The mercy sits inside ὅτι.',
        lines: [
          { form: 'ἤκουσαν', sound: 'AY-koo-san', gloss: 'they heard', note: 'Aorist. The main verb.', href: '/lexicon/G191' },
          { form: 'ὅτι ἐμεγάλυνεν', sound: 'HO-tee e-me-GA-loo-nen', gloss: 'that the Lord had shown great mercy', note: 'ἐμεγάλυνεν stands inside ὅτι.', href: '/lexicon/G3170' },
          { form: 'συνέχαιρον', sound: 'soo-NE-khahee-ron', gloss: 'and they rejoiced with her', note: 'Imperfect.', href: '/lexicon/G4796' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the birth itself?', answer: 'ἐγέννησεν. Aorist: she bore a son.' },
      { prompt: 'Where does ἐμεγάλυνεν sit?', answer: 'Inside ὅτι.' },
      { prompt: 'What tense is συνέχαιρον?', answer: 'Imperfect. They rejoiced with her.' },
    ],
  },
  {
    slug: 'luke-his-name-is-john',
    title: 'His name is John',
    aim: 'Hear ἐστὶν as the verb of the written line, and keep ἐστιν inside ὅτι.',
    practices: ['Say Ἰωάννης ἐστὶν ὄνομα αὐτοῦ', 'Keep καλεῖται inside the relative ὃς'],
    passage: { reference: 'Luke 1:59–63', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'His name is John',
        body: 'ἐκάλουν is imperfect: they were calling him Zechariah. The English is they would have called him. κληθήσεται is future passive: he shall be called John. It is the main verb of the mother’s answer. In verse 61 εἶπαν is the main verb, they said. ἐστιν stands inside ὅτι, and καλεῖται stands inside the relative ὃς. ἔγραψεν is aorist: he wrote. In the words he wrote, ἐστὶν is the verb: John is his name.',
      },
    ],
    steps: [
      {
        title: 'He wrote the name',
        body: 'Say the line he wrote.',
        lines: [
          { form: 'ἔγραψεν', sound: 'E-gra-psen', gloss: 'he wrote', note: 'Aorist.', href: '/lexicon/G1125' },
          { form: 'Ἰωάννης ἐστὶν ὄνομα αὐτοῦ', sound: 'ee-o-AN-nace e-STIN O-no-ma ow-TOO', gloss: 'John is his name', note: 'ἐστὶν is the verb of the written line.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'A few words',
        body: 'What they were calling him, and the verbs inside verse 61.',
        lines: [
          { form: 'ἐκάλουν', sound: 'e-KA-loon', gloss: 'they were calling', note: 'Imperfect. The English is they would have called.', href: '/lexicon/G2564' },
          { form: 'κληθήσεται Ἰωάννης', sound: 'klay-THAY-se-tahee ee-o-AN-nace', gloss: 'he shall be called John', note: 'κληθήσεται is future passive, and it is the main verb of her answer.', href: '/lexicon/G2564' },
          { form: 'ὅτι οὐδείς ἐστιν', sound: 'HO-tee oo-DICE e-stin', gloss: 'that no one is', note: 'ἐστιν stands inside ὅτι.', href: '/lexicon/G1510' },
          { form: 'ὃς καλεῖται', sound: 'hos ka-LEE-tahee', gloss: 'who is called', note: 'καλεῖται stands inside the relative ὃς.', href: '/lexicon/G2564' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the verb of the line Zechariah wrote?', answer: 'ἐστὶν. John is his name.' },
      { prompt: 'What tense is ἐκάλουν, and what is the English?', answer: 'Imperfect. They would have called him Zechariah.' },
      { prompt: 'Where do ἐστιν and καλεῖται sit?', answer: 'ἐστιν stands inside ὅτι. καλεῖται stands inside the relative ὃς. The main verb of that verse is εἶπαν.' },
    ],
  },
  {
    slug: 'luke-his-mouth-was-opened',
    title: 'His mouth was opened',
    aim: 'Hear Ἀνεῴχθη as the aorist passive his mouth was opened.',
    practices: ['Say Ἀνεῴχθη τὸ στόμα αὐτοῦ', 'Hear ἔσται as the verb of the question, and ἦν as was'],
    passage: { reference: 'Luke 1:64–66', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Was opened',
        body: 'Ἀνεῴχθη is aorist passive, and it is the main verb: his mouth was opened. ἐλάλει is imperfect: he spoke. εὐλογῶν is a participle: blessing. ἔσται is future, and it is the verb of the question: what then will this child be. ἦν is imperfect, and it is the main verb of the γὰρ clause: the hand of the Lord was with him.',
      },
    ],
    steps: [
      {
        title: 'His mouth was opened',
        body: 'Say the aorist passive. The speaking is imperfect.',
        lines: [
          { form: 'Ἀνεῴχθη δὲ τὸ στόμα αὐτοῦ', sound: 'a-ne-OKH-thay de to STO-ma ow-TOO', gloss: 'and his mouth was opened', note: 'Ἀνεῴχθη is aorist passive, and it is the main verb.', href: '/lexicon/G455' },
          { form: 'ἐλάλει εὐλογῶν', sound: 'e-LA-lee yoo-lo-GON', gloss: 'and he spoke, blessing God', note: 'ἐλάλει is imperfect. εὐλογῶν is a participle.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'What will this child be',
        body: 'The question, and the hand of the Lord.',
        lines: [
          { form: 'τί ἄρα τὸ παιδίον τοῦτο ἔσται', sound: 'TEE A-ra to pahee-DEE-on TOO-to E-stahee', gloss: 'what then will this child be', note: 'ἔσται is future, and it is the verb of the question.', href: '/lexicon/G1510' },
          { form: 'χεὶρ κυρίου ἦν μετ᾽ αὐτοῦ', sound: 'khir koo-REE-oo AYN met ow-TOO', gloss: 'for the hand of the Lord was with him', note: 'ἦν is imperfect, and it is the main verb of this clause.', href: '/lexicon/G1510' },
          { form: 'ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'and fear came', note: 'Aorist.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is Ἀνεῴχθη?', answer: 'Aorist passive. His mouth was opened.' },
      { prompt: 'What tense is ἐλάλει?', answer: 'Imperfect. He spoke.' },
      { prompt: 'What is the verb of the question about the child, and what is the verb of the hand clause?', answer: 'ἔσται is the verb of the question. ἦν is the main verb of the hand clause.' },
    ],
  },
  {
    slug: 'luke-a-horn-of-salvation',
    title: 'A horn of salvation',
    aim: 'Hear ἤγειρεν as aorist while the English says has raised up, and keep the verbs of verse 68 inside ὅτι.',
    practices: ['Say ἤγειρεν κέρας σωτηρίας', 'Keep ἐπεσκέψατο and ἐποίησεν inside ὅτι'],
    passage: { reference: 'Luke 1:67–69', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He raised up a horn',
        body: 'ἐπλήσθη is aorist passive: Zechariah was filled. ἐπροφήτευσεν is aorist: he prophesied. The blessing εὐλογητὸς has no finite verb. ἐπεσκέψατο and ἐποίησεν stand inside ὅτι. ἤγειρεν is aorist, and it is the main verb of verse 69: he raised up a horn of salvation. The English is has raised up.',
      },
    ],
    steps: [
      {
        title: 'A horn of salvation',
        body: 'Say the aorist. Keep the English has raised up.',
        lines: [
          { form: 'ἤγειρεν κέρας σωτηρίας', sound: 'AY-ghee-ren KE-ras so-tay-REE-as', gloss: 'and has raised up a horn of salvation', note: 'ἤγειρεν is aorist. The English is has raised up.', href: '/lexicon/G1453' },
          { form: 'οἴκῳ Δαυὶδ', sound: 'OY-ko dow-ID', gloss: 'in the house of David', href: '/lexicon/G1138' },
        ],
      },
      {
        title: 'Blessed be the Lord',
        body: 'The blessing, and the verbs inside ὅτι.',
        lines: [
          { form: 'εὐλογητὸς κύριος ὁ θεὸς', sound: 'yoo-lo-ghay-TOS KOO-ree-os ho the-OS', gloss: 'blessed be the Lord God of Israel', note: 'No finite verb.', href: '/lexicon/G2128' },
          { form: 'ὅτι ἐπεσκέψατο καὶ ἐποίησεν', sound: 'HO-tee e-pe-SKE-psa-to kahee e-POY-ay-sen', gloss: 'for he has visited and redeemed', note: 'ἐπεσκέψατο and ἐποίησεν stand inside ὅτι.', href: '/lexicon/G1980' },
          { form: 'ἐπλήσθη', sound: 'e-PLAY-sthay', gloss: 'he was filled', note: 'Aorist passive. The main verb of verse 67.', href: '/lexicon/G4130' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἤγειρεν, and what is the English?', answer: 'Aorist. The English is has raised up.' },
      { prompt: 'Where do ἐπεσκέψατο and ἐποίησεν sit?', answer: 'Inside ὅτι.' },
      { prompt: 'Does the line blessed be the Lord have a finite verb?', answer: 'No.' },
    ],
  },
  {
    slug: 'luke-the-oath-he-swore',
    title: 'The oath that he swore',
    aim: 'Keep ὤμοσεν inside the relative ὃν, and hear λατρεύειν as an infinitive.',
    practices: ['Say ὅρκον ὃν ὤμοσεν', 'Mark ποιῆσαι and λατρεύειν as infinitives'],
    passage: { reference: 'Luke 1:70–75', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'The oath',
        body: 'ἐλάλησεν is aorist: as he spoke. ὤμοσεν stands inside the relative ὃν: the oath that he swore. ποιῆσαι and μνησθῆναι are infinitives: to show mercy, and to remember. λατρεύειν is an infinitive: to serve him. ῥυσθέντας is a participle: having been delivered.',
      },
    ],
    steps: [
      {
        title: 'The oath that he swore',
        body: 'The verb of swearing sits inside the relative.',
        lines: [
          { form: 'ὅρκον ὃν ὤμοσεν', sound: 'HOR-kon hon O-mo-sen', gloss: 'the oath that he swore', note: 'ὤμοσεν stands inside the relative ὃν.', href: '/lexicon/G3660' },
          { form: 'καθὼς ἐλάλησεν', sound: 'ka-THOCE e-LA-lay-sen', gloss: 'as he spoke', note: 'ἐλάλησεν is aorist.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'To serve him',
        body: 'The infinitives tell what the oath was for.',
        lines: [
          { form: 'ποιῆσαι', sound: 'poy-AY-sahee', gloss: 'to show mercy', note: 'An infinitive.', href: '/lexicon/G4160' },
          { form: 'ῥυσθέντας λατρεύειν', sound: 'hroo-STHEN-tas la-TRYOO-in', gloss: 'being delivered, to serve him', note: 'ῥυσθέντας is a participle. λατρεύειν is an infinitive.', href: '/lexicon/G3000' },
          { form: 'ὁσιότητι', sound: 'ho-see-O-tay-tee', gloss: 'in holiness', href: '/lexicon/G3742' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does ὤμοσεν sit?', answer: 'Inside the relative ὃν. The oath that he swore.' },
      { prompt: 'What is λατρεύειν?', answer: 'An infinitive: to serve him.' },
      { prompt: 'What is ποιῆσαι?', answer: 'An infinitive: to show mercy.' },
    ],
  },
  {
    slug: 'luke-the-child-grew',
    title: 'The child grew',
    aim: 'Hear ηὔξανεν as the imperfect the child grew, and κληθήσῃ as the future you will be called.',
    practices: ['Say παιδίον ηὔξανεν', 'Mark ἑτοιμάσαι as an infinitive'],
    passage: { reference: 'Luke 1:76–80', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'The child grew',
        body: 'κληθήσῃ and προπορεύσῃ are future: you will be called, you will go before. ἑτοιμάσαι is an infinitive: to prepare his ways. ἐπισκέψεται stands inside the relative οἷς. ηὔξανεν and ἐκραταιοῦτο are imperfect: the child grew and became strong. ἦν is imperfect: he was in the wilderness.',
      },
    ],
    steps: [
      {
        title: 'The child grew',
        body: 'Say the imperfects.',
        lines: [
          { form: 'Τὸ δὲ παιδίον ηὔξανεν', sound: 'to de pahee-DEE-on AYOO-xa-nen', gloss: 'and the child grew', note: 'ηὔξανεν is imperfect, and it is the main verb.', href: '/lexicon/G837' },
          { form: 'ἐκραταιοῦτο', sound: 'e-kra-tahee-OO-to', gloss: 'and became strong', note: 'Imperfect.', href: '/lexicon/G2901' },
          { form: 'ἦν ἐν ταῖς ἐρήμοις', sound: 'AYN en TAHEECE e-RAY-moice', gloss: 'and he was in the wilderness', note: 'ἦν is imperfect.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'You, child',
        body: 'The futures, and the infinitive.',
        lines: [
          { form: 'προφήτης ὑψίστου κληθήσῃ', sound: 'pro-FAY-tace hoo-PSEE-stoo klay-THAY-say', gloss: 'you will be called the prophet of the Most High', note: 'κληθήσῃ is future.', href: '/lexicon/G2564' },
          { form: 'προπορεύσῃ', sound: 'pro-po-RYOO-say', gloss: 'for you will go before', note: 'Future.', href: '/lexicon/G4313' },
          { form: 'ἑτοιμάσαι', sound: 'he-toy-MA-sahee', gloss: 'to prepare', note: 'An infinitive.', href: '/lexicon/G2090' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ηὔξανεν?', answer: 'Imperfect. The child grew.' },
      { prompt: 'What tense is κληθήσῃ?', answer: 'Future. You will be called.' },
      { prompt: 'What is ἑτοιμάσαι?', answer: 'An infinitive: to prepare his ways.' },
    ],
  },
  {
    slug: 'luke-a-decree-went-out',
    title: 'A decree went out',
    aim: 'Hear ἐξῆλθεν as the aorist main verb: a decree went out.',
    practices: ['Say ἐξῆλθεν δόγμα', 'Mark ἀπογράφεσθαι as an infinitive'],
    passage: { reference: 'Luke 2:1–3', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'A decree went out',
        body: 'ἐξῆλθεν is aorist, and it is the main verb: a decree went out. ἀπογράφεσθαι is an infinitive: to be registered. ἐγένετο is aorist: this registration was. ἡγεμονεύοντος is a participle: while Quirinius was governing. ἐπορεύοντο is imperfect: all were going to be registered.',
      },
    ],
    steps: [
      {
        title: 'A decree went out',
        body: 'Say the aorist. The registering is an infinitive.',
        lines: [
          { form: 'ἐξῆλθεν δόγμα', sound: 'ex-AYL-then DOG-ma', gloss: 'a decree went out', note: 'ἐξῆλθεν is aorist, and it is the main verb.', href: '/lexicon/G1831' },
          { form: 'ἀπογράφεσθαι πᾶσαν τὴν οἰκουμένην', sound: 'a-po-GRA-fe-sthahee PA-san tayn oy-koo-ME-nayn', gloss: 'that all the world should be registered', note: 'ἀπογράφεσθαι is an infinitive.', href: '/lexicon/G583' },
        ],
      },
      {
        title: 'A few words',
        body: 'The first registration, and the going.',
        lines: [
          { form: 'αὕτη ἀπογραφὴ πρώτη ἐγένετο', sound: 'HOW-tay a-po-gra-FAY PRO-tay e-GHE-ne-to', gloss: 'this was the first registration', note: 'ἐγένετο is aorist.', href: '/lexicon/G1096' },
          { form: 'ἡγεμονεύοντος', sound: 'hay-ghe-mo-NYOO-on-tos', gloss: 'while he was governing', note: 'A participle.', href: '/lexicon/G2230' },
          { form: 'ἐπορεύοντο πάντες ἀπογράφεσθαι', sound: 'e-po-RYOO-on-to PAN-tes a-po-GRA-fe-sthahee', gloss: 'and all were going to be registered', note: 'ἐπορεύοντο is imperfect. ἀπογράφεσθαι is an infinitive.', href: '/lexicon/G4198' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 2:1?', answer: 'ἐξῆλθεν. Aorist: a decree went out.' },
      { prompt: 'What is ἀπογράφεσθαι?', answer: 'An infinitive: to be registered.' },
      { prompt: 'What tense is ἐπορεύοντο?', answer: 'Imperfect. They were going.' },
    ],
  },
  {
    slug: 'luke-the-city-of-david',
    title: 'To the city of David',
    aim: 'Hear ἀνέβη as the aorist he went up, and keep καλεῖται inside the relative ἥτις.',
    practices: ['Say ἀνέβη Ἰωσὴφ', 'Keep εἶναι inside διὰ τὸ'],
    passage: { reference: 'Luke 2:4–5', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'He went up',
        body: 'ἀνέβη is aorist, and it is the main verb: Joseph went up. καλεῖται stands inside the relative ἥτις: which is called Bethlehem. εἶναι stands inside διὰ τὸ, because of being of the house of David. ἀπογράψασθαι is an infinitive: to be registered. οὔσῃ is a participle: who was with child.',
      },
    ],
    steps: [
      {
        title: 'Joseph went up',
        body: 'The main verb, then the relative.',
        lines: [
          { form: 'ἀνέβη δὲ καὶ Ἰωσὴφ', sound: 'a-NE-bay de kahee ee-o-SAYF', gloss: 'and Joseph also went up', note: 'ἀνέβη is aorist, and it is the main verb.', href: '/lexicon/G305' },
          { form: 'ἥτις καλεῖται Βηθλέεμ', sound: 'HAY-tis ka-LEE-tahee bay-THLE-em', gloss: 'which is called Bethlehem', note: 'καλεῖται stands inside the relative ἥτις.', href: '/lexicon/G2564' },
        ],
      },
      {
        title: 'With Mary',
        body: 'The infinitive of the journey’s aim, and the participle.',
        lines: [
          { form: 'διὰ τὸ εἶναι', sound: 'dee-A to EE-nahee', gloss: 'because he was', note: 'εἶναι stands inside διὰ τὸ.', href: '/lexicon/G1511' },
          { form: 'ἀπογράψασθαι σὺν Μαριὰμ', sound: 'a-po-GRA-psa-sthahee soon ma-ree-AM', gloss: 'to be registered with Mary', note: 'ἀπογράψασθαι is an infinitive.', href: '/lexicon/G583' },
          { form: 'οὔσῃ ἐγκύῳ', sound: 'OO-say eng-KOO-o', gloss: 'who was with child', note: 'οὔσῃ is a participle.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Luke 2:4?', answer: 'ἀνέβη. Aorist: he went up.' },
      { prompt: 'Where does καλεῖται sit?', answer: 'Inside the relative ἥτις.' },
      { prompt: 'What is εἶναι?', answer: 'An infinitive inside διὰ τὸ: because he was of the house of David.' },
    ],
  },
  {
    slug: 'luke-laid-in-a-manger',
    title: 'She laid him in a manger',
    aim: 'Hear ἔτεκεν as the aorist she gave birth, and keep ἦν inside διότι.',
    practices: ['Say ἔτεκεν τὸν υἱὸν', 'Say ἀνέκλινεν and φάτνῃ'],
    passage: { reference: 'Luke 2:6–7', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'She gave birth',
        body: 'ἐπλήσθησαν is aorist: the days were fulfilled. εἶναι is an infinitive inside ἐν τῷ, while they were there. ἔτεκεν, ἐσπαργάνωσεν, and ἀνέκλινεν are aorist: she gave birth, she wrapped him, she laid him. ἦν stands inside διότι: because there was no place for them.',
      },
    ],
    steps: [
      {
        title: 'She gave birth',
        body: 'Three aorists.',
        lines: [
          { form: 'ἔτεκεν τὸν υἱὸν αὐτῆς τὸν πρωτότοκον', sound: 'E-te-ken ton hwee-ON ow-TACE ton pro-TO-to-kon', gloss: 'and she gave birth to her firstborn son', note: 'ἔτεκεν is aorist, and it is the main verb of the birth.', href: '/lexicon/G5088' },
          { form: 'ἐσπαργάνωσεν', sound: 'e-spar-GA-no-sen', gloss: 'and she wrapped him', note: 'Aorist.', href: '/lexicon/G4683' },
          { form: 'ἀνέκλινεν αὐτὸν ἐν φάτνῃ', sound: 'a-NE-klee-nen ow-TON en FAT-nay', gloss: 'and laid him in a manger', note: 'ἀνέκλινεν is aorist.', href: '/lexicon/G347' },
        ],
      },
      {
        title: 'No place',
        body: 'The reason sits inside διότι.',
        lines: [
          { form: 'διότι οὐκ ἦν αὐτοῖς τόπος', sound: 'dee-O-tee ook AYN ow-TOICE TO-pos', gloss: 'because there was no place for them', note: 'ἦν stands inside διότι.', href: '/lexicon/G1510' },
          { form: 'καταλύματι', sound: 'ka-ta-LOO-ma-tee', gloss: 'in the inn', href: '/lexicon/G2646' },
          { form: 'ἐπλήσθησαν', sound: 'e-PLAY-sthay-san', gloss: 'the days were fulfilled', note: 'Aorist.', href: '/lexicon/G4130' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἔτεκεν?', answer: 'Aorist. She gave birth.' },
      { prompt: 'Where does ἦν sit?', answer: 'Inside διότι. Because there was no place.' },
      { prompt: 'What are ἐσπαργάνωσεν and ἀνέκλινεν?', answer: 'Aorists: she wrapped him, and she laid him in a manger.' },
    ],
  },
  {
    slug: 'luke-shepherds-in-the-field',
    title: 'Shepherds in the field',
    aim: 'Hear ἦσαν as the imperfect there were shepherds, and ἐφοβήθησαν as aorist while the English says were filled with fear.',
    practices: ['Say ποιμένες ἦσαν', 'Say ἐφοβήθησαν φόβον μέγαν and name the Greek tense'],
    passage: { reference: 'Luke 2:8–9', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'There were shepherds',
        body: 'ἦσαν is imperfect, and it is the main verb: there were shepherds. ἀγραυλοῦντες and φυλάσσοντες are participles: staying in the fields, and keeping watch. ἐπέστη is aorist: an angel stood by them. The English is appeared. περιέλαμψεν is aorist: the glory shone around them. ἐφοβήθησαν is aorist. The English is they were filled with great fear.',
      },
    ],
    steps: [
      {
        title: 'There were shepherds',
        body: 'The imperfect, and the participles.',
        lines: [
          { form: 'ποιμένες ἦσαν', sound: 'poy-ME-nes AY-san', gloss: 'and there were shepherds', note: 'ἦσαν is imperfect, and it is the main verb.', href: '/lexicon/G1510' },
          { form: 'ἀγραυλοῦντες', sound: 'a-grow-LOON-tes', gloss: 'out in the field', note: 'A participle.', href: '/lexicon/G63' },
          { form: 'φυλάσσοντες φυλακὰς', sound: 'foo-LAS-son-tes foo-la-KAS', gloss: 'keeping watch', note: 'A participle.', href: '/lexicon/G5442' },
        ],
      },
      {
        title: 'They were filled with fear',
        body: 'Name the aorist, and keep the English.',
        lines: [
          { form: 'ἄγγελος κυρίου ἐπέστη', sound: 'ANG-ghe-los koo-REE-oo e-PE-stay', gloss: 'and an angel of the Lord appeared to them', note: 'ἐπέστη is aorist. The English is appeared.', href: '/lexicon/G2186' },
          { form: 'δόξα κυρίου περιέλαμψεν', sound: 'DOX-a koo-REE-oo pe-ree-E-lam-psen', gloss: 'and the glory of the Lord shone around them', note: 'περιέλαμψεν is aorist.', href: '/lexicon/G4034' },
          { form: 'ἐφοβήθησαν φόβον μέγαν', sound: 'e-fo-BAY-thay-san FO-bon ME-gan', gloss: 'and they were filled with great fear', note: 'ἐφοβήθησαν is aorist. The English is were filled with fear.', href: '/lexicon/G5399' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἦσαν?', answer: 'Imperfect. There were shepherds.' },
      { prompt: 'What tense is ἐφοβήθησαν, and what is the English?', answer: 'Aorist. They were filled with great fear.' },
      { prompt: 'What do ἀγραυλοῦντες and φυλάσσοντες do?', answer: 'They are participles: staying out in the field, and keeping watch.' },
    ],
  },
  {
    slug: 'luke-a-savior-is-born',
    title: 'A Savior is born',
    aim: 'Keep ἐτέχθη inside ὅτι, and hear εὐαγγελίζομαι as the present I bring good news.',
    practices: ['Say μὴ φοβεῖσθε', 'Keep ἐστιν inside the relative ὅς'],
    passage: { reference: 'Luke 2:10–12', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Born, inside that',
        body: 'φοβεῖσθε is a present imperative: do not fear. εὐαγγελίζομαι is present, and it is the main verb of the announcement: I bring you good news. ἔσται stands inside the relative ἥτις. ἐτέχθη is aorist, and it stands inside ὅτι. The English is is born. ἐστιν stands inside the relative ὅς. εὑρήσετε is future, and it is the main verb of the sign: you will find.',
      },
    ],
    steps: [
      {
        title: 'I bring good news',
        body: 'The command, and the present.',
        lines: [
          { form: 'μὴ φοβεῖσθε', sound: 'may fo-BEE-sthe', gloss: 'fear not', note: 'φοβεῖσθε is a present imperative.', href: '/lexicon/G5399' },
          { form: 'εὐαγγελίζομαι ὑμῖν χαρὰν μεγάλην', sound: 'yoo-ang-ghe-LEE-dzo-mahee hoo-MIN kha-RAN me-GA-layn', gloss: 'I bring you good news of great joy', note: 'εὐαγγελίζομαι is present, and it is the main verb of the announcement.', href: '/lexicon/G2097' },
        ],
      },
      {
        title: 'Is born',
        body: 'The birth sits inside ὅτι. The finding is future.',
        lines: [
          { form: 'ὅτι ἐτέχθη ὑμῖν σήμερον σωτὴρ', sound: 'HO-tee e-TEKH-thay hoo-MIN SAY-me-ron so-TAYR', gloss: 'for unto you is born this day a Savior', note: 'ἐτέχθη is aorist, and it stands inside ὅτι. The English is is born.', href: '/lexicon/G5088' },
          { form: 'ὅς ἐστιν χριστὸς κύριος', sound: 'HOS e-stin khree-STOS KOO-ree-os', gloss: 'who is Christ the Lord', note: 'ἐστιν stands inside the relative ὅς.', href: '/lexicon/G1510' },
          { form: 'εὑρήσετε βρέφος', sound: 'hyoo-RAY-se-te BRE-fos', gloss: 'you will find a baby', note: 'εὑρήσετε is future, and it is the main verb of the sign.', href: '/lexicon/G2147' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the announcement in verse 10?', answer: 'εὐαγγελίζομαι. Present: I bring good news.' },
      { prompt: 'What tense is ἐτέχθη, where does it sit, and what is the English?', answer: 'Aorist. It stands inside ὅτι. The English is is born.' },
      { prompt: 'Where does ἐστιν sit?', answer: 'Inside the relative ὅς.' },
    ],
  },
  {
    slug: 'luke-let-us-go-over',
    title: 'Let us go over to Bethlehem',
    aim: 'Hear διέλθωμεν and ἴδωμεν as the shepherds’ wish, and keep ἐγνώρισεν inside the relative ὃ.',
    practices: ['Say διέλθωμεν δὴ ἕως Βηθλέεμ', 'Say the glory line and notice that it has no finite verb'],
    passage: { reference: 'Luke 2:13–16', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Let us go',
        body: 'ἐγένετο is aorist: there was with the angel a multitude. αἰνούντων and λεγόντων are participles: praising and saying. The glory line has no finite verb. Abbott-Smith takes εὐδοκίας as good pleasure. The genitive is the reader’s form, and the English is among those with whom he is pleased. διέλθωμεν and ἴδωμεν are the verbs of the shepherds’ wish: let us go, and let us see. ἐγνώρισεν stands inside the relative ὃ. ἦλθαν and ἀνεῦραν are aorist: they went, and they found.',
      },
    ],
    steps: [
      {
        title: 'Let us go',
        body: 'Say the wish. The Lord’s making known sits inside the relative.',
        lines: [
          { form: 'διέλθωμεν δὴ ἕως Βηθλέεμ', sound: 'dee-EL-tho-men day HE-os bay-THLE-em', gloss: 'let us go over to Bethlehem', note: 'διέλθωμεν is the verb of the wish.', href: '/lexicon/G1330' },
          { form: 'ἴδωμεν', sound: 'EE-do-men', gloss: 'and let us see', note: 'The verb of the second wish.', href: '/lexicon/G1492' },
          { form: 'ὃ ὁ κύριος ἐγνώρισεν', sound: 'ho ho KOO-ree-os e-GNO-ree-sen', gloss: 'which the Lord has made known', note: 'ἐγνώρισεν stands inside the relative ὃ.', href: '/lexicon/G1107' },
        ],
      },
      {
        title: 'Glory, and they found',
        body: 'A line with no verb, then the aorists of the finding.',
        lines: [
          { form: 'δόξα ἐν ὑψίστοις θεῷ', sound: 'DOX-a en hoo-PSEE-stoice the-O', gloss: 'glory to God in the highest', note: 'No finite verb.', href: '/lexicon/G1391' },
          { form: 'εἰρήνη ἐν ἀνθρώποις εὐδοκίας', sound: 'ee-RAY-nay en an-THRO-poice yoo-do-KEE-as', gloss: 'and on earth peace among people of his good pleasure', note: 'Abbott-Smith takes εὐδοκίας as good pleasure. The English is among those with whom he is pleased.', href: '/lexicon/G2107' },
          { form: 'ἦλθαν σπεύσαντες καὶ ἀνεῦραν', sound: 'AYL-than SPYOO-san-tes kahee a-NYOO-ran', gloss: 'and they went and found', note: 'ἦλθαν and ἀνεῦραν are aorist.', href: '/lexicon/G429' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the verbs of the shepherds’ wish?', answer: 'διέλθωμεν and ἴδωμεν. Let us go, and let us see.' },
      { prompt: 'Where does ἐγνώρισεν sit?', answer: 'Inside the relative ὃ.' },
      { prompt: 'Does the glory line have a finite verb?', answer: 'No. Abbott-Smith takes εὐδοκίας as good pleasure.' },
    ],
  },
  {
    slug: 'luke-mary-treasured',
    title: 'Mary treasured these things',
    aim: 'Hear συνετήρει as the imperfect she treasured, and keep ἤκουσαν and εἶδον inside the relative οἷς.',
    practices: ['Say Μαριὰμ πάντα συνετήρει', 'Say ὑπέστρεψαν and name its tense'],
    passage: { reference: 'Luke 2:17–20', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'She treasured',
        body: 'ἐγνώρισαν is aorist: they made known. ἐθαύμασαν is aorist: they wondered. συνετήρει is imperfect, and it is the main verb: Mary treasured these things. συμβάλλουσα is a participle: pondering. ὑπέστρεψαν is aorist: the shepherds returned. ἤκουσαν and εἶδον stand inside the relative οἷς. ἐλαλήθη follows καθὼς, as it had been told.',
      },
    ],
    steps: [
      {
        title: 'Mary treasured',
        body: 'The imperfect, and the participle.',
        lines: [
          { form: 'Ἡ δὲ Μαριὰμ πάντα συνετήρει', sound: 'hay de ma-ree-AM PAN-ta soo-ne-TAY-ree', gloss: 'but Mary treasured up all these things', note: 'συνετήρει is imperfect, and it is the main verb.', href: '/lexicon/G4933' },
          { form: 'συμβάλλουσα', sound: 'soom-BAL-loo-sa', gloss: 'pondering', note: 'A participle.', href: '/lexicon/G4820' },
        ],
      },
      {
        title: 'The shepherds returned',
        body: 'The return is the main verb. The hearing and seeing sit inside the relative.',
        lines: [
          { form: 'ὑπέστρεψαν οἱ ποιμένες', sound: 'hoo-PE-stre-psan hoy poy-ME-nes', gloss: 'and the shepherds returned', note: 'ὑπέστρεψαν is aorist, and it is the main verb.', href: '/lexicon/G5290' },
          { form: 'οἷς ἤκουσαν καὶ εἶδον', sound: 'HOYS AY-koo-san kahee EE-don', gloss: 'for all they had heard and seen', note: 'ἤκουσαν and εἶδον stand inside the relative οἷς.', href: '/lexicon/G191' },
          { form: 'ἐθαύμασαν', sound: 'e-THOW-ma-san', gloss: 'they wondered', note: 'Aorist.', href: '/lexicon/G2296' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is συνετήρει?', answer: 'Imperfect. Mary treasured these things.' },
      { prompt: 'What is the main verb of verse 20?', answer: 'ὑπέστρεψαν. Aorist: they returned.' },
      { prompt: 'Where do ἤκουσαν and εἶδον sit?', answer: 'Inside the relative οἷς.' },
    ],
  },
  {
    slug: 'luke-he-was-called-jesus',
    title: 'He was called Jesus',
    aim: 'Hear ἐκλήθη as the aorist passive he was called, and γέγραπται as the perfect it is written.',
    practices: ['Say ἐκλήθη τὸ ὄνομα αὐτοῦ Ἰησοῦς', 'Keep κληθήσεται inside ὅτι'],
    passage: { reference: 'Luke 2:21–24', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Called Jesus',
        body: 'ἐκλήθη is aorist passive, and it is the main verb: he was called Jesus. ἐπλήσθησαν stands inside ὅτε, when the days were fulfilled. ἀνήγαγον is aorist: they brought him up. παραστῆσαι is an infinitive: to present him. γέγραπται is perfect: it is written. κληθήσεται stands inside ὅτι. δοῦναι is an infinitive: to give a sacrifice.',
      },
    ],
    steps: [
      {
        title: 'He was called Jesus',
        body: 'The aorist passive.',
        lines: [
          { form: 'ἐκλήθη τὸ ὄνομα αὐτοῦ Ἰησοῦς', sound: 'e-KLAY-thay to O-no-ma ow-TOO ee-ay-SOOS', gloss: 'and he was called Jesus', note: 'ἐκλήθη is aorist passive, and it is the main verb.', href: '/lexicon/G2564' },
          { form: 'κληθὲν', sound: 'klay-THEN', gloss: 'the name given', note: 'A participle.', href: '/lexicon/G2564' },
        ],
      },
      {
        title: 'It is written',
        body: 'The perfect, and the verb inside ὅτι.',
        lines: [
          { form: 'γέγραπται', sound: 'GHE-grap-tahee', gloss: 'it is written', note: 'Perfect. The main verb.', href: '/lexicon/G1125' },
          { form: 'ὅτι πᾶν ἄρσεν διανοῖγον μήτραν ἅγιον τῷ κυρίῳ κληθήσεται', sound: 'HO-tee PAN AR-sen dee-a-NOY-gon MAY-tran HA-ghee-on TO koo-REE-o klay-THAY-se-tahee', gloss: 'that every male shall be called holy', note: 'κληθήσεται stands inside ὅτι.', href: '/lexicon/G2564' },
          { form: 'δοῦναι', sound: 'DOO-nahee', gloss: 'to offer a sacrifice', note: 'An infinitive.', href: '/lexicon/G1325' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐκλήθη?', answer: 'Aorist passive. He was called Jesus.' },
      { prompt: 'What tense is γέγραπται?', answer: 'Perfect. It is written.' },
      { prompt: 'Where does κληθήσεται sit?', answer: 'Inside ὅτι.' },
    ],
  },
  {
    slug: 'luke-simeon-was-waiting',
    title: 'Simeon was waiting',
    aim: 'Hear ἦν as the imperfect there was a man, and keep ἴδῃ inside πρὶν ἢ ἂν.',
    practices: ['Say ἄνθρωπος ἦν', 'Say ἐδέξατο and name its tense'],
    passage: { reference: 'Luke 2:25–28', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Before he had seen',
        body: 'ἦν is imperfect, and it is the main verb: there was a man in Jerusalem. ᾧ is a relative: whose name was Simeon. ἦν with κεχρηματισμένον says it had been revealed to him. ἰδεῖν is an infinitive: not to see death. ἴδῃ stands inside πρὶν ἢ ἂν, before he had seen the Lord’s Christ. ἐδέξατο is aorist: he took him up.',
      },
    ],
    steps: [
      {
        title: 'There was a man',
        body: 'The imperfect, and the name inside the relative.',
        lines: [
          { form: 'ἄνθρωπος ἦν ἐν Ἰερουσαλὴμ', sound: 'AN-thro-pos AYN en ee-e-roo-sa-LAYM', gloss: 'there was a man in Jerusalem', note: 'ἦν is imperfect, and it is the main verb.', href: '/lexicon/G1510' },
          { form: 'ᾧ ὄνομα Συμεὼν', sound: 'HO O-no-ma soo-me-ON', gloss: 'whose name was Simeon', note: 'ὄνομα stands inside the relative ᾧ.', href: '/lexicon/G4826' },
          { form: 'προσδεχόμενος', sound: 'pro-sde-KHO-me-nos', gloss: 'waiting', note: 'A participle.', href: '/lexicon/G4327' },
        ],
      },
      {
        title: 'It had been revealed',
        body: 'The infinitive, the verb inside before, and the taking up.',
        lines: [
          { form: 'ἦν αὐτῷ κεχρηματισμένον', sound: 'AYN ow-TO ke-khray-ma-tis-ME-non', gloss: 'and it had been revealed to him', note: 'ἦν with the participle κεχρηματισμένον.', href: '/lexicon/G5537' },
          { form: 'μὴ ἰδεῖν θάνατον', sound: 'may ee-DIN THA-na-ton', gloss: 'that he would not see death', note: 'ἰδεῖν is an infinitive.', href: '/lexicon/G1492' },
          { form: 'πρὶν ἢ ἂν ἴδῃ', sound: 'prin ay an EE-day', gloss: 'before he had seen', note: 'ἴδῃ stands inside πρὶν ἢ ἂν.', href: '/lexicon/G1492' },
          { form: 'ἐδέξατο', sound: 'e-DEX-a-to', gloss: 'he took him up', note: 'Aorist.', href: '/lexicon/G1209' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἦν?', answer: 'Imperfect. There was a man.' },
      { prompt: 'Where does ἴδῃ sit?', answer: 'Inside πρὶν ἢ ἂν. Before he had seen.' },
      { prompt: 'What is ἰδεῖν?', answer: 'An infinitive: to see death.' },
    ],
  },
  {
    slug: 'luke-my-eyes-have-seen',
    title: 'My eyes have seen',
    aim: 'Hear ἀπολύεις as the present you are letting depart, and keep εἶδον inside ὅτι.',
    practices: ['Say νῦν ἀπολύεις τὸν δοῦλόν σου', 'Keep ἡτοίμασας inside the relative ὃ'],
    passage: { reference: 'Luke 2:29–32', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Have seen, inside that',
        body: 'ἀπολύεις is present, and it is the main verb: you are letting your servant depart. Thayer takes δοῦλόν as a slave. The English is servant. εἶδον is aorist, and it stands inside ὅτι. The English is have seen. ἡτοίμασας stands inside the relative ὃ. The light line has no finite verb.',
      },
    ],
    steps: [
      {
        title: 'You are letting depart',
        body: 'The present is the main verb of the prayer.',
        lines: [
          { form: 'νῦν ἀπολύεις τὸν δοῦλόν σου', sound: 'NOON a-po-LOO-ice ton DOO-lon soo', gloss: 'now you are letting your servant depart', note: 'ἀπολύεις is present, and it is the main verb.', href: '/lexicon/G630' },
          { form: 'δοῦλόν', sound: 'DOO-lon', gloss: 'servant', note: 'Thayer takes the word as a slave. The English is servant.', href: '/lexicon/G1401' },
        ],
      },
      {
        title: 'My eyes have seen',
        body: 'The seeing sits inside ὅτι. The preparing sits inside the relative.',
        lines: [
          { form: 'ὅτι εἶδον οἱ ὀφθαλμοί μου τὸ σωτήριόν', sound: 'HO-tee EE-don hoy of-thal-MOY moo to so-TAY-ree-on', gloss: 'for my eyes have seen your salvation', note: 'εἶδον is aorist, and it stands inside ὅτι. The English is have seen.', href: '/lexicon/G1492' },
          { form: 'ὃ ἡτοίμασας', sound: 'ho hay-TOY-ma-sas', gloss: 'that you have prepared', note: 'ἡτοίμασας stands inside the relative ὃ.', href: '/lexicon/G2090' },
          { form: 'φῶς εἰς ἀποκάλυψιν ἐθνῶν', sound: 'FOS ice a-po-KA-loo-psin eth-NON', gloss: 'a light for revelation to the Gentiles', note: 'No finite verb.', href: '/lexicon/G5457' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἀπολύεις?', answer: 'Present. You are letting your servant depart.' },
      { prompt: 'What tense is εἶδον, where does it sit, and what is the English?', answer: 'Aorist. It stands inside ὅτι. The English is have seen.' },
      { prompt: 'Where does ἡτοίμασας sit?', answer: 'Inside the relative ὃ.' },
    ],
  },
  {
    slug: 'luke-a-sword-will-pierce',
    title: 'A sword will pierce',
    aim: 'Hear διελεύσεται as the future a sword will pierce, and ὅπως ἂν as purpose: so that.',
    practices: ['Say διελεύσεται ῥομφαία', 'Keep ἀποκαλυφθῶσιν inside ὅπως'],
    passage: { reference: 'Luke 2:33–35', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'So that thoughts may be revealed',
        body: 'ἦν with θαυμάζοντες is imperfect: his father and mother were marveling. κεῖται is present: this child is appointed. διελεύσεται is future, and it is the main verb: a sword will pierce your soul. ἀποκαλυφθῶσιν stands inside ὅπως ἂν. Burton takes ὅπως ἂν as purpose: so that thoughts may be revealed.',
      },
    ],
    steps: [
      {
        title: 'A sword will pierce',
        body: 'The future is the main verb. The revealing is the purpose.',
        lines: [
          { form: 'τὴν ψυχὴν διελεύσεται ῥομφαία', sound: 'tayn psoo-KHAYN dee-e-LYOO-se-tahee hrom-FAHEE-a', gloss: 'a sword will pierce your own soul', note: 'διελεύσεται is future, and it is the main verb.', href: '/lexicon/G1330' },
          { form: 'ὅπως ἂν ἀποκαλυφθῶσιν', sound: 'HO-poce an a-po-ka-loof-THO-sin', gloss: 'so that thoughts may be revealed', note: 'ἀποκαλυφθῶσιν stands inside ὅπως ἂν. Purpose: so that.', href: '/lexicon/G3704' },
        ],
      },
      {
        title: 'A few words',
        body: 'The marveling, and the child who is set.',
        lines: [
          { form: 'ἦν ὁ πατὴρ αὐτοῦ καὶ ἡ μήτηρ θαυμάζοντες', sound: 'AYN ho pa-TAYR ow-TOO kahee hay MAY-tayr thow-MA-dzon-tes', gloss: 'and his father and mother were marveling', note: 'ἦν is imperfect, with the participle θαυμάζοντες.', href: '/lexicon/G1510' },
          { form: 'οὗτος κεῖται', sound: 'HOO-tos KEE-tahee', gloss: 'behold, this child is appointed', note: 'κεῖται is present.', href: '/lexicon/G2749' },
          { form: 'ἀντιλεγόμενον', sound: 'an-tee-le-GO-me-non', gloss: 'opposed', note: 'A participle.', href: '/lexicon/G483' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is διελεύσεται?', answer: 'Future. A sword will pierce.' },
      { prompt: 'What does ὅπως ἂν mean here?', answer: 'Purpose: so that. Burton’s name for it. ἀποκαλυφθῶσιν stands inside it.' },
      { prompt: 'What tense is κεῖται?', answer: 'Present. This child is appointed.' },
    ],
  },
  {
    slug: 'luke-anna-the-prophetess',
    title: 'Anna the prophetess',
    aim: 'Hear ἦν as the main verb there was Anna, and keep ἀφίστατο inside the relative ἣ.',
    practices: ['Say ἦν Ἅννα προφῆτις', 'Hear ηὔξανεν as imperfect'],
    passage: { reference: 'Luke 2:36–40', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'She did not depart',
        body: 'ἦν is imperfect, and it is the main verb: there was Anna, a prophetess. ἀφίστατο stands inside the relative ἣ: who did not depart from the temple. ἀνθωμολογεῖτο and ἐλάλει are imperfect: she was giving thanks, and she was speaking. ἐτέλεσαν stands inside ὡς, when they had finished. ἐπέστρεψαν is aorist: they returned. ηὔξανεν is imperfect: the child grew.',
      },
    ],
    steps: [
      {
        title: 'There was Anna',
        body: 'The main verb, and the relative.',
        lines: [
          { form: 'ἦν Ἅννα προφῆτις', sound: 'AYN HAN-na pro-FAY-tis', gloss: 'and there was Anna, a prophetess', note: 'ἦν is imperfect, and it is the main verb.', href: '/lexicon/G1510' },
          { form: 'ἣ οὐκ ἀφίστατο τοῦ ἱεροῦ', sound: 'hay ook a-FEE-sta-to TOO hee-e-ROO', gloss: 'who did not depart from the temple', note: 'ἀφίστατο stands inside the relative ἣ.', href: '/lexicon/G868' },
        ],
      },
      {
        title: 'The child grew',
        body: 'The return, and the growing.',
        lines: [
          { form: 'ὡς ἐτέλεσαν', sound: 'hos e-TE-le-san', gloss: 'when they had performed', note: 'ἐτέλεσαν stands inside ὡς.', href: '/lexicon/G5055' },
          { form: 'ἐπέστρεψαν', sound: 'e-PE-stre-psan', gloss: 'they returned', note: 'Aorist. The main verb of the return.', href: '/lexicon/G1994' },
          { form: 'παιδίον ηὔξανεν', sound: 'pahee-DEE-on AYOO-xa-nen', gloss: 'and the child grew', note: 'ηὔξανεν is imperfect.', href: '/lexicon/G837' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence about Anna?', answer: 'ἦν. There was Anna.' },
      { prompt: 'Where does ἀφίστατο sit?', answer: 'Inside the relative ἣ.' },
      { prompt: 'What tense is ηὔξανεν?', answer: 'Imperfect. The child grew.' },
    ],
  },
  {
    slug: 'luke-they-did-not-know',
    title: 'His parents did not know',
    aim: 'Hear ἔγνωσαν as the aorist they did not know, and keep ἐγένετο inside ὅτε.',
    practices: ['Say οὐκ ἔγνωσαν οἱ γονεῖς', 'Mark εὑρόντες as a participle'],
    passage: { reference: 'Luke 2:41–45', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'They did not know',
        body: 'ἐπορεύοντο is imperfect: his parents used to go up every year. ἐγένετο stands inside ὅτε, when he was twelve. ὑπέμεινεν is aorist: Jesus stayed behind. ἔγνωσαν is aorist, and it is the main verb of that clause: his parents did not know. ἦλθον is aorist: they went a day’s journey. εὑρόντες is a participle with μὴ: when they did not find him. ὑπέστρεψαν is aorist: they returned.',
      },
    ],
    steps: [
      {
        title: 'They did not know',
        body: 'The staying, and the not knowing.',
        lines: [
          { form: 'ὑπέμεινεν Ἰησοῦς ὁ παῖς', sound: 'hoo-PE-mee-nen ee-ay-SOOS ho PAHEECE', gloss: 'Jesus the boy stayed behind', note: 'ὑπέμεινεν is aorist.', href: '/lexicon/G5278' },
          { form: 'οὐκ ἔγνωσαν οἱ γονεῖς αὐτοῦ', sound: 'ook E-gno-san hoy go-NICE ow-TOO', gloss: 'and his parents did not know it', note: 'ἔγνωσαν is aorist, and it is the main verb of this clause.', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'A few words',
        body: 'The custom, the when-clause, and the search.',
        lines: [
          { form: 'ἐπορεύοντο', sound: 'e-po-RYOO-on-to', gloss: 'they used to go', note: 'Imperfect.', href: '/lexicon/G4198' },
          { form: 'ὅτε ἐγένετο ἐτῶν δώδεκα', sound: 'HO-te e-GHE-ne-to e-TON DO-de-ka', gloss: 'when he was twelve', note: 'ἐγένετο stands inside ὅτε.', href: '/lexicon/G1096' },
          { form: 'μὴ εὑρόντες ὑπέστρεψαν', sound: 'may hyoo-RON-tes hoo-PE-stre-psan', gloss: 'and when they did not find him, they returned', note: 'εὑρόντες is a participle. ὑπέστρεψαν is aorist, and it is the main verb.', href: '/lexicon/G5290' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἔγνωσαν?', answer: 'Aorist. His parents did not know.' },
      { prompt: 'Where does ἐγένετο sit?', answer: 'Inside ὅτε. When he was twelve.' },
      { prompt: 'What is εὑρόντες?', answer: 'A participle: not having found him. The main verb is ὑπέστρεψαν.' },
    ],
  },
  {
    slug: 'luke-in-my-fathers-house',
    title: 'In my Father’s house',
    aim: 'Hear ᾔδειτε as the main verb did you not know, and keep δεῖ inside ὅτι.',
    practices: ['Say οὐκ ᾔδειτε', 'Keep ἐλάλησεν inside the relative ὃ'],
    passage: { reference: 'Luke 2:46–52', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Did you not know',
        body: 'εὗρον is aorist: they found him. ἐποίησας is aorist. The English is why have you treated us so. ἐζητοῦμέν is imperfect. The English is we have been searching. ἐζητεῖτέ stands inside ὅτι, in the question why were you looking. ᾔδειτε is the main verb of the next question: did you not know. It is the pluperfect of the verb to know. δεῖ and εἶναί stand inside ὅτι. συνῆκαν is aorist: they did not understand. ἐλάλησεν stands inside the relative ὃ. ἦν with ὑποτασσόμενος is imperfect: he was submissive. προέκοπτεν is imperfect: Jesus increased.',
      },
    ],
    steps: [
      {
        title: 'Did you not know',
        body: 'The main verb, and the verbs inside ὅτι.',
        lines: [
          { form: 'οὐκ ᾔδειτε', sound: 'ook AY-dee-te', gloss: 'did you not know', note: 'ᾔδειτε is the main verb of the question.', href: '/lexicon/G1492' },
          { form: 'ὅτι ἐν τοῖς τοῦ πατρός μου δεῖ εἶναί', sound: 'HO-tee en TOICE TOO pa-TROS moo DEE EE-nahee', gloss: 'that I must be in my Father’s house', note: 'δεῖ and εἶναί stand inside ὅτι.', href: '/lexicon/G1163' },
        ],
      },
      {
        title: 'A few words',
        body: 'The finding, the relative, the submission, and the growing.',
        lines: [
          { form: 'εὗρον', sound: 'HYOO-ron', gloss: 'they found him', note: 'Aorist.', href: '/lexicon/G2147' },
          { form: 'οὐ συνῆκαν τὸ ῥῆμα ὃ ἐλάλησεν', sound: 'oo soo-NAY-kan to HRAY-ma ho e-LA-lay-sen', gloss: 'they did not understand the saying that he spoke', note: 'συνῆκαν is the main verb. ἐλάλησεν stands inside the relative ὃ.', href: '/lexicon/G4920' },
          { form: 'ἦν ὑποτασσόμενος', sound: 'AYN hoo-po-tas-SO-me-nos', gloss: 'and he was submissive to them', note: 'ἦν is imperfect, with the participle ὑποτασσόμενος.', href: '/lexicon/G1510' },
          { form: 'Ἰησοῦς προέκοπτεν', sound: 'ee-ay-SOOS pro-E-kop-ten', gloss: 'and Jesus increased', note: 'προέκοπτεν is imperfect.', href: '/lexicon/G4298' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of did you not know?', answer: 'ᾔδειτε.' },
      { prompt: 'Where do δεῖ and εἶναί sit?', answer: 'Inside ὅτι.' },
      { prompt: 'Where does ἐλάλησεν sit, and what tense is προέκοπτεν?', answer: 'ἐλάλησεν stands inside the relative ὃ. προέκοπτεν is imperfect: Jesus increased.' },
    ],
  },
]

