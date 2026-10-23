import type { CourseLesson } from './types'

export const latinActsMoreLessons: CourseLesson[] = [
  {
    slug: 'acts-6-1',
    title: 'A growing number and a murmured complaint',
    aim: 'Read the opening of Acts 6 and notice how an ablative absolute sets the scene before the main verb.',
    practices: ['Say crescente numero aloud and name the two words that form the absolute phrase.', 'Find the main verb factum est and say what happened.'],
    passage: { reference: 'Acts 6:1–7', href: '/word/read?book=Acts&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The ablative absolute', body: 'In crescente numero discipulorum the noun numero and its participle crescente stand apart from the rest of the sentence and give the circumstances: with the number of disciples growing. Latin often opens a sentence this way. The main statement then follows in factum est murmur, a murmuring arose. The participle agrees with its noun in case, here both ablative.' },
    ],
    steps: [
      {
        title: 'The setting phrase',
        body: 'Two words carry the background before anything is reported.',
        lines: [
          { form: 'crescente numero', sound: 'kreh-SHEN-teh NOO-meh-roh', gloss: 'with the number growing', note: 'crescente is a participle agreeing with numero; both are ablative.' },
          { form: 'discipulorum', sound: 'dee-shee-poo-LOH-room', gloss: 'of the disciples', note: 'genitive plural, depending on numero.' },
        ],
      },
      {
        title: 'What happened',
        body: 'The main clause reports the complaint and its cause.',
        lines: [
          { form: 'Convocantes autem duodecim', sound: 'kohn-voh-KAHN-tehs OW-tehm DOO-deh-cheem', gloss: 'but the twelve, having called together', note: 'autem is a mild adversative, but or now; it never stands first in its clause.' },
          { form: 'factum est murmur', sound: 'FAHK-toom est MOOR-moor', gloss: 'a murmuring arose', note: 'factum est is the perfect of fieri, to become or happen.' },
          { form: 'adversus Hebræos', sound: 'ahd-VEHR-soos heh-BREH-ohs', gloss: 'against the Hebrews', note: 'adversus takes an accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In crescente numero discipulorum, why are crescente and numero both ablative?', answer: 'They form an ablative absolute giving the circumstances of the main clause.' },
      { prompt: 'What is the main verb of the sentence, and what does it mean?', answer: 'factum est, meaning it happened or came about.' },
    ],
  },
  {
    slug: 'acts-6-8',
    title: 'Stephen, full of grace and fortitude',
    aim: 'See how a participle in agreement describes a person, and how a relative clause identifies a group.',
    practices: ['Read plenus gratia et fortitudine and say which noun plenus agrees with.', 'Point to the relative pronoun in the phrase about the synagogue.'],
    passage: { reference: 'Acts 6:8–15', href: '/word/read?book=Acts&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Agreement and the relative pronoun', body: 'In Stephanus autem plenus gratia et fortitudine the adjective plenus agrees with Stephanus in gender, number, and case, though it sits after the noun. Later, quæ appellatur introduces a clause describing synagoga; the relative pronoun quæ is feminine singular to match its antecedent. Latin relative pronouns take their gender and number from the antecedent and their case from their own clause.' },
    ],
    steps: [
      {
        title: 'Describing Stephen',
        body: 'An adjective and two ablatives tell what filled him.',
        lines: [
          { form: 'Stephanus autem plenus', sound: 'steh-FAH-noos OW-tehm PLEH-noos', gloss: 'but Stephen, full', note: 'autem is a mild adversative, but or now; it never stands first in its clause.' },
          { form: 'plenus gratia', sound: 'PLEH-noos GRAH-tsee-ah', gloss: 'full of grace', note: 'gratia is ablative after plenus.' },
          { form: 'et fortitudine', sound: 'et for-tee-TOO-dee-neh', gloss: 'and of fortitude', note: 'fortitudine is also ablative, parallel with gratia.' },
        ],
      },
      {
        title: 'The synagogue named',
        body: 'A relative clause names the group.',
        lines: [
          { form: 'de synagoga quæ appellatur', sound: 'deh see-nah-GOH-gah kweh ahp-pehl-LAH-toor', gloss: 'from the synagogue which is called', note: 'quæ is feminine singular, agreeing with synagoga.' },
          { form: 'audivimus enim', sound: 'ow-DEE-vee-moos EH-neem', gloss: 'for we have heard', note: 'enim is causal, for; it never stands first in its clause.' },
          { form: 'disputantes cum Stephano', sound: 'dee-spoo-TAHN-tehs koom steh-FAH-noh', gloss: 'arguing with Stephen', note: 'disputantes is a participle in the nominative plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is quæ feminine singular in de synagoga quæ appellatur?', answer: 'It agrees with its antecedent synagoga in gender and number.' },
      { prompt: 'What case are gratia and fortitudine, and why?', answer: 'Ablative, because plenus takes an ablative of the thing one is full of.' },
    ],
  },
  {
    slug: 'acts-7-1',
    title: 'The God of glory appeared to Abraham',
    aim: 'Notice a purpose clause introduced by priusquam and an imperative command in reported speech.',
    practices: ['Say priusquam moraretur and name the verb form after priusquam.', 'Read Exi de terra tua and identify the mood of exi.'],
    passage: { reference: 'Acts 7:1–8', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'priusquam with the subjunctive', body: 'In priusquam moraretur in Charan the conjunction priusquam, before, is followed by a subjunctive verb. Latin commonly uses the subjunctive after priusquam when the event is anticipated rather than stated as fact. The main verb apparuit is indicative and reports what happened.' },
    ],
    steps: [
      {
        title: 'Before he dwelt',
        body: 'A time clause with a subjunctive verb.',
        lines: [
          { form: 'Dixit autem princeps', sound: 'DEEK-seet OW-tehm PREEN-cheps', gloss: 'but the chief said', note: 'autem is a mild adversative, but or now; it never stands first in its clause.' },
          { form: 'priusquam moraretur', sound: 'PREE-oos-kwahm moh-rah-REH-toor', gloss: 'before he dwelt', note: 'moraretur is subjunctive after priusquam.' },
          { form: 'in Charan', sound: 'een KHAH-rahn', gloss: 'in Haran', note: 'a place name; the letter is read as a simple k sound here.' },
        ],
      },
      {
        title: 'The command to go out',
        body: 'God speaks, and the verbs are imperatives.',
        lines: [
          { form: 'Exi de terra tua', sound: 'EHK-see deh TEH-rah TOO-ah', gloss: 'go out from your land', note: 'exi is an imperative; terra tua is ablative with de.' },
          { form: 'veni in terram', sound: 'VEH-nee een TEH-rahm', gloss: 'come into the land', note: 'veni is imperative; terram is accusative with in for motion toward.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is moraretur subjunctive after priusquam?', answer: 'Latin uses the subjunctive after priusquam for an anticipated event.' },
      { prompt: 'What mood are exi and veni, and what does that mood signal?', answer: 'Imperative, signaling a command.' },
    ],
  },
  {
    slug: 'acts-7-9',
    title: 'Joseph sold into Egypt',
    aim: 'Recognize a participle used as the subject and a passive verb with its agent.',
    practices: ['Read patriarchæ æmulantes and say what the participle modifies.', 'Find the passive verb in the clause about Joseph and his brothers.'],
    passage: { reference: 'Acts 7:9–16', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Participles and the passive agent', body: 'In patriarchæ æmulantes, Joseph vendiderunt the participle æmulantes agrees with patriarchæ and describes them as they act. The verb vendiderunt is active: they sold Joseph. Later, cognitus est Joseph a fratribus suis uses a passive verb with a fratribus, the ablative of agent with a, to say by his brothers. The preposition a marks the person who performs a passive action.' },
    ],
    steps: [
      {
        title: 'The envious patriarchs',
        body: 'A participle names the ones who act.',
        lines: [
          { form: 'patriarchæ æmulantes', sound: 'pah-tree-AHR-kheh eh-moo-LAHN-tehs', gloss: 'the patriarchs, being envious', note: 'æmulantes agrees with patriarchæ in the nominative plural.' },
          { form: 'Joseph vendiderunt', sound: 'YOH-sef ven-dee-DEH-roont', gloss: 'they sold Joseph', note: 'vendiderunt is third person plural perfect active.' },
        ],
      },
      {
        title: 'Known by his brothers',
        body: 'A passive verb with its agent.',
        lines: [
          { form: 'Venit autem fames', sound: 'VEH-neet OW-tehm FAH-mehs', gloss: 'but a famine came', note: 'autem is a mild adversative, but or now; it never stands first in its clause.' },
          { form: 'cognitus est Joseph', sound: 'KOH-nyee-toos est YOH-sef', gloss: 'Joseph was known', note: 'cognitus est is passive; the participle agrees with Joseph.' },
          { form: 'a fratribus suis', sound: 'ah frah-TREE-booss SOO-ees', gloss: 'by his brothers', note: 'a with the ablative marks the agent of a passive verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle æmulantes modify in patriarchæ æmulantes?', answer: 'It modifies patriarchæ, describing the patriarchs as envious.' },
      { prompt: 'What does the preposition a with fratribus tell you?', answer: 'It marks the agent, telling who performed the passive action.' },
    ],
  },
  {
    slug: 'acts-7-17',
    title: 'The people grew in Egypt',
    aim: 'Read a Latin clause that reports growth and multiplication, and see how a time clause frames it.',
    practices: ['Say crevit and multiplicatus est aloud, keeping the stress on the first syllable of crevit.', 'Find the two verbs in Acts 7:17 that report the people growing.'],
    passage: { reference: 'Acts 7:17–29', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two verbs of increase', body: 'Crevit and multiplicatus est both report the people growing. The second, multiplicatus est, is a passive form: \'was multiplied.\' The time clause with cum autem appropinquaret sets the scene before the main verbs.' },
    ],
    steps: [
      {
        title: 'The time clause',
        body: 'Cum autem appropinquaret tempus promissionis introduces the moment. Autem is a mild connective, glossed as \'but\' or \'now\'.',
        lines: [
          { form: 'Cum autem appropinquaret tempus promissionis', sound: 'koom OW-tem ap-pro-pin-KWAH-ret TEM-poos pro-mis-see-OH-nis', gloss: 'But when the time of the promise was drawing near', note: 'appropinquaret is a past-time form in a cum clause.' },
        ],
      },
      {
        title: 'The growth reported',
        body: 'The main verbs follow the time clause. Crevit is active; multiplicatus est is a passive-looking form with active sense.',
        lines: [
          { form: 'crevit populus', sound: 'KREH-vit PO-poo-loos', gloss: 'the people grew' },
          { form: 'et multiplicatus est in Ægypto', sound: 'et mool-tee-plee-KAH-toos est in eh-JEEP-toh', gloss: 'and was multiplied in Egypt', note: 'Ægypto begins with eh, not a separate vowel.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does crevit populus mean in Acts 7:17?', answer: 'It means \'the people grew\'.' },
      { prompt: 'Which word in the time clause is a mild connective glossed \'but\' or \'now\'?', answer: 'Autem.' },
    ],
  },
  {
    slug: 'acts-7-30',
    title: 'The angel in the flame',
    aim: 'Read a scene-setting clause with an ablative absolute and a voice from the bush.',
    practices: ['Say expletis annis quadraginta aloud, stressing EXPLETIS.', 'Name the two nouns joined in the opening ablative phrase.'],
    passage: { reference: 'Acts 7:30–36', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'Expletis annis quadraginta is an ablative absolute: a noun and a participle set apart to frame the time. Allen and Greenough treats this construction under ablative uses. The main clause then reports the angel appearing.' },
    ],
    steps: [
      {
        title: 'The framing phrase',
        body: 'The participle and noun agree and stand apart from the main clause.',
        lines: [
          { form: 'Et expletis annis quadraginta', sound: 'et ex-PLEH-tees AN-nees kwah-drah-JEEN-tah', gloss: 'And when forty years were completed', note: 'annis is ablative plural of annus.' },
        ],
      },
      {
        title: 'The appearing',
        body: 'The main verb reports the angel appearing to Moses in the desert. Autem and enim are mild connectives; autem is glossed \'but\' or \'now\', enim \'for\'.',
        lines: [
          { form: 'apparuit illi in deserto montis Sina', sound: 'ap-PAH-roo-it EEL-lee in deh-SEHR-toh MON-tees SEE-nah', gloss: 'he appeared to him in the desert of Mount Sinai' },
          { form: 'angelus in igne flammæ rubi', sound: 'AN-jeh-loos in EE-nyeh FLAM-meh ROO-bee', gloss: 'an angel in the flame of the bush', note: 'igne is ablative of ignis.' },
          { form: 'Moyses autem videns', sound: 'MOY-sehs OW-tem VEE-dens', gloss: 'But Moses, seeing', note: 'autem is a mild connective, glossed \'but\'.' },
        ],
      },
      {
        title: 'The reason for the command',
        body: 'In verse 33 enim gives the reason: the place where Moses stands is holy ground.',
        lines: [
          { form: 'locus enim in quo stas', sound: 'LOH-koos EH-neem een kwoh stahs', gloss: 'for the place where you stand' },
          { form: 'terra sancta est', sound: 'TEHR-rah SAHNK-tah est', gloss: 'is holy ground' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ablative absolute expletis annis quadraginta frame?', answer: 'It frames the time: when forty years were completed.' },
      { prompt: 'What does angelus in igne flammæ rubi mean?', answer: 'It means \'an angel in the flame of the bush\'.' },
    ],
  },
  {
    slug: 'acts-7-37',
    title: 'A prophet like Moses',
    aim: 'Read a promise clause with a future verb and a comparison.',
    practices: ['Say suscitabit vobis Deus aloud, stressing sus-ci-TA-bit.', 'Find the comparison word tamquam and its referent.'],
    passage: { reference: 'Acts 7:37–43', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future and comparison', body: 'Suscitabit is a future form: \'he will raise up\'. Tamquam me adds a comparison, \'like me\'. The clause is reported speech introduced by qui dixit.' },
    ],
    steps: [
      {
        title: 'The promise',
        body: 'The future verb carries the promise; vobis marks the recipients. Autem and enim are mild connectives; autem is glossed \'but\' or \'now\', enim \'for\'.',
        lines: [
          { form: 'Prophetam suscitabit vobis Deus de fratribus vestris', sound: 'pro-FEH-tam soos-shee-TAH-bit VOH-bees DEH-oos deh frah-TREE-boos VES-treees', gloss: 'God will raise up for you a prophet from your brothers', note: 'suscitabit is future active.' },
          { form: 'Moyses enim hic', sound: 'MOY-sehs EH-neem heek', gloss: 'for this Moses', note: 'enim is glossed \'for\'.' },
          { form: 'Convertit autem Deus', sound: 'kon-VEHR-teet OW-tem DEH-oos', gloss: 'But God turned', note: 'autem is a mild connective, glossed \'but\'.' },
        ],
      },
      {
        title: 'The comparison and command',
        body: 'Tamquam me compares the prophet to Moses; ipsum audietis is a future command to listen.',
        lines: [
          { form: 'tamquam me', sound: 'TAM-kwam meh', gloss: 'like me' },
          { form: 'ipsum audietis', sound: 'EEP-soom ow-dee-EH-tis', gloss: 'you will listen to him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is suscitabit and what does it mean?', answer: 'It is future and means \'he will raise up\'.' },
      { prompt: 'What does tamquam me add to the clause?', answer: 'It adds a comparison: the prophet is \'like me\', that is, like Moses.' },
    ],
  },
  {
    slug: 'acts-7-44',
    title: 'The tabernacle of witness',
    aim: 'Read a relative clause and a purpose clause about the tabernacle.',
    practices: ['Say Tabernaculum testimonii aloud, stressing ta-ber-NAH-koo-loom.', 'Find the purpose clause introduced by ut.'],
    passage: { reference: 'Acts 7:44–50', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'Ut faceret illud introduces a purpose: \'so that he might make it\'. The relative clause sicut disposuit illis Deus loquens ad Moysen reports God\'s instruction. Bennett covers ut with the subjunctive for purpose.' },
    ],
    steps: [
      {
        title: 'The tabernacle and its witness',
        body: 'The subject is named first, then the setting. Autem is a mild connective, glossed \'but\' or \'now\'.',
        lines: [
          { form: 'Tabernaculum testimonii fuit cum patribus nostris in deserto', sound: 'ta-ber-NAH-koo-loom tes-tee-MOH-nee-ee FOO-it koom PAH-tree-boos NOS-treees in deh-SEHR-toh', gloss: 'The tabernacle of witness was with our fathers in the desert' },
          { form: 'Salomon autem ædificavit illi domum', sound: 'SAH-lo-mon OW-tem eh-dee-fee-KAH-vit EEL-lee DO-moom', gloss: 'But Solomon built him a house', note: 'autem is glossed \'but\'.' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'Ut with a past-time form states the purpose of the instruction.',
        lines: [
          { form: 'sicut disposuit illis Deus loquens ad Moysen', sound: 'SEE-koot dees-PO-soo-it EEL-lees DEH-oos LOH-kwens ad MOY-zen', gloss: 'as God arranged for them, speaking to Moses' },
          { form: 'ut faceret illud secundum formam quam viderat', sound: 'oot fah-CHEH-ret EEL-lood se-KOON-doom FOR-mam kwam VEE-deh-rat', gloss: 'so that he might make it according to the form he had seen', note: 'faceret is a past-time form after ut.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut faceret illud express?', answer: 'It expresses purpose: \'so that he might make it\'.' },
      { prompt: 'What does Tabernaculum testimonii mean?', answer: 'It means \'the tabernacle of witness\'.' },
    ],
  },
  {
    slug: 'acts-7-51',
    title: 'Present resistance with the dative',
    aim: 'Read a present-tense verb with its dative object and the paired et ... et.',
    practices: ['Find the dative noun that the present verb governs.', 'Notice how et ... et links two subjects.'],
    passage: { reference: 'Acts 7:51–59', href: '/word/read?book=Acts&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative with resistitis', body: 'Spiritui Sancto resistitis puts the person resisted in the dative. The form Spiritui is dative singular; resistitis is present active. The same verse pairs patres vestri and vos with ita et vos, so the comparison is explicit in the wording.' },
    ],
    steps: [
      {
        title: 'The dative object',
        body: 'The verb resisto takes its object in the dative, not the accusative.',
        lines: [
          { form: 'Spiritui Sancto resistitis', sound: 'spee-ree-TOO-ee SAHNK-toh reh-ZEES-tees', gloss: 'you resist the Holy Spirit', note: 'Spiritui is dative singular; Sancto agrees with it.' },
        ],
      },
      {
        title: 'The paired comparison',
        body: 'Two ets frame the comparison between the fathers and the hearers.',
        lines: [
          { form: 'sicut patres vestri, ita et vos', sound: 'SEE-koot PAH-trehs VEH-stree EE-tah eht wohs', gloss: 'as your fathers, so also you', note: 'sicut introduces the first term, ita the second.' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem appears in verse 54 and marks a mild contrast or continuation.',
        lines: [
          { form: 'Audientes autem hæc', sound: 'ow-DEE-ehn-tehs OW-tehm hehk', gloss: 'and hearing these things', note: 'autem is a mild connective, here and.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does resistitis govern here?', answer: 'The dative, seen in Spiritui Sancto.' },
      { prompt: 'What does the second et in ita et vos do?', answer: 'It adds vos to the comparison, giving so also you.' },
      { prompt: 'How does the passage end in verse 60?', answer: 'They stone Stephen, and he dies; the text says he fell asleep.' },
    ],
  },
  {
    slug: 'acts-8-1',
    title: 'A passive factum est and a participle in apposition',
    aim: 'Read facta est with its subject and a present participle describing ongoing action.',
    practices: ['Match the passive verb to its feminine subject.', 'See how a present participle adds an ongoing action.'],
    passage: { reference: 'Acts 8:1–4', href: '/word/read?book=Acts&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Facta est and the participle', body: 'Facta est autem in illa die persecutio magna: the verb is passive and agrees with persecutio, feminine singular. In verse 3, intrans and trahens are present participles describing what Saul was doing while he devastated the church. The Latin is a bridge here, not the original text of Acts.' },
    ],
    steps: [
      {
        title: 'Agreement of facta est',
        body: 'The passive verb agrees with its subject in gender and number.',
        lines: [
          { form: 'Facta est autem in illa die persecutio magna', sound: 'FAHK-tah est OW-tehm een EEL-lah DEE-eh pehr-seh-KOO-tsee-oh MAH-nyah', gloss: 'and a great persecution arose on that day', note: 'facta est agrees with persecutio, feminine singular; autem is a mild connective, here and.' },
        ],
      },
      {
        title: 'Present participles of Saul\'s action',
        body: 'Two present participles carry the ongoing sense of what he was doing.',
        lines: [
          { form: 'per domos intrans, et trahens viros ac mulieres', sound: 'pehr DOH-mohs EEN-trahns, et TRAH-ehns VEE-rohs ahk moo-LEE-eh-rehs', gloss: 'going through the houses and dragging men and women', note: 'intrans and trahens are present participles; ac links the two nouns.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is facta est feminine?', answer: 'It agrees with its subject persecutio, which is feminine singular.' },
      { prompt: 'What time does intrans express?', answer: 'Present time, an action going on as he acted.' },
    ],
  },
  {
    slug: 'acts-8-5',
    title: 'Intendebant and the dative of attention',
    aim: 'Read an imperfect verb of attention with its dative and a passive infinitive of report.',
    practices: ['Identify the imperfect tense of intendebant.', 'Notice dicens se esse, a reported claim.'],
    passage: { reference: 'Acts 8:5–13', href: '/word/read?book=Acts&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect and reported claim', body: 'Intendebant autem turbæ his quæ a Philippo dicebantur: the imperfect intendebant describes continued attention, and turbæ is dative. In verse 9, dicens se esse aliquem magnum reports Simon\'s own claim with an infinitive. The Latin wording is what is taught here.' },
    ],
    steps: [
      {
        title: 'Continued attention',
        body: 'The imperfect shows an ongoing action, and the person attended to stands in the dative.',
        lines: [
          { form: 'Intendebant autem turbæ his quæ a Philippo dicebantur', sound: 'een-tehn-DEH-bahnt OW-tehm TOOR-beh ees kweh ah fee-LEEP-poh dee-cheh-BAHN-toor', gloss: 'and the crowds were paying attention to what was said by Philip', note: 'intendebant is imperfect; turbæ is dative; dicebantur is passive.' },
        ],
      },
      {
        title: 'A reported claim',
        body: 'An infinitive after dicens gives the content of what was said.',
        lines: [
          { form: 'dicens se esse aliquem magnum', sound: 'DEE-chens seh EHS-seh ah-LEE-kwehm MAH-nyoom', gloss: 'saying that he himself was someone great', note: 'se is the reflexive referring to Simon; esse is the infinitive of the report.' },
        ],
      },
      {
        title: 'The connective enim',
        body: 'Enim appears in verse 7 and gives a reason or explanation.',
        lines: [
          { form: 'Multi enim eorum qui habebant spiritus immundos', sound: 'MOOL-tee EH-neem eh-OH-room kwee hah-BEH-bahnt SPEE-ree-toos eem-MOON-dohs', gloss: 'for many of those who had unclean spirits', note: 'enim is a causal connective, here for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperfect intendebant add?', answer: 'It presents the attention as continuing over time.' },
      { prompt: 'What does dicens se esse aliquem magnum report?', answer: 'Simon\'s own claim about himself, given with an infinitive.' },
    ],
  },
  {
    slug: 'acts-8-14',
    title: 'Cum with the pluperfect and a purpose clause',
    aim: 'Read a cum clause with the pluperfect and ut with the subjunctive.',
    practices: ['Recognize the pluperfect after cum.', 'See ut acciperent as a purpose clause.'],
    passage: { reference: 'Acts 8:14–25', href: '/word/read?book=Acts&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum clause and purpose', body: 'Cum autem audissent Apostoli: the pluperfect audissent after cum marks an action completed before the main verb miserunt. In verse 15, ut acciperent gives the purpose of oraverunt, with the subjunctive. The passage is described by its grammar and wording only.' },
    ],
    steps: [
      {
        title: 'Pluperfect after cum',
        body: 'The cum clause states what had happened before the sending.',
        lines: [
          { form: 'Cum autem audissent Apostoli qui erant Jerosolymis', sound: 'koom OW-tehm ow-DEES-sehnt ah-POH-stoh-lee kwee EH-rahnt yeh-roh-soh-LEE-mees', gloss: 'and when the apostles who were at Jerusalem had heard', note: 'audissent is pluperfect subjunctive; erant is imperfect.' },
        ],
      },
      {
        title: 'Purpose with ut',
        body: 'Ut with the subjunctive expresses the aim of the prayer.',
        lines: [
          { form: 'oraverunt pro ipsis ut acciperent Spiritum Sanctum', sound: 'oh-rah-VEH-roont proh EEP-sees oot ahk-TCHEE-peh-rehnt SPEE-ree-toom SAHNK-toom', gloss: 'they prayed for them that they might receive the Holy Spirit', note: 'acciperent is imperfect subjunctive after ut.' },
        ],
      },
      {
        title: 'The connective enim',
        body: 'Enim appears in verse 16 and gives a reason or explanation.',
        lines: [
          { form: 'nondum enim in quemquam illorum venerat', sound: 'NOHN-doom EH-neem een KWEHM-kwahm EEL-loh-room VEH-neh-raht', gloss: 'for he had not yet come upon any of them', note: 'enim is a causal connective, here for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does audissent show about timing?', answer: 'It is pluperfect, so the hearing came before the sending.' },
      { prompt: 'What does ut acciperent express?', answer: 'The purpose of their prayer, that they might receive.' },
    ],
  },
  {
    slug: 'acts-8-26',
    title: 'An angel speaks to Philip',
    aim: 'Recognize the present participle in -ens and its use in a narrative clause.',
    practices: ['Find the participle that modifies Philippum in verse 26.', 'Notice how legensque joins two actions in verse 28.'],
    passage: { reference: 'Acts 8:26–35', href: '/word/read?book=Acts&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The -ens participle', body: 'Forms like dicens and legens are present participles. They name an action happening at the same time as the main verb and agree with their noun. Dicens agrees with the angel, legens with the eunuch.' },
    ],
    steps: [
      {
        title: 'Hear the participle',
        body: 'In verse 26 the angel is the one speaking. The form dicens carries the speaking alongside the main verb locutus est.',
        lines: [
          { form: 'dicens', sound: 'DEE-chens', gloss: 'saying' },
          { form: 'locutus est', sound: 'lo-KOO-toos EST', gloss: 'spoke' },
        ],
      },
      {
        title: 'A second participle',
        body: 'In verse 28 the eunuch is sitting and reading. The form legens agrees with him and adds the reading to the sitting.',
        lines: [
          { form: 'sedens', sound: 'SEH-dens', gloss: 'sitting' },
          { form: 'legensque', sound: 'leh-JENS-kweh', gloss: 'and reading' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The passage often uses autem, a common connective that can mean \'but\', \'however\', or simply \'now\'. In verse 26 it marks a new development in the narrative.',
        lines: [
          { form: 'Angelus autem Domini', sound: 'AHN-jeh-loos OW-tem DOH-mee-nee', gloss: 'but the angel of the Lord' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form dicens in verse 26 describe?', answer: 'It describes the angel as the one speaking.' },
      { prompt: 'Which word in verse 28 is a present participle meaning \'reading\'?', answer: 'Legens, joined to sedens by -que.' },
    ],
  },
  {
    slug: 'acts-8-36',
    title: 'The eunuch asks about baptism',
    aim: 'Notice the impersonal verb licet and its use with an infinitive.',
    practices: ['Find licet in verse 37 and its infinitive.', 'See how the question in verse 36 uses quid prohibet.'],
    passage: { reference: 'Acts 8:36–40', href: '/word/read?book=Acts&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Licet with an infinitive', body: 'Licet is an impersonal verb meaning \'it is permitted\'. It often stands with an infinitive, as in licet baptizari, \'it is permitted to be baptized\'. The form does not change for person.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'In verse 36 the eunuch asks what prevents him from being baptized. The verb prohibet takes an accusative and an infinitive.',
        lines: [
          { form: 'quid prohibet me baptizari', sound: 'kweed PROH-ee-bet meh bap-tee-DZAH-ree', gloss: 'what prevents me from being baptized' },
        ],
      },
      {
        title: 'The permission',
        body: 'Philip answers with licet and an infinitive. The permission is stated without a personal subject.',
        lines: [
          { form: 'licet', sound: 'LEE-chet', gloss: 'it is permitted' },
          { form: 'baptizari', sound: 'bap-tee-DZAH-ree', gloss: 'to be baptized' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a common connective meaning \'but\', \'however\', or \'now\'. In verse 37 it introduces Philip\'s reply.',
        lines: [
          { form: 'Dixit autem Philippus', sound: 'DEE-ksit OW-tem fee-LEEP-poos', gloss: 'but Philip said' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is licet in verse 37?', answer: 'It is an impersonal verb meaning \'it is permitted\'.' },
      { prompt: 'Which infinitive follows licet?', answer: 'Baptizari, \'to be baptized\'.' },
    ],
  },
  {
    slug: 'acts-9-1',
    title: 'Saul on the road',
    aim: 'Recognize the ablative absolute in a narrative sentence.',
    practices: ['Find the ablative absolute in verse 8.', 'See how the participle agrees with its noun.'],
    passage: { reference: 'Acts 9:1–9', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'A noun and a participle in the ablative, set off from the main clause, form an ablative absolute. It gives the circumstance for the main action. In verse 8 apertisque oculis means \'and with eyes opened\' or \'when his eyes had been opened\'.' },
    ],
    steps: [
      {
        title: 'The circumstance',
        body: 'In verse 8 the main verb is videbat. The phrase apertisque oculis stands apart and tells the circumstance.',
        lines: [
          { form: 'apertisque oculis', sound: 'ah-pehr-TEES-kweh OH-koo-lees', gloss: 'and with eyes opened' },
          { form: 'nihil videbat', sound: 'NEE-eel vee-DEH-baht', gloss: 'he saw nothing' },
        ],
      },
      {
        title: 'The participle agrees',
        body: 'The participle in apertisque is apertis, ablative plural, and agrees with oculis. The enclitic -que adds \'and\'. The two words form the absolute phrase.',
        lines: [
          { form: 'apertisque', sound: 'ah-pehr-TEES-kweh', gloss: 'and having been opened' },
          { form: 'oculis', sound: 'OH-koo-lees', gloss: 'eyes' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a common connective meaning \'but\', \'however\', or \'now\'. In verse 1 it marks the introduction of Saul.',
        lines: [
          { form: 'Saulus autem', sound: 'SOW-loos OW-tem', gloss: 'but Saul' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the ablative absolute in verse 8?', answer: 'Apertisque oculis, \'and with eyes opened\'.' },
      { prompt: 'Which word does apertis agree with?', answer: 'It agrees with oculis in case and number.' },
    ],
  },
  {
    slug: 'acts-9-10',
    title: 'Ananias is sent to Saul',
    aim: 'Notice the purpose clause with ut and the subjunctive.',
    practices: ['Find the ut clause in verse 15.', 'See how the subjunctive portet expresses purpose.'],
    passage: { reference: 'Acts 9:10–19', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the subjunctive', body: 'A purpose clause uses ut with a subjunctive verb. In verse 15 ut portet means \'so that he may carry\'. The subjunctive portet is present and depends on the main verb est.' },
    ],
    steps: [
      {
        title: 'The purpose',
        body: 'The Lord says Saul is a chosen vessel. The ut clause states the purpose of that choice.',
        lines: [
          { form: 'ut portet', sound: 'oot POHR-tet', gloss: 'so that he may carry' },
          { form: 'nomen meum', sound: 'NOH-men MEH-oom', gloss: 'my name' },
        ],
      },
      {
        title: 'The subjunctive',
        body: 'Portet is present subjunctive. The ut clause depends on the main clause and gives its purpose.',
        lines: [
          { form: 'portet', sound: 'POHR-tet', gloss: 'he may carry' },
        ],
      },
      {
        title: 'The words autem and enim',
        body: 'Autem and enim are common connectives. Autem means \'but\', \'however\', or \'now\'; enim means \'for\'. In verse 10 autem introduces Ananias, and in verse 11 enim gives a reason.',
        lines: [
          { form: 'Erat autem', sound: 'EH-raht OW-tem', gloss: 'but there was' },
          { form: 'ecce enim orat', sound: 'EHT-cheh EH-neem OH-raht', gloss: 'for behold, he is praying' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause in verse 15 express?', answer: 'It expresses purpose: \'so that he may carry my name\'.' },
      { prompt: 'What mood is portet?', answer: 'It is present subjunctive.' },
    ],
  },
  {
    slug: 'acts-9-20',
    title: 'Preaching in the synagogues',
    aim: 'Read the imperfect verbs of Acts 9:20–25 and see how the Latin keeps an action going in past time.',
    practices: ['Say prædicabat and dicebant aloud with the stress marked.', 'Find the two imperfect forms in verse 21.'],
    passage: { reference: 'Acts 9:20–25', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect', body: 'The imperfect names a past action as ongoing or repeated. prædicabat is \'he was preaching\', dicebant is \'they were saying\'. The ending -bat or -bant marks it. Allen and Greenough treats the imperfect as past action in progress.' },
    ],
    steps: [
      {
        title: 'Hear the ongoing past',
        body: 'Both verbs describe what went on over time, not a single finished act.',
        lines: [
          { form: 'prædicabat', sound: 'preh-dee-KAH-baht', gloss: 'he was preaching' },
          { form: 'dicebant', sound: 'dee-CHEH-bahnt', gloss: 'they were saying' },
        ],
      },
      {
        title: 'The same ending',
        body: 'The -ba- element carries the past-progressive sense; the personal ending follows it.',
        lines: [
          { form: 'Stupebant autem omnes', sound: 'stoo-PEH-bahnt OW-tem OM-nes', gloss: 'but all were astonished' },
          { form: 'convalescebat', sound: 'kon-vah-leh-SHEH-baht', gloss: 'he was growing stronger' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -bat or -bant show in these verbs?', answer: 'It marks past action as ongoing or repeated, the imperfect.' },
      { prompt: 'How would you render convalescebat here?', answer: '\'He was growing stronger\', an ongoing process in past time.' },
    ],
  },
  {
    slug: 'acts-9-26',
    title: 'Barnabas takes him to the apostles',
    aim: 'Notice how the Latin uses cum with a pluperfect subjunctive to set the time of an action.',
    practices: ['Read the opening clause of verse 26 aloud.', 'Point to the verb that follows cum.'],
    passage: { reference: 'Acts 9:26–31', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with a pluperfect subjunctive', body: 'In Cum autem venisset the word cum introduces a circumstance and venisset is the pluperfect subjunctive of the verb \'to come\'. The clause sets the time for what follows: when he had come. Bennett describes cum clauses of this kind as marking circumstance or time.' },
    ],
    steps: [
      {
        title: 'Setting the scene',
        body: 'The cum clause comes first and frames the main statement.',
        lines: [
          { form: 'Cum autem venisset', sound: 'koom OW-tehm veh-NEES-seht', gloss: 'but when he had come' },
          { form: 'tentabat se jungere', sound: 'tehn-TAH-baht seh YOON-jeh-reh', gloss: 'he was trying to join himself' },
        ],
      },
      {
        title: 'A second cum clause',
        body: 'Verse 30 opens the same way, with cum and a pluperfect subjunctive.',
        lines: [
          { form: 'Quod cum cognovissent', sound: 'kwod koom koh-nyoh-VEES-sehnt', gloss: 'and when the brothers had learned this' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the cum clause in verse 26 do?', answer: 'It sets the time or circumstance for the main clause that follows.' },
      { prompt: 'Which word in Cum autem venisset carries the \'having come\' sense?', answer: 'venisset, the past form of the verb.' },
    ],
  },
  {
    slug: 'acts-9-32',
    title: 'Peter heals Aeneas',
    aim: 'See how a direct command is given with the imperative mood in Acts 9:32–35.',
    practices: ['Say surge and sterne tibi aloud.', 'Name the person each imperative addresses.'],
    passage: { reference: 'Acts 9:32–35', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperative', body: 'The imperative gives a direct command. surge is \'rise\' and sterne tibi is \'make your bed\'. The form addresses one person. Allen and Greenough lists the imperative as the mood of command.' },
    ],
    steps: [
      {
        title: 'The setting',
        body: 'Factum est autem opens the scene, and the clause with ut names where Peter went.',
        lines: [
          { form: 'Factum est autem', sound: 'FAHK-toom ehst OW-tem', gloss: 'now it came about' },
          { form: 'deveniret ad sanctos', sound: 'deh-veh-NEE-ret ahd SAHNK-tohs', gloss: 'he came to the saints' },
        ],
      },
      {
        title: 'Commands to Aeneas',
        body: 'Peter speaks directly to one man, so the verbs are singular imperatives.',
        lines: [
          { form: 'surge', sound: 'SOOR-jeh', gloss: 'rise' },
          { form: 'sterne tibi', sound: 'STEHR-neh TEE-bee', gloss: 'make your bed' },
        ],
      },
      {
        title: 'The healing stated',
        body: 'Before the commands, Peter states what is happening.',
        lines: [
          { form: 'sanat te Dominus', sound: 'SAH-naht teh DOH-mee-noos', gloss: 'the Lord heals you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are surge and sterne?', answer: 'The imperative, used for direct commands.' },
      { prompt: 'How many people does surge address?', answer: 'One, since it is a singular imperative.' },
    ],
  },
  {
    slug: 'acts-9-36',
    title: 'Tabitha raised in Joppa',
    aim: 'Read the passive forms in Acts 9:36–43 and see how the Latin reports what was done to someone.',
    practices: ['Find two passive verbs in verses 37 and 42.', 'Say factum est aloud with the stress marked.'],
    passage: { reference: 'Acts 9:36–43', href: '/word/read?book=Acts&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive reported events', body: 'The passive presents the subject as receiving the action. Factum est is \'it was made\' or \'it came about\'. Notum autem factum est is \'it became known\'. Bennett explains that the passive shifts attention from the doer to what happens.' },
    ],
    steps: [
      {
        title: 'What happened',
        body: 'These passive forms report events without naming a doer.',
        lines: [
          { form: 'Factum est', sound: 'FAHK-toom ehst', gloss: 'it came about' },
          { form: 'Notum autem factum est', sound: 'NOH-toom OW-tehm FAHK-toom ehst', gloss: 'but it became known' },
        ],
      },
      {
        title: 'What was done to her',
        body: 'The passive also reports actions done to Tabitha.',
        lines: [
          { form: 'posuerunt eam', sound: 'poh-soo-EH-roont ehm', gloss: 'they placed her' },
          { form: 'assignavit eam vivam', sound: 'ahs-see-nyah-VEET EH-ahm VEE-vahm', gloss: 'he presented her alive' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the passive do in Notum autem factum est?', answer: 'It presents the event as happening to the subject rather than naming a doer.' },
      { prompt: 'Is posuerunt eam passive?', answer: 'No, it is active: \'they placed her\'.' },
    ],
  },
  {
    slug: 'acts-10-1',
    title: 'A man named Cornelius in Caesarea',
    aim: 'Read the opening description of Cornelius and notice how a relative clause identifies a person.',
    practices: ['Say the phrase centurio cohortis quæ dicitur Italica aloud, then give its gloss.', 'Point out the two words that name Cornelius and his office.'],
    passage: { reference: 'Acts 10:1–8', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses with qui and quæ', body: 'The cohort is identified by a short clause: cohortis quæ dicitur Italica, \'of the cohort which is called Italica.\' The form quæ is the feminine relative pronoun agreeing with cohortis, and dicitur is passive, \'is called.\' The same pattern appears again in verse 5 with quemdam, \'a certain man,\' and in verse 6 with cujus est domus juxta mare, \'whose house is by the sea.\' Allen and Greenough treats the relative pronoun under its agreement rules.' },
    ],
    steps: [
      {
        title: 'Identify the cohort',
        body: 'The noun cohortis is feminine, so the relative pronoun is feminine too.',
        lines: [
          { form: 'cohortis quæ dicitur Italica', sound: 'koh-OR-tees kweh DEE-chee-toor ee-TAH-lee-kah', gloss: 'of the cohort which is called Italica', note: 'quæ agrees with cohortis; dicitur is passive.' },
        ],
      },
      {
        title: 'Name the man and his house',
        body: 'Two short phrases give Cornelius his name and his household.',
        lines: [
          { form: 'Vir autem quidam erat in Cæsarea', sound: 'VEER OW-tem KWEE-dahm EH-raht een cheh-sah-REH-ah', gloss: 'now a certain man was in Caesarea' },
          { form: 'nomine Cornelius', sound: 'NOH-mee-neh kor-NEH-lee-oos', gloss: 'by name Cornelius' },
          { form: 'cum omni domo sua', sound: 'koom OM-nee DOH-moh SOO-ah', gloss: 'with all his household' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the form quæ feminine in cohortis quæ dicitur Italica?', answer: 'It agrees with the feminine noun cohortis.' },
      { prompt: 'What does dicitur mean in this clause?', answer: 'It is passive, \'is called.\'' },
    ],
  },
  {
    slug: 'acts-10-9',
    title: 'Peter on the roof and the command to rise',
    aim: 'Read the vision scene and learn the imperative forms used in the command.',
    practices: ['Say Surge, Petre: occide, et manduca and give each gloss.', 'Find the two imperatives that follow the address to Peter.'],
    passage: { reference: 'Acts 10:9–16', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperatives in the vision', body: 'The voice gives three commands: Surge, \'rise,\' occide, \'kill,\' and manduca, \'eat.\' These are present imperatives, second person singular. The address Petre is a vocative. In verse 15 a negative command appears: ne dixeris, \'do not say,\' where ne with the perfect subjunctive form gives a prohibition. Bennett describes the imperative and the prohibitions with ne.' },
    ],
    steps: [
      {
        title: 'The three commands',
        body: 'Each imperative is singular and addressed to Peter.',
        lines: [
          { form: 'Postera autem die', sound: 'POH-steh-rah OW-tem DEE-eh', gloss: 'but on the next day' },
          { form: 'Surge, Petre', sound: 'SOOR-jeh PEH-treh', gloss: 'Rise, Peter', note: 'Surge is imperative; Petre is vocative.' },
          { form: 'occide, et manduca', sound: 'ot-CHEE-deh et man-DOO-kah', gloss: 'kill, and eat' },
        ],
      },
      {
        title: 'The prohibition',
        body: 'A negative command uses ne with a perfect subjunctive form.',
        lines: [
          { form: 'ne dixeris', sound: 'neh DEE-kseh-rees', gloss: 'do not say', note: 'ne with the perfect subjunctive form.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are Surge, occide, and manduca?', answer: 'They are present imperatives, second person singular.' },
      { prompt: 'How is the prohibition in verse 15 formed?', answer: 'With ne and the perfect subjunctive form dixeris.' },
    ],
  },
  {
    slug: 'acts-10-17',
    title: 'The messengers at the gate',
    aim: 'Read the arrival of Cornelius\'s men and notice the participle describing Peter\'s thinking.',
    practices: ['Say Petro autem cogitante de visione and give its gloss.', 'Name the participle that describes Peter and the noun it agrees with.'],
    passage: { reference: 'Acts 10:17–23', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute with a present participle', body: 'The phrase Petro autem cogitante de visione, \'but while Peter was thinking about the vision,\' uses a noun and a present participle in the ablative, a construction that sets the circumstances. The participle cogitante agrees with Petro. A similar pattern appears in verse 23 with Sequenti autem die, \'but on the following day.\' Allen and Greenough covers the ablative absolute.' },
    ],
    steps: [
      {
        title: 'Peter thinking',
        body: 'The noun and participle stand apart from the main clause.',
        lines: [
          { form: 'Petro autem cogitante de visione', sound: 'PEH-troh OW-tem koh-jee-TAN-teh deh vee-see-OH-neh', gloss: 'but while Peter was thinking about the vision', note: 'autem is \'but\'; cogitante agrees with Petro.' },
        ],
      },
      {
        title: 'The men who were sent',
        body: 'A relative clause identifies the men at the door.',
        lines: [
          { form: 'viri qui missi erant a Cornelio', sound: 'VEE-ree kwee MEES-see EH-rant ah kor-NEH-lee-oh', gloss: 'the men who had been sent by Cornelius', note: 'missi erant is passive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are Petro and cogitante in?', answer: 'Both are ablative, forming an ablative absolute.' },
      { prompt: 'What does autem mean here?', answer: 'It means \'but.\'' },
    ],
  },
  {
    slug: 'acts-10-24',
    title: 'Cornelius meets Peter at Caesarea',
    aim: 'Read the meeting and notice the perfect active verb that describes Cornelius falling at Peter\'s feet.',
    practices: ['Say procidens ad pedes ejus adoravit and give its gloss.', 'Identify the participle and the finite verb in that phrase.'],
    passage: { reference: 'Acts 10:24–33', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A perfect verb and its participle', body: 'The phrase procidens ad pedes ejus adoravit, \'falling at his feet, he worshipped,\' has a present participle procidens and a finite verb adoravit. The verb adoravit is perfect active, \'he worshipped\'; it is not deponent. The participle procidens agrees with Cornelius, the subject. Bennett treats the perfect as a completed action.' },
    ],
    steps: [
      {
        title: 'Falling and worshipping',
        body: 'The participle describes the posture; the finite verb gives the action.',
        lines: [
          { form: 'Altera autem die introivit Cæsaream', sound: 'AHL-teh-rah OW-tem DEE-eh een-troh-EE-veet cheh-sah-REH-ahm', gloss: 'but on the next day he entered Caesarea' },
          { form: 'procidens ad pedes ejus adoravit', sound: 'proh-CHEE-dens ah PEH-des EH-yoos ah-doh-RAH-veet', gloss: 'falling at his feet, he worshipped', note: 'perfect active, not deponent.' },
        ],
      },
      {
        title: 'Peter raises him',
        body: 'A second verb shows Peter\'s response.',
        lines: [
          { form: 'elevavit eum, dicens', sound: 'eh-leh-VAH-veet EH-oom DEE-chens', gloss: 'he raised him, saying', note: 'dicens is a present participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is adoravit, and what does it mean?', answer: 'It is perfect active, \'he worshipped\'; the verb is not deponent.' },
      { prompt: 'Which word does the participle procidens agree with?', answer: 'It agrees with Cornelius, the subject of the sentence.' },
    ],
  },
  {
    slug: 'acts-10-34',
    title: 'Peter opens his mouth and speaks',
    aim: 'Recognize a present active participle in the nominative and see how it frames the speaker.',
    practices: ['Find the participle that opens the sentence and name its case.', 'Say what the main verb is and who performs it.'],
    passage: { reference: 'Acts 10:34–43', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A nominative participle setting the scene', body: 'Aperiens is a present active participle in the nominative, agreeing with Petrus, the subject. Latin often uses such a participle to set the circumstances before the main verb dixit. The participle names an action of the same person who then speaks. Allen and Greenough treats a present participle as describing action that accompanies the main verb.' },
    ],
    steps: [
      {
        title: 'The opening participle',
        body: 'Aperiens agrees with Petrus and describes what Peter does as he speaks. The main verb follows in dixit.',
        lines: [
          { form: 'Aperiens autem Petrus os suum', sound: 'ah-PEH-ree-ens OW-tem PEH-troos ohs SOO-oom', gloss: 'But Peter, opening his mouth', note: 'autem is a mild connective, here rendered but.' },
          { form: 'dixit', sound: 'DEEK-seet', gloss: 'he said' },
        ],
      },
      {
        title: 'The content of the speech',
        body: 'The words after dixit give what Peter says. Comperi is a completed action, and the quia clause states its content.',
        lines: [
          { form: 'In veritate comperi', sound: 'een veh-ree-TAH-teh KOM-peh-ree', gloss: 'in truth I have found out' },
          { form: 'quia non est personarum acceptor Deus', sound: 'KWEE-ah nohn est per-soh-NAH-room ah-TCHEP-tor DEH-oos', gloss: 'that God is not one who shows favoritism toward persons', note: 'personarum acceptor is a phrase meaning one who accepts faces, that is, shows partiality.' },
          { form: 'incipiens enim a Galilæa', sound: 'een-CHEE-pee-ens EH-neem ah gah-lee-LEH-ah', gloss: 'for beginning from Galilee' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Aperiens, and with what does it agree?', answer: 'It is nominative and agrees with Petrus, the subject.' },
      { prompt: 'Which word is the main verb of the sentence?', answer: 'dixit is the main verb.' },
    ],
  },
  {
    slug: 'acts-10-44',
    title: 'While Peter was still speaking',
    aim: 'Notice an ablative absolute with a present participle and read the main clause that follows.',
    practices: ['Identify the two words that form the absolute phrase.', 'Name the main verb and its subject.'],
    passage: { reference: 'Acts 10:44–48', href: '/word/read?book=Acts&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An ablative absolute', body: 'Adhuc loquente Petro is an ablative absolute: a noun and a participle in the ablative, grammatically separate from the main clause. It gives the time during which the main action happens. The main verb is cecidit, with Spiritus Sanctus as subject.' },
    ],
    steps: [
      {
        title: 'The absolute phrase',
        body: 'The participle loquente and the noun Petro stand in the ablative and set the time. Adhuc means still or yet.',
        lines: [
          { form: 'Adhuc loquente Petro', sound: 'ah-DOOK loh-KWEN-teh PEH-troh', gloss: 'while Peter was still speaking' },
          { form: 'verba hæc', sound: 'VEHR-bah ehk', gloss: 'these words', note: 'hæc is the neuter plural of hic, hæc, hoc.' },
        ],
      },
      {
        title: 'The main clause',
        body: 'With the absolute phrase set aside, the sentence has its own subject and verb.',
        lines: [
          { form: 'cecidit Spiritus Sanctus', sound: 'cheh-CHEE-deet SPEE-ree-toos SAHNK-toos', gloss: 'the Holy Spirit fell' },
          { form: 'super omnes qui audiebant verbum', sound: 'SOO-per OM-nehs kwee ow-dee-EH-bahnt VEHR-boom', gloss: 'upon all who were hearing the word', note: 'audiebant is imperfect, an ongoing past action.' },
          { form: 'Audiebant enim illos loquentes linguis', sound: 'ow-dee-EH-bahnt EH-neem EEL-lohs loh-KWEN-tehs LEEN-gwees', gloss: 'for they were hearing them speaking in tongues' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two words make up the ablative absolute?', answer: 'loquente and Petro.' },
      { prompt: 'What is the subject of cecidit?', answer: 'Spiritus Sanctus is the subject.' },
    ],
  },
  {
    slug: 'acts-11-1',
    title: 'The apostles and brothers hear',
    aim: 'Read a quoniam clause and see how a perfect verb reports news.',
    practices: ['Find the verb of hearing and its subject.', 'Point out the clause introduced by quoniam.'],
    passage: { reference: 'Acts 11:1–8', href: '/word/read?book=Acts&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A clause of report with quoniam', body: 'Audierunt is third person plural perfect, and its subjects are Apostoli and fratres. The clause introduced by quoniam gives the content of what was heard. Here quoniam is best rendered that.' },
    ],
    steps: [
      {
        title: 'Who heard',
        body: 'The verb comes first, then its compound subject. The relative clause qui erant in Judæa describes the brothers.',
        lines: [
          { form: 'Audierunt autem Apostoli et fratres', sound: 'ow-dee-EH-roont OW-tem ah-POS-toh-lee et FRAH-trehs', gloss: 'But the apostles and brothers heard', note: 'autem is a mild connective, here but.' },
          { form: 'qui erant in Judæa', sound: 'kwee EH-rahnt een yoo-DEH-ah', gloss: 'who were in Judea' },
        ],
      },
      {
        title: 'What was heard',
        body: 'The quoniam clause states the report. Receperunt is another perfect verb, here with gentes as subject.',
        lines: [
          { form: 'quoniam et gentes receperunt verbum Dei', sound: 'KWOH-nee-ahm et JEN-tehs reh-CHEH-peh-roont VEHR-boom DEH-ee', gloss: 'that the Gentiles also received the word of God', note: 'gentes is the nominative plural of gens, subject of receperunt.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quoniam introduce here?', answer: 'It introduces the content of what the apostles and brothers heard.' },
      { prompt: 'What tense is Audierunt?', answer: 'It is perfect, third person plural.' },
    ],
  },
  {
    slug: 'acts-11-9',
    title: 'A voice answers from heaven',
    aim: 'See a second-person perfect subjunctive in a prohibition and read the relative clause before it.',
    practices: ['Find the relative clause that begins the sentence.', 'Identify the verb of the prohibition and its person.'],
    passage: { reference: 'Acts 11:9–18', href: '/word/read?book=Acts&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A prohibition with a perfect subjunctive', body: 'Dixeris is second person singular perfect subjunctive, used with ne in a prohibition: do not say. The relative clause Quæ Deus mundavit comes first and supplies the object. Mundavit is perfect, a completed act of God.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'Quæ is neuter plural, referring to things. Deus is the subject of mundavit.',
        lines: [
          { form: 'Quæ Deus mundavit', sound: 'kweh DEH-oos moon-DAH-veet', gloss: 'what God has cleansed' },
          { form: 'Respondit autem vox secundo de cælo', sound: 'reh-SPON-deet OW-tem voks seh-KOON-doh deh CHEH-loh', gloss: 'But a voice answered a second time from heaven', note: 'vox is the subject; secundo is an adverb here, a second time.' },
        ],
      },
      {
        title: 'The prohibition',
        body: 'Tu is added for contrast with God. Ne with the perfect subjunctive forbids the action.',
        lines: [
          { form: 'tu ne commune dixeris', sound: 'too neh kom-MOO-neh DEEK-seh-rees', gloss: 'do not you call it common', note: 'commune is neuter, agreeing with the things just named.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood and tense is dixeris?', answer: 'It is perfect subjunctive, second person singular.' },
      { prompt: 'What does the relative clause Quæ Deus mundavit supply?', answer: 'It supplies the object of the prohibition, the things God has cleansed.' },
    ],
  },
  {
    slug: 'acts-11-19',
    title: 'The men who were scattered preach',
    aim: 'Read a relative clause and a purpose phrase in the account of the scattered believers.',
    practices: ['Say the phrase qui dispersi fuerant aloud and give its gloss.', 'Point out the word nemini and say what it modifies.'],
    passage: { reference: 'Acts 11:19–24', href: '/word/read?book=Acts&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses', body: 'A form of qui, quæ, or quod ties a clause to a noun already given. In this passage qui dispersi fuerant describes the men just named, and quæ erat Jerosolymis describes the church. Read the relative with its antecedent, not as a new sentence.' },
    ],
    steps: [
      {
        title: 'The scattered men',
        body: 'The relative clause names what happened to these men before they traveled.',
        lines: [
          { form: 'qui dispersi fuerant', sound: 'kwee dee-SPER-see FWEH-rant', gloss: 'who had been scattered', note: 'qui is the relative pronoun; dispersi fuerant is a passive form of the verb.' },
          { form: 'perambulaverunt', sound: 'peh-ram-boo-lah-VEH-roont', gloss: 'they traveled through' },
          { form: 'nemini loquentes verbum', sound: 'NEH-mee-nee loh-KWEN-tehs VER-boom', gloss: 'speaking the word to no one', note: 'nemini is dative, the person addressed.' },
        ],
      },
      {
        title: 'The church at Jerusalem',
        body: 'The same relative form appears again, this time with a place. The word autem also appears in this passage, marking a contrast or development.',
        lines: [
          { form: 'ecclesiæ quæ erat Jerosolymis', sound: 'eh-KLEH-see-eh kweh EH-rat yeh-roh-soh-LEE-mees', gloss: 'to the church which was at Jerusalem', note: 'quæ agrees with ecclesiæ.' },
          { form: 'miserunt Barnabam', sound: 'MEE-seh-roont bar-NAH-bam', gloss: 'they sent Barnabas' },
          { form: 'Pervenit autem sermo', sound: 'per-VEH-neet OW-tehm SER-moh', gloss: 'but the word came', note: 'autem is a postpositive particle meaning \'but\' or \'however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative quæ refer to in the phrase ecclesiæ quæ erat Jerosolymis?', answer: 'It refers to the church, the noun it agrees with.' },
      { prompt: 'What case is nemini, and what does it mark?', answer: 'It is dative, marking the people to whom they did not speak.' },
    ],
  },
  {
    slug: 'acts-11-25',
    title: 'Barnabas finds Saul and the disciples are named',
    aim: 'Notice an ut clause of result and an ablative of place.',
    practices: ['Read the ita ut clause and say what result it names.', 'Give the gloss of Antiochiæ in its phrase.'],
    passage: { reference: 'Acts 11:25–30', href: '/word/read?book=Acts&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Result with ut', body: 'After ita, the word ut introduces the outcome of what was just said. Here the long teaching had a result: the disciples were first called christiani. Keep ita and ut together when you read.' },
    ],
    steps: [
      {
        title: 'Seeking Saul',
        body: 'A purpose clause with ut opens the passage. The word autem also appears, marking a transition.',
        lines: [
          { form: 'ut quæreret Saulum', sound: 'oot KWEH-reh-ret SOW-loom', gloss: 'to seek Saul', note: 'quæreret is imperfect subjunctive after ut.' },
          { form: 'perduxit Antiochiam', sound: 'per-DOOK-seet an-tee-oh-KEE-am', gloss: 'he brought him to Antioch' },
          { form: 'Profectus est autem Barnabas', sound: 'proh-FEHK-toos est OW-tehm BAR-nah-bahs', gloss: 'but Barnabas set out', note: 'autem is a postpositive particle meaning \'but\' or \'however\'.' },
        ],
      },
      {
        title: 'The name at Antioch',
        body: 'The result clause names the new title.',
        lines: [
          { form: 'ita ut cognominarentur', sound: 'EE-tah oot koh-nyoh-mee-nah-REN-toor', gloss: 'so that they were named', note: 'cognominarentur is passive subjunctive.' },
          { form: 'primum Antiochiæ discipuli, christiani', sound: 'PREE-moom an-tee-OH-kee-eh dee-SHEE-poo-lee, krees-tee-AH-nee', gloss: 'the disciples first at Antioch, Christians', note: 'Antiochiæ is a locative-type form naming the place.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ita mark in the clause ita ut cognominarentur?', answer: 'It marks the result, that the disciples were named Christians.' },
      { prompt: 'What does Antiochiæ tell you in primum Antiochiæ discipuli?', answer: 'It names the place where they were first called disciples.' },
    ],
  },
  {
    slug: 'acts-12-1',
    title: 'Herod lays hands on the church',
    aim: 'Read an ut clause of purpose and a gerundive of obligation.',
    practices: ['Say the ut clause and name its purpose.', 'Explain what custodiendum adds to the sentence.'],
    passage: { reference: 'Acts 12:1–5', href: '/word/read?book=Acts&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose and the gerundive', body: 'An ut clause with a subjunctive verb states the aim of an action. A gerundive, ending in -ndus or -ndum, names what must be done to its noun. Both appear here in one short account.' },
    ],
    steps: [
      {
        title: 'The king\'s purpose',
        body: 'The first sentence gives the aim with ut. The word autem also appears, marking a new development.',
        lines: [
          { form: 'misit Herodes rex manus', sound: 'MEE-seet eh-ROH-dehs rehks MAH-noos', gloss: 'Herod the king laid hands', note: 'manus is the object of misit here.' },
          { form: 'ut affligeret quosdam de ecclesia', sound: 'oot af-FLEE-jeh-ret KWOHS-dam deh eh-KLEH-see-ah', gloss: 'to afflict some from the church', note: 'affligeret is imperfect subjunctive after ut.' },
          { form: 'Eodem autem tempore', sound: 'eh-OH-dem OW-tehm TEM-poh-reh', gloss: 'but at the same time', note: 'autem is a postpositive particle meaning \'but\' or \'however\'.' },
        ],
      },
      {
        title: 'Guarded in prison',
        body: 'The gerundive states what was to be done with Peter.',
        lines: [
          { form: 'tradens quatuor quaternionibus militum custodiendum', sound: 'TRAH-dehns KWAH-twor kwah-tehr-tsee-OH-nee-boos MEE-lee-toom koos-toh-dee-EN-doom', gloss: 'handing him over to four squads of soldiers to be guarded', note: 'custodiendum is a gerundive agreeing with the one handed over.' },
          { form: 'volens post Pascha producere eum populo', sound: 'VOH-lehns pohst PAH-skah proh-DOO-cheh-reh ehoom POH-poo-loh', gloss: 'wishing after the Passover to bring him out to the people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause tell you in misit Herodes rex manus, ut affligeret?', answer: 'It gives the purpose of Herod\'s action, to afflict some of the church.' },
      { prompt: 'What does the gerundive custodiendum express?', answer: 'It expresses what was to be done with Peter, namely that he be guarded.' },
    ],
  },
  {
    slug: 'acts-12-6',
    title: 'Chains fall and the angel leads Peter out',
    aim: 'Read a cum clause and a chain of commands in the rescue scene.',
    practices: ['Read the cum clause and say what was about to happen.', 'List the imperative forms the angel speaks.'],
    passage: { reference: 'Acts 12:6–11', href: '/word/read?book=Acts&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands and a cum clause', body: 'A cum clause with a subjunctive verb sets the circumstances of the main action. Imperative forms give direct orders. In this scene the circumstances are given first, then the angel speaks in commands.' },
    ],
    steps: [
      {
        title: 'The night before',
        body: 'The cum clause sets the time and the plan.',
        lines: [
          { form: 'Cum autem producturus eum esset Herodes', sound: 'koom OW-tehm proh-dook-TOO-roos ehoom EHS-set eh-ROH-dehs', gloss: 'but when Herod was about to bring him out', note: 'producturus is a future participle with esset.' },
          { form: 'vinctus catenis duabus', sound: 'WEENK-toos kah-TEH-nees doo-AH-boos', gloss: 'bound with two chains', note: 'catenis is ablative.' },
        ],
      },
      {
        title: 'The angel\'s commands',
        body: 'The angel speaks in imperatives.',
        lines: [
          { form: 'Surge velociter', sound: 'SOOR-jeh veh-LOH-chee-tehr', gloss: 'Rise quickly' },
          { form: 'Præcingere, et calcea te caligas tuas', sound: 'preh-CHEEN-jeh-reh, et KAL-cheh-ah teh KAH-lee-gahs TOO-ahs', gloss: 'Gird yourself, and put on your sandals', note: 'calcea is imperative; the soft c is pronounced ch.' },
          { form: 'Circumda tibi vestimentum tuum, et sequere me', sound: 'cheer-KOOM-dah TEE-bee vehs-tee-MEN-toom TOO-oom, et SEH-kweh-reh meh', gloss: 'Wrap your garment around you, and follow me', note: 'sequere is imperative; the soft c is pronounced ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the cum clause with esset tell you?', answer: 'It sets the circumstance that Herod was about to bring Peter out.' },
      { prompt: 'What mood are Surge and sequere?', answer: 'They are imperatives, direct commands from the angel.' },
    ],
  },
  {
    slug: 'acts-12-12',
    title: 'Ablative absolute with a present participle',
    aim: 'Recognize an ablative absolute formed by a present participle and a noun, and see how it sets the time or circumstance for the main clause.',
    practices: ['Find the ablative absolute in Acts 12:13 and identify its two parts.', 'Explain how the ablative absolute relates to the main verb.'],
    passage: { reference: 'Acts 12:12–19', href: '/word/read?book=Acts&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'An ablative absolute is a phrase made of a noun or pronoun in the ablative case together with a participle in the ablative. It stands apart from the main clause and gives the circumstances—often the time—under which the main action happens. In Acts 12:13, Pulsante autem eo ostium januæ, the phrase Pulsante ... eo (with eo in the ablative) means \'while he was knocking.\' The main clause then tells what happened: processit puella ... nomine Rhode. The conjunction autem is best rendered \'but\' or \'now.\' Allen and Greenough treats the ablative absolute among the uses of the ablative.' },
    ],
    steps: [
      {
        title: 'Identify the ablative absolute',
        body: 'In Acts 12:13, the phrase Pulsante autem eo ostium januæ contains a present participle (Pulsante) and a pronoun (eo) in the ablative. Together they mean \'while he was knocking.\' The word ostium (accusative) is the object of the knocking, not part of the absolute phrase.',
        lines: [
          { form: 'Pulsante autem eo ostium januæ', sound: 'pool-SAHN-teh OW-tehm EH-oh OHS-tee-oom YAH-noo-eh', gloss: 'but while he was knocking at the door of the gate' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The main clause follows: processit puella ad audiendum, nomine Rhode. The girl came forward to listen; her name was Rhode. The ablative absolute sets the scene for her action.',
        lines: [
          { form: 'processit puella ad audiendum, nomine Rhode', sound: 'proh-CHEHS-seet poo-EHL-lah ahd ow-dee-EHN-doom NOH-mee-neh ROH-deh', gloss: 'the girl came forward to listen, by name Rhode' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two parts of the ablative absolute in Acts 12:13?', answer: 'The present participle Pulsante and the pronoun eo, both in the ablative.' },
      { prompt: 'What does the ablative absolute Pulsante autem eo ostium januæ mean?', answer: 'It means \'but while he was knocking at the door of the gate.\'' },
    ],
  },
  {
    slug: 'acts-12-20',
    title: 'Ablative absolute with a perfect participle',
    aim: 'Recognize an ablative absolute formed by a perfect participle and a noun, and see how it expresses a circumstance that is already complete.',
    practices: ['Find the ablative absolute in Acts 12:21 and identify its two parts.', 'Explain how the perfect participle in the ablative absolute differs from a present participle.'],
    passage: { reference: 'Acts 12:20–25', href: '/word/read?book=Acts&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect participle in the ablative absolute', body: 'A perfect participle in the ablative, together with a noun or pronoun in the ablative, forms an ablative absolute that usually describes a circumstance that has already happened before the main action. In Acts 12:21, Statuto autem die Herodes vestitus veste regia sedit pro tribunali, the phrase Statuto ... die means \'when the day had been fixed.\' The main clause then tells what Herod did. The perfect participle Statuto is passive: the day was fixed by someone. Bennett explains that the ablative absolute often uses a perfect participle to show prior action.' },
    ],
    steps: [
      {
        title: 'Identify the ablative absolute',
        body: 'In Acts 12:21, Statuto autem die is an ablative absolute: the perfect participle Statuto (from statuo, \'I fix\') and the noun die (ablative of dies) agree in case, number, and gender. The phrase means \'but when the day had been fixed.\' The conjunction autem is \'but\' or \'now.\'',
        lines: [
          { form: 'Statuto autem die', sound: 'stah-TOO-toh OW-tehm DEE-eh', gloss: 'but when the day had been fixed' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The main clause follows: Herodes vestitus veste regia sedit pro tribunali, et concionabatur ad eos. Herod, clothed in royal robe, sat on the judgment seat and addressed them. The ablative absolute sets the time for this action.',
        lines: [
          { form: 'Herodes vestitus veste regia sedit pro tribunali', sound: 'eh-ROH-dehs vehs-TEE-toos VEHS-teh REH-jee-ah SEH-deet proh tree-BOO-nah-lee', gloss: 'Herod, clothed in a royal robe, sat on the judgment seat' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two parts of the ablative absolute in Acts 12:21?', answer: 'The perfect participle Statuto and the noun die, both in the ablative.' },
      { prompt: 'What does the ablative absolute Statuto autem die mean?', answer: 'It means \'but when the day had been fixed.\'' },
    ],
  },
]
