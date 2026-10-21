import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

// Expansion round: James, one question on verses not yet covered.
export const greekWorkbenchExpansionLessons: CourseLesson[] = [
  {
    slug: "wb-james-testing-endurance",
    title: "Workbench: testing produces endurance",
    aim: "Identify the participle γινώσκοντες and the subject of κατεργάζεται in James 1:3.",
    practices: ["Parse γινώσκοντες", "Find the subject of κατεργάζεται"],
    passage: { reference: "James 1:3", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The verse begins with a participle, γινώσκοντες, present active, nominative plural: knowing. It agrees with the implied subject, the brothers addressed in the previous verse. The main clause is τὸ δοκίμιον ὑμῶν τῆς πίστεως κατεργάζεται ὑπομονήν. The subject is τὸ δοκίμιον, the testing, and the object is ὑπομονήν. The genitive τῆς πίστεως defines the testing.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the participle, the subject, and the object.",
        lines: [
          {
            form: "γινώσκοντες ὅτι τὸ δοκίμιον ὑμῶν τῆς πίστεως κατεργάζεται ὑπομονήν",
            sound: "ghee-NO-skon-tes HO-tee to do-KEE-mee-on hoo-MON tays PEE-ste-oce ka-ter-GA-dze-tahee hoo-po-mo-NAYN",
            gloss: "knowing that the testing of your faith produces endurance", note: "γινώσκοντες present participle; κατεργάζεται present middle/passive indicative.", href: '/lexicon/G2716',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is γινώσκοντες?", answer: "Present active participle, nominative plural: knowing." },
      { prompt: "What is the subject of κατεργάζεται?", answer: "τὸ δοκίμιον, the testing." },
      { prompt: "What is the object?", answer: "ὑπομονήν, endurance." },
    ],
  },
  {
    slug: "wb-james-ask-in-faith",
    title: "Workbench: ask in faith",
    aim: "Identify the third singular imperative αἰτείτω and the participle διακρινόμενος in James 1:6.",
    practices: ["Parse αἰτείτω", "Say what διακρινόμενος modifies"],
    passage: { reference: "James 1:6", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "αἰτείτω is present active imperative, third singular: let him ask. The subject is the one who lacks wisdom from verse 5. ἐν πίστει is the manner, and μηδὲν διακρινόμενος is a present middle/passive participle agreeing with the same subject: doubting nothing. The second sentence compares the doubter to a wave, with two more present passive participles, ἀνεμιζομένῳ and ῥιπιζομένῳ.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the imperative, the participle, and the comparison.",
        lines: [
          {
            form: "αἰτείτω δὲ ἐν πίστει μηδὲν διακρινόμενος",
            sound: "ahee-TEE-to de en PEE-stee may-DEN dee-a-kree-NO-me-nos",
            gloss: "but let him ask in faith, doubting nothing", note: "αἰτείτω present active imperative, third singular; διακρινόμενος present participle.", href: '/lexicon/G0154',
          },
          {
            form: "ὁ γὰρ διακρινόμενος ἔοικεν κλύδωνι θαλάσσης ἀνεμιζομένῳ καὶ ῥιπιζομένῳ",
            sound: "ho gar dee-a-kree-NO-me-nos E-oy-ken KLOO-do-nee tha-LAS-sace a-ne-mee-dzo-ME-no kahee hree-pee-dzo-ME-no",
            gloss: "for the one who doubts is like a wave of the sea, blown and tossed by the wind", note: "ἔοικεν perfect active indicative; two present passive participles.", href: '/lexicon/G1252',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What person is αἰτείτω?", answer: "Third singular present imperative: let him ask." },
      { prompt: "What does διακρινόμενος modify?", answer: "The one asking: doubting nothing." },
      { prompt: "What tense is ἔοικεν?", answer: "Perfect active: he has been likened, and is like." },
    ],
  },
  {
    slug: "wb-james-lowly-brother",
    title: "Workbench: the lowly brother",
    aim: "Identify the imperative καυχάσθω and the two dative phrases in James 1:9.",
    practices: ["Parse καυχάσθω", "Say what ἐν τῷ ὕψει qualifies"],
    passage: { reference: "James 1:9", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "καυχάσθω is present middle/passive imperative, third singular: let him boast. The subject is ὁ ἀδελφὸς ὁ ταπεινός, the lowly brother. The phrase ἐν τῷ ὕψει αὐτοῦ is dative: in his exaltation. The adjective ταπεινός is attributive, not predicate. The verse does not say the brother is exalted now; it names the sphere in which he is to boast.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the imperative, the subject, and the dative phrase.",
        lines: [
          {
            form: "καυχάσθω δὲ ὁ ἀδελφὸς ὁ ταπεινὸς ἐν τῷ ὕψει αὐτοῦ",
            sound: "kow-KHA-stho de ho a-del-FOS ho ta-pee-NOS en to HOO-psee ow-TOO",
            gloss: "but let the lowly brother boast in his exaltation", note: "καυχάσθω present imperative, third singular; ὕψει dative singular.", href: '/lexicon/G2744',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood and person is καυχάσθω?", answer: "Present imperative, third singular: let him boast." },
      { prompt: "What is the subject?", answer: "ὁ ἀδελφὸς ὁ ταπεινός, the lowly brother." },
      { prompt: "What case is ὕψει, and what does it express?", answer: "Dative, the sphere: in his exaltation." },
    ],
  },
  {
    slug: "wb-james-sun-and-grass",
    title: "Workbench: the sun and the grass",
    aim: "Identify the two aorist verbs ἀνέτειλεν and ἐξήρανεν, and the future μαρανθήσεται in James 1:11.",
    practices: ["Parse the aorists", "Parse the future passive"],
    passage: { reference: "James 1:11", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "ἀνέτειλεν is aorist active, third singular: rose. ἐξήρανεν is aorist active: withered. The subject of the first is ὁ ἥλιος, and of the second the same sun. ἐξέπεσεν is second aorist: fell. ἀπώλετο is second aorist middle: perished. The comparison ends with μαρανθήσεται, future passive: will fade away, whose subject is ὁ πλούσιος.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the aorists in the description and the future in the application.",
        lines: [
          {
            form: "ἀνέτειλεν γὰρ ὁ ἥλιος σὺν τῷ καύσωνι καὶ ἐξήρανεν τὸν χόρτον",
            sound: "a-NE-tee-len gar ho HAY-lee-os soon to KOW-so-nee kahee e-XAY-ra-nen ton KHOR-ton",
            gloss: "for the sun rose with scorching heat and withered the grass", note: "ἀνέτειλεν and ἐξήρανεν aorist active indicatives.", href: '/lexicon/G0393',
          },
          {
            form: "οὕτως καὶ ὁ πλούσιος ἐν ταῖς πορείαις αὐτοῦ μαρανθήσεται",
            sound: "HOO-toce kahee ho PLOO-see-os en taheece po-REE-aheece ow-TOO ma-ran-THAY-se-tahee",
            gloss: "so also the rich man will fade away in his pursuits", note: "μαρανθήσεται future passive indicative, third singular.", href: '/lexicon/G3133',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense are ἀνέτειλεν and ἐξήρανεν?", answer: "Aorist active: rose, withered." },
      { prompt: "What tense and voice is μαρανθήσεται?", answer: "Future passive: will fade away." },
      { prompt: "Who is the subject of μαρανθήσεται?", answer: "ὁ πλούσιος, the rich man." },
    ],
  },
  {
    slug: "wb-james-drawn-by-desire",
    title: "Workbench: drawn by desire",
    aim: "Identify the two present passive participles in James 1:14 and what they modify.",
    practices: ["Parse ἐξελκόμενος", "Parse δελεαζόμενος"],
    passage: { reference: "James 1:14", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The main verb is πειράζεται, present passive, third singular: is tempted. The subject is ἕκαστος, each person. ὑπὸ τῆς ἰδίας ἐπιθυμίας names the agent: by his own desire. The two participles ἐξελκόμενος and δελεαζόμενος are present passive, nominative singular, and they agree with ἕκαστος. They describe the process, not a second action.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the passive verb and the two participles that agree with the subject.",
        lines: [
          {
            form: "ἕκαστος δὲ πειράζεται ὑπὸ τῆς ἰδίας ἐπιθυμίας ἐξελκόμενος καὶ δελεαζόμενος",
            sound: "HE-ka-stos de pee-RA-dze-tahee hoo-PO tays ee-DEE-as e-pee-thoo-MEE-as e-xel-KO-me-nos kahee de-le-a-DZO-me-nos",
            gloss: "but each one is tempted by his own desire, being drawn away and enticed", note: "πειράζεται present passive; ἐξελκόμενος and δελεαζόμενος present passive participles.", href: '/lexicon/G3985',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What case and tense are the two participles?", answer: "Nominative singular, present passive." },
      { prompt: "What do they modify?", answer: "ἕκαστος, each one." },
      { prompt: "What does ὑπό with the genitive mark here?", answer: "The agent: by his own desire." },
    ],
  },
  {
    slug: "wb-james-word-of-truth",
    title: "Workbench: brought forth by the word",
    aim: "Identify the aorist participle βουληθεὶς and the infinitive εἶναι in James 1:18.",
    practices: ["Parse βουληθεὶς", "Say what ἀπαρχήν is"],
    passage: { reference: "James 1:18", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "βουληθεὶς is aorist passive participle in form but active in sense: having willed. It agrees with God, the implied subject. ἀπεκύησεν is aorist active: he brought forth. λόγῳ ἀληθείας is a dative of means. The purpose is εἰς τὸ εἶναι ἡμᾶς ἀπαρχήν τινα, with the accusative and infinitive. ἀπαρχήν is predicate accusative: firstfruits.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the participle, the main verb, and the infinitive clause.",
        lines: [
          {
            form: "βουληθεὶς ἀπεκύησεν ἡμᾶς λόγῳ ἀληθείας",
            sound: "boo-lay-THICE a-pe-KOO-ay-sen hay-MAS LO-go a-lay-THEE-as",
            gloss: "having willed, he brought us forth by the word of truth", note: "βουληθεὶς aorist participle; ἀπεκύησεν aorist active indicative.", href: '/lexicon/G0616',
          },
          {
            form: "εἰς τὸ εἶναι ἡμᾶς ἀπαρχήν τινα τῶν αὐτοῦ κτισμάτων",
            sound: "ice to EE-nahee hay-MAS a-par-KHAYN tee-NA ton ow-TOO ktee-SMA-ton",
            gloss: "so that we should be a kind of firstfruits of his creatures", note: "εἶναι present infinitive; ἀπαρχήν predicate accusative.", href: '/lexicon/G0536',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is βουληθεὶς, and with whom does it agree?", answer: "Aorist participle, agreeing with God: having willed." },
      { prompt: "What does λόγῳ ἀληθείας express?", answer: "Dative of means: by the word of truth." },
      { prompt: "What is ἀπαρχήν in the infinitive clause?", answer: "Predicate accusative: a kind of firstfruits." },
    ],
  },
  {
    slug: "wb-james-quick-to-hear",
    title: "Workbench: quick to hear",
    aim: "Identify the imperative ἔστω and the two infinitives in James 1:19.",
    practices: ["Parse ἔστω", "Count the infinitives and the third εἰς phrase"],
    passage: { reference: "James 1:19", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "Ἴστε is perfect imperative, second plural, from οἶδα: know. The main verb is ἔστω, present imperative of εἰμί, third singular: let him be. The subject is πᾶς ἄνθρωπος, and the predicates are ταχύς and βραδύς, repeated. The three εἰς τό phrases take aorist infinitives: ἀκοῦσαι, λαλῆσαι, and the noun ὀργήν after the third εἰς. The third phrase has no infinitive.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the imperative of εἰμί and the infinitives that follow.",
        lines: [
          {
            form: "Ἴστε, ἀδελφοί μου ἀγαπητοί· ἔστω δὲ πᾶς ἄνθρωπος ταχὺς εἰς τὸ ἀκοῦσαι",
            sound: "EE-ste a-del-FOY moo a-ga-pay-TOY E-sto de PAS AN-thro-pos ta-KHOOS ice to a-KOO-sahee",
            gloss: "know, my beloved brothers: let every man be quick to hear", note: "Ἴστε perfect imperative; ἔστω present imperative of εἰμί.", href: '/lexicon/G1510',
          },
          {
            form: "βραδὺς εἰς τὸ λαλῆσαι, βραδὺς εἰς ὀργήν",
            sound: "bra-DOOS ice to la-LAY-sahee bra-DOOS ice or-GHAYN",
            gloss: "slow to speak, slow to anger", note: "λαλῆσαι aorist infinitive; ὀργήν is a noun, not an infinitive.", href: '/lexicon/G1021',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What verb is ἔστω, and what mood?", answer: "Present imperative of εἰμί: let him be." },
      { prompt: "How many infinitives are in the verse?", answer: "Two: ἀκοῦσαι and λαλῆσαι. The third εἰς phrase has the noun ὀργήν." },
      { prompt: "What form is Ἴστε?", answer: "Perfect imperative, second plural, from οἶδα: know." },
    ],
  },
  {
    slug: "wb-james-implanted-word",
    title: "Workbench: the implanted word",
    aim: "Identify the aorist participle ἀποθέμενοι and the imperative δέξασθε in James 1:21.",
    practices: ["Parse ἀποθέμενοι", "Parse the participle δυνάμενον"],
    passage: { reference: "James 1:21", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "ἀποθέμενοι is second aorist middle participle, nominative plural: having put aside. It agrees with the implied subject and precedes the main verb. δέξασθε is aorist middle imperative, second plural: receive. The object is τὸν ἔμφυτον λόγον, and the participle δυνάμενον modifies it: the word that is able. σῶσαι is aorist infinitive, and the object of that infinitive is τὰς ψυχὰς ὑμῶν.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the participle of preparation, the imperative, and the participle that describes the word.",
        lines: [
          {
            form: "διὸ ἀποθέμενοι πᾶσαν ῥυπαρίαν καὶ περισσείαν κακίας",
            sound: "dee-O a-po-THE-me-noy PA-san hroo-pa-REE-an kahee pe-ris-SEE-an ka-KEE-as",
            gloss: "therefore, having put aside all filthiness and abundance of wickedness", note: "ἀποθέμενοι second aorist middle participle, nominative plural.", href: '/lexicon/G0659',
          },
          {
            form: "ἐν πραΰτητι δέξασθε τὸν ἔμφυτον λόγον",
            sound: "en pra-OO-tay-tee DE-xa-sthe ton EM-foo-ton LO-gon",
            gloss: "in humility receive the implanted word", note: "δέξασθε aorist middle imperative, second plural.", href: '/lexicon/G1209',
          },
          {
            form: "τὸν δυνάμενον σῶσαι τὰς ψυχὰς ὑμῶν",
            sound: "ton doo-NA-me-non SO-sahee tas psoo-KHAS hoo-MON",
            gloss: "which is able to save your souls", note: "δυνάμενον present participle; σῶσαι aorist infinitive.", href: '/lexicon/G1410',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is ἀποθέμενοι?", answer: "Second aorist middle participle, nominative plural: having put aside." },
      { prompt: "What mood is δέξασθε?", answer: "Aorist middle imperative: receive." },
      { prompt: "What does δυνάμενον modify?", answer: "τὸν λόγον, the word." },
    ],
  },
  {
    slug: "wb-james-hearer-in-a-mirror",
    title: "Workbench: the hearer in a mirror",
    aim: "Identify the predicate nominatives ἀκροατής and ποιητής in James 1:23.",
    practices: ["Find the two predicate nouns", "Parse κατανοοῦντι"],
    passage: { reference: "James 1:23", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The conditional is εἴ τις ἀκροατὴς λόγου ἐστὶν καὶ οὐ ποιητής. Both ἀκροατής and ποιητής are predicate nominatives after ἐστίν, and the second is negated. The apodosis is οὗτος ἔοικεν ἀνδρὶ κατανοοῦντι, with the dative ἀνδρί and the present participle κατανοοῦντι agreeing with it. The mirror phrase is ἐν ἐσόπτρῳ.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the two predicates and the dative comparison.",
        lines: [
          {
            form: "εἴ τις ἀκροατὴς λόγου ἐστὶν καὶ οὐ ποιητής",
            sound: "ee tis a-kro-a-TACE LO-goo e-STIN kahee oo poy-ay-TACE",
            gloss: "if anyone is a hearer of the word and not a doer", note: "ἀκροατής and ποιητής predicate nominatives.", href: '/lexicon/G0202',
          },
          {
            form: "οὗτος ἔοικεν ἀνδρὶ κατανοοῦντι τὸ πρόσωπον τῆς γενέσεως αὐτοῦ ἐν ἐσόπτρῳ",
            sound: "HOO-tos E-oy-ken an-DREE ka-ta-no-OON-tee to PRO-so-pon tays ghe-NE-se-oce ow-TOO en e-SOP-tro",
            gloss: "this one is like a man looking at his natural face in a mirror", note: "ἔοικεν perfect indicative; κατανοοῦντι present participle, dative.", href: '/lexicon/G2657',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What are the two predicate nouns?", answer: "ἀκροατής, a hearer, and ποιητής, a doer." },
      { prompt: "What case is ἀνδρί, and why?", answer: "Dative, the second term of the comparison with ἔοικεν." },
      { prompt: "What does κατανοοῦντι modify?", answer: "ἀνδρί, the man." },
    ],
  },
  {
    slug: "wb-james-perfect-law",
    title: "Workbench: the perfect law of freedom",
    aim: "Identify the two aorist participles παρακύψας and παραμείνας in James 1:25.",
    practices: ["Parse both participles", "Say what γενόμενος contrasts with"],
    passage: { reference: "James 1:25", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The verse has no main verb until ἔσται at the end. The subject is ὁ ... παρακύψας, the one who looked intently, with the aorist participle. παραμείνας is also aorist: having continued. γενόμενος is second aorist middle: having become, and it is negated with οὐκ ἀκροατὴς ἐπιλησμονῆς, not a forgetful hearer. The positive is ἀλλὰ ποιητὴς ἔργου. The predicate is μακάριος, and the verb is ἔσται, future. Mark the string of participles that all describe one person.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the participles that describe the subject and the future verb that completes the sentence.",
        lines: [
          {
            form: "ὁ δὲ παρακύψας εἰς νόμον τέλειον τὸν τῆς ἐλευθερίας καὶ παραμείνας",
            sound: "ho de pa-ra-KOO-psas ice NO-mon TE-lee-on ton tays e-lyoo-the-REE-as kahee pa-ra-MEE-nas",
            gloss: "but the one who looked intently into the perfect law of freedom and continued", note: "παρακύψας and παραμείνας aorist participles, nominative singular.", href: '/lexicon/G3879',
          },
          {
            form: "οὗτος οὐκ ἀκροατὴς ἐπιλησμονῆς γενόμενος ἀλλὰ ποιητὴς ἔργου",
            sound: "HOO-tos ook a-kro-a-TACE e-pee-lay-smo-NACE ghe-NO-me-nos al-LA poy-ay-TACE ER-goo",
            gloss: "this one, not having become a forgetful hearer but a doer of the work", note: "γενόμενος second aorist middle participle; ἀκροατής and ποιητής predicates.", href: '/lexicon/G1096',
          },
          {
            form: "οὗτος μακάριος ἐν τῇ ποιήσει αὐτοῦ ἔσται",
            sound: "HOO-tos ma-KA-ree-os en tay poy-AY-see ow-TOO E-stahee",
            gloss: "this one will be blessed in his doing", note: "μακάριος predicate adjective; ἔσται future middle of εἰμί.", href: '/lexicon/G3107',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What two aorist participles describe the subject?", answer: "παρακύψας, having looked intently, and παραμείνας, having continued." },
      { prompt: "What does γενόμενος contrast?", answer: "A forgetful hearer with a doer of the work." },
      { prompt: "What is the main verb, and what tense?", answer: "ἔσται, future middle of εἰμί: will be." },
    ],
  },
  {
    slug: "wb-james-bridled-tongue",
    title: "Workbench: a bridled tongue",
    aim: "Identify the two present participles χαλιναγωγῶν and ἀπατῶν in James 1:26.",
    practices: ["Parse both participles", "Say what μάταιος predicates"],
    passage: { reference: "James 1:26", href: read("James", 1) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The conditional is εἴ τις δοκεῖ θρησκὸς εἶναι, with the infinitive εἶναι after δοκεῖ. Two present participles then describe the person: χαλιναγωγῶν, bridling, and ἀπατῶν, deceiving. The first is negated by μή, and the second is introduced by ἀλλά. The apodosis is τούτου μάταιος ἡ θρησκεία, a verbless clause with μάταιος as predicate adjective.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the conditional, the two participles, and the verbless verdict.",
        lines: [
          {
            form: "Εἴ τις δοκεῖ θρησκὸς εἶναι ἐν ὑμῖν",
            sound: "ee tis do-KEE thray-SKOS EE-nahee en hoo-MIN",
            gloss: "if anyone among you thinks he is religious", note: "δοκεῖ present indicative; εἶναι present infinitive; θρησκός predicate.", href: '/lexicon/G1380',
          },
          {
            form: "μὴ χαλιναγωγῶν γλῶσσαν αὐτοῦ ἀλλ᾽ ἀπατῶν καρδίαν αὐτοῦ",
            sound: "may kha-lee-na-go-GON GLOS-san ow-TOO all a-pa-TON kar-DEE-an ow-TOO",
            gloss: "not bridling his tongue but deceiving his heart", note: "Two present active participles, nominative singular.", href: '/lexicon/G5468',
          },
          {
            form: "τούτου μάταιος ἡ θρησκεία",
            sound: "TOO-too MA-tahee-os hay thray-SKEE-a",
            gloss: "this one’s religion is worthless", note: "Verbless clause; μάταιος predicate adjective.", href: '/lexicon/G3152',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What are the two participles, and what do they modify?", answer: "χαλιναγωγῶν and ἀπατῶν, both describing the one who thinks he is religious." },
      { prompt: "What is the verb in the last clause?", answer: "There is none. μάταιος is a predicate adjective." },
      { prompt: "What case is θρησκός?", answer: "Nominative singular, predicate of εἶναι." },
    ],
  },
  {
    slug: "wb-james-gold-ring",
    title: "Workbench: the gold ring",
    aim: "Identify the two aorist subjunctives εἰσέλθῃ in James 2:2 and their subjects.",
    practices: ["Parse both εἰσέλθῃ forms", "Say what ἐάν governs"],
    passage: { reference: "James 2:2", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "ἐάν introduces the condition. The first εἰσέλθῃ is second aorist active subjunctive, third singular, with ἀνήρ as its subject. The second εἰσέλθῃ has the same form, with πτωχός as its subject. The two descriptions contrast the gold-ringed man in splendid clothing with the poor man in shabby clothing. The main clause is in the next verse, so this verse is all condition.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the two subjects and the two identical verb forms.",
        lines: [
          {
            form: "ἐὰν γὰρ εἰσέλθῃ εἰς τὴν συναγωγὴν ὑμῶν ἀνὴρ χρυσοδακτύλιος ἐν ἐσθῆτι λαμπρᾷ",
            sound: "e-AN gar ee-SEL-thay ice tayn soo-na-go-GHAYN hoo-MON a-NAYR khroo-so-da-KTOO-lee-os en e-STHAY-tee lam-PRA",
            gloss: "for if a man with a gold ring in splendid clothing comes into your assembly", note: "First εἰσέλθῃ, second aorist subjunctive; subject ἀνήρ.", href: '/lexicon/G1525',
          },
          {
            form: "εἰσέλθῃ δὲ καὶ πτωχὸς ἐν ῥυπαρᾷ ἐσθῆτι",
            sound: "ee-SEL-thay de kahee pto-KHOS en hroo-pa-RA e-STHAY-tee",
            gloss: "and a poor man in shabby clothing also comes in", note: "Second εἰσέλθῃ, same form; subject πτωχός.", href: '/lexicon/G4434',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is εἰσέλθῃ?", answer: "Second aorist active subjunctive, third singular." },
      { prompt: "What are the two subjects?", answer: "ἀνήρ, the man with the gold ring, and πτωχός, the poor man." },
      { prompt: "Where is the main clause?", answer: "In the next verse. James 2:2 is entirely the condition." },
    ],
  },
  {
    slug: "wb-james-partiality-sin",
    title: "Workbench: partiality and sin",
    aim: "Identify the two present verbs προσωπολημπτεῖτε and ἐργάζεσθε in James 2:9.",
    practices: ["Parse both verbs", "Say what ἐλεγχόμενοι modifies"],
    passage: { reference: "James 2:9", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The conditional εἰ δὲ προσωπολημπτεῖτε uses the present indicative: if you show partiality. The apodosis is ἁμαρτίαν ἐργάζεσθε, present middle: you are committing sin. ἁμαρτίαν is the object. The participle ἐλεγχόμενοι is present passive, nominative plural, and it agrees with the subject: being convicted. ὑπὸ τοῦ νόμου names the agent, and ὡς παραβάται the capacity.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the two present verbs and the participle of conviction.",
        lines: [
          {
            form: "εἰ δὲ προσωπολημπτεῖτε, ἁμαρτίαν ἐργάζεσθε",
            sound: "ee de pro-so-po-laym-PTEE-te ha-mar-TEE-an er-GA-dze-sthe",
            gloss: "but if you show partiality, you are committing sin", note: "προσωπολημπτεῖτε and ἐργάζεσθε present indicatives.", href: '/lexicon/G4380',
          },
          {
            form: "ἐλεγχόμενοι ὑπὸ τοῦ νόμου ὡς παραβάται",
            sound: "e-leng-KHO-me-noy hoo-PO too NO-moo hos pa-ra-BA-tahee",
            gloss: "being convicted by the law as transgressors", note: "ἐλεγχόμενοι present passive participle, nominative plural.", href: '/lexicon/G1651',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense are the two main verbs?", answer: "Present: you show partiality, you are committing sin." },
      { prompt: "What does ἐλεγχόμενοι modify?", answer: "The subjects, you: being convicted." },
      { prompt: "What does ὡς παραβάται express?", answer: "The capacity in which the law convicts them: as transgressors." },
    ],
  },
  {
    slug: "wb-james-mercy-triumphs",
    title: "Workbench: mercy triumphs",
    aim: "Identify the verbless first clause and the subject of κατακαυχᾶται in James 2:13.",
    practices: ["Find the missing verb", "Say what ἔλεος is"],
    passage: { reference: "James 2:13", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The first clause is ἡ γὰρ κρίσις ἀνέλεος τῷ μὴ ποιήσαντι ἔλεος. It has no verb; ἀνέλεος is a predicate adjective, and the dative phrase names the person judged. The second clause has a verb, κατακαυχᾶται, present middle: it triumphs over. The subject is ἔλεος, mercy, and the genitive κρίσεως is its object. Mercy is personified as the one who boasts against judgment.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the verbless clause and the verb of the second clause.",
        lines: [
          {
            form: "ἡ γὰρ κρίσις ἀνέλεος τῷ μὴ ποιήσαντι ἔλεος",
            sound: "hay gar KREE-sis a-NE-le-os to may poy-AY-san-tee E-le-os",
            gloss: "for judgment is without mercy to the one who has not shown mercy", note: "Verbless; ἀνέλεος predicate adjective; ποιήσαντι aorist participle, dative.", href: '/lexicon/G0448',
          },
          {
            form: "καὶ κατακαυχᾶται ἔλεος κρίσεως",
            sound: "kahee ka-ta-kow-KHA-tahee E-le-os KREE-se-oce",
            gloss: "and mercy triumphs over judgment", note: "κατακαυχᾶται present middle indicative, third singular.", href: '/lexicon/G2620',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What verb is missing from the first clause?", answer: "The copula. ἀνέλεος is a predicate adjective: judgment is without mercy." },
      { prompt: "What is the subject of κατακαυχᾶται?", answer: "ἔλεος, mercy." },
      { prompt: "What case is κρίσεως?", answer: "Genitive singular, the object of the boasting." },
    ],
  },
  {
    slug: "wb-james-brother-without-clothes",
    title: "Workbench: a brother without clothes",
    aim: "Identify the two subjunctives ὑπάρχωσιν and ὦσιν in James 2:15.",
    practices: ["Parse both subjunctives", "Say what ἐάν governs"],
    passage: { reference: "James 2:15", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The condition is ἐὰν δὲ ἀδελφὸς ἢ ἀδελφὴ γυμνοὶ ὑπάρχωσιν. ὑπάρχωσιν is present active subjunctive, third plural: shall be. γυμνοί is predicate adjective. The second verb ὦσιν is also present subjunctive, third plural, of εἰμί: may be. λειπόμενοι is a present middle/passive participle: lacking. The condition describes a real case, and the main clause comes in the next verse.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the compound subject, the two subjunctives, and the participle.",
        lines: [
          {
            form: "ἐὰν δὲ ἀδελφὸς ἢ ἀδελφὴ γυμνοὶ ὑπάρχωσιν",
            sound: "e-AN de a-del-FOS ay a-del-FAY goo-MNOY hoo-PAR-kho-sin",
            gloss: "if a brother or sister is without clothes", note: "ὑπάρχωσιν present active subjunctive, third plural.", href: '/lexicon/G5225',
          },
          {
            form: "καὶ λειπόμενοι ὦσιν τῆς ἐφημέρου τροφῆς",
            sound: "kahee lee-PO-me-noy O-sin tays e-fay-ME-roo tro-FACE",
            gloss: "and lacking daily food", note: "ὦσιν present subjunctive of εἰμί; λειπόμενοι present participle.", href: '/lexicon/G3007',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood are ὑπάρχωσιν and ὦσιν?", answer: "Present subjunctive, third plural, after ἐάν." },
      { prompt: "What does λειπόμενοι modify?", answer: "The brother or sister: lacking daily food." },
      { prompt: "What case is τροφῆς?", answer: "Genitive singular after λειπόμενοι." },
    ],
  },
  {
    slug: "wb-james-show-me-your-faith",
    title: "Workbench: show me your faith",
    aim: "Identify the two imperatives δεῖξον and the future δείξω in James 2:18.",
    practices: ["Parse the imperative and the future", "Say who speaks each line"],
    passage: { reference: "James 2:18", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The verse stages a dialogue. ἐρεῖ τις introduces the first speaker. σὺ πίστιν ἔχεις, κἀγὼ ἔργα ἔχω: you have faith, and I have works. Then δεῖξόν μοι τὴν πίστιν σου χωρὶς τῶν ἔργων: show me your faith without works, an aorist imperative. The reply is κἀγώ σοι δείξω ἐκ τῶν ἔργων μου τὴν πίστιν: and I will show you my faith by my works. The first verb is aorist imperative, the second future.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the two speakers, the imperative, and the future.",
        lines: [
          {
            form: "Ἀλλ᾽ ἐρεῖ τις· σὺ πίστιν ἔχεις, κἀγὼ ἔργα ἔχω",
            sound: "all e-REE tis SOO PEE-stin E-khice ka-GO ER-ga E-kho",
            gloss: "but someone will say: you have faith, and I have works", note: "ἐρεῖ future indicative; ἔχεις and ἔχω present indicatives.", href: '/lexicon/G4483',
          },
          {
            form: "δεῖξόν μοι τὴν πίστιν σου χωρὶς τῶν ἔργων σου",
            sound: "dee-XON moy tayn PEE-stin soo kho-RIS ton ER-gon soo",
            gloss: "show me your faith without your works", note: "δεῖξον aorist active imperative, second singular.", href: '/lexicon/G1166',
          },
          {
            form: "κἀγώ σοι δείξω ἐκ τῶν ἔργων μου τὴν πίστιν",
            sound: "ka-GO soy DEE-xo ek ton ER-gon moo tayn PEE-stin",
            gloss: "and I will show you my faith by my works", note: "δείξω future active indicative, first singular.", href: '/lexicon/G1166',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is δεῖξόν?", answer: "Aorist active imperative, second singular: show." },
      { prompt: "What tense is δείξω?", answer: "Future active indicative, first singular: I will show." },
      { prompt: "What does ἐκ τῶν ἔργων express?", answer: "Source or means: by my works." },
    ],
  },
  {
    slug: "wb-james-abraham-justified",
    title: "Workbench: Abraham was justified",
    aim: "Identify the aorist passive ἐδικαιώθη and the participle ἀνενέγκας in James 2:21.",
    practices: ["Parse ἐδικαιώθη", "Say what the question expects"],
    passage: { reference: "James 2:21", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "The verse is a question: Ἀβραὰμ ὁ πατὴρ ἡμῶν οὐκ ἐξ ἔργων ἐδικαιώθη; οὐκ is placed to expect the answer yes. ἐδικαιώθη is aorist passive, third singular: was justified. ἐξ ἔργων is the ground named. ἀνενέγκας is aorist active participle, nominative singular: having offered. The object is Ἰσαὰκ τὸν υἱὸν αὐτοῦ, and the place is ἐπὶ τὸ θυσιαστήριον.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the negative question, the passive verb, and the participle of the offering.",
        lines: [
          {
            form: "Ἀβραὰμ ὁ πατὴρ ἡμῶν οὐκ ἐξ ἔργων ἐδικαιώθη",
            sound: "a-bra-AM ho pa-TAYR hay-MON ook ex ER-gon e-dee-kahee-O-thay",
            gloss: "was not Abraham our father justified by works", note: "ἐδικαιώθη aorist passive indicative, third singular.", href: '/lexicon/G1344',
          },
          {
            form: "ἀνενέγκας Ἰσαὰκ τὸν υἱὸν αὐτοῦ ἐπὶ τὸ θυσιαστήριον",
            sound: "a-ne-NENG-kas ee-sa-AK ton hwee-ON ow-TOO e-PEE to thoo-see-a-STAY-ree-on",
            gloss: "having offered Isaac his son on the altar", note: "ἀνενέγκας aorist active participle, nominative singular.", href: '/lexicon/G0399',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is ἐδικαιώθη?", answer: "Aorist passive indicative: was justified." },
      { prompt: "What does the οὐκ question expect?", answer: "The answer yes: Abraham was justified by works." },
      { prompt: "What does ἀνενέγκας modify?", answer: "Abraham: having offered Isaac." },
    ],
  },
  {
    slug: "wb-james-justified-not-faith-alone",
    title: "Workbench: not by faith alone",
    aim: "Identify the present passive δικαιοῦται and the two ἐκ phrases in James 2:24.",
    practices: ["Parse δικαιοῦται", "Say what μόνον modifies"],
    passage: { reference: "James 2:24", href: read("James", 2) },
    status: 'ready',
    stageId: "workbench",
    notes: [
      {
        title: "The naked clause",
        body: "ὁρᾶτε is present active indicative, second plural, here meaning you see. τοίνυν draws the conclusion. The ὅτι clause has δικαιοῦται, present passive, third singular: is justified. ἄνθρωπος is the subject. Two ἐκ phrases follow: ἐξ ἔργων and οὐκ ἐκ πίστεως μόνον. μόνον is an adjective agreeing with πίστεως, and it limits the second phrase, not the first.",
      },
    ],
    steps: [
      {
        title: "The whole verse",
        body: "Mark the verb of seeing, the passive verb, and the limiting adjective.",
        lines: [
          {
            form: "ὁρᾶτε τοίνυν ὅτι ἐξ ἔργων δικαιοῦται ἄνθρωπος",
            sound: "ho-RA-te TOY-noon HO-tee ex ER-gon dee-kahee-OO-tahee AN-thro-pos",
            gloss: "you see then that a man is justified by works", note: "ὁρᾶτε present indicative; δικαιοῦται present passive indicative.", href: '/lexicon/G1344',
          },
          {
            form: "καὶ οὐκ ἐκ πίστεως μόνον",
            sound: "kahee ook ek PEE-ste-oce MO-non",
            gloss: "and not by faith alone", note: "μόνον agrees with πίστεως and limits the phrase.", href: '/lexicon/G3441',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense and voice is δικαιοῦται?", answer: "Present passive: is justified." },
      { prompt: "What does μόνον modify?", answer: "πίστεως: faith alone." },
      { prompt: "What are the two ἐκ phrases?", answer: "ἐξ ἔργων, by works, and οὐκ ἐκ πίστεως μόνον, not by faith alone." },
    ],
  },
]
