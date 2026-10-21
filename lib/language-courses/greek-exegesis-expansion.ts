import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

// Expansion round: Galatians, verses not yet covered.
export const greekExegesisExpansionLessons: CourseLesson[] = [
  {
    slug: "ex-gal-not-from-man",
    title: "Not according to man",
    aim: "See what οὐκ ἔστιν κατὰ ἄνθρωπον denies, and why the present verb matters.",
    practices: ["κατά with the accusative", "The clause is a statement about the gospel"],
    passage: { reference: "Galatians 1:11", href: read("Galatians", 1) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "What the negation denies",
        body: "Paul says γνωρίζω ὑμῖν, I make known to you. The content is τὸ εὐαγγέλιον ... ὅτι οὐκ ἔστιν κατὰ ἄνθρωπον. The verb is present indicative, so the claim is about what the gospel is, not about how Paul received it. κατὰ with the accusative means according to. The phrase does not say the gospel has no human words; it denies that its standard is man.",
      },
    ],
    steps: [
      {
        title: "The gospel preached",
        body: "The participle εὐαγγελισθέν is aorist passive and modifies τὸ εὐαγγέλιον. ὑπ᾽ ἐμοῦ names the preacher.",
        lines: [
          {
            form: "τὸ εὐαγγέλιον τὸ εὐαγγελισθὲν ὑπ᾽ ἐμοῦ",
            sound: "to yoo-ang-GHE-lee-on to yoo-ang-ghe-lee-STHEN hoop e-MOO",
            gloss: "the gospel that was preached by me", note: "Aorist passive participle, nominative singular neuter.", href: '/lexicon/G2097',
          },
        ],
      },
      {
        title: "The denial",
        body: "οὐκ negates the predicate. κατά takes the accusative.",
        lines: [
          {
            form: "ὅτι οὐκ ἔστιν κατὰ ἄνθρωπον",
            sound: "HO-tee ook E-stin ka-TA AN-thro-pon",
            gloss: "that it is not according to man", note: "ἔστιν present indicative; κατά with the accusative ἄνθρωπον.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does κατὰ ἄνθρωπον mean?", answer: "According to man, that is, measured by a human standard." },
      { prompt: "Why does the present ἔστιν matter?", answer: "It states what the gospel is, not merely how Paul received it." },
      { prompt: "What case follows κατά here?", answer: "The accusative: κατὰ ἄνθρωπον." },
    ],
  },
  {
    slug: "ex-gal-they-glorified-god",
    title: "They glorified God in me",
    aim: "See the imperfect ἐδόξαζον and the phrase ἐν ἐμοί.",
    practices: ["The imperfect marks repeated action", "ἐν ἐμοί is not the object"],
    passage: { reference: "Galatians 1:24", href: read("Galatians", 1) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Where the glory goes",
        body: "The verse is short: καὶ ἐδόξαζον ἐν ἐμοὶ τὸν θεόν. The verb is imperfect active, third plural: they were glorifying, or they kept glorifying. The object is τὸν θεόν, in the accusative. ἐν ἐμοί is not the object; it names the sphere in which the glory was given, Paul himself as the evidence of God’s work.",
      },
    ],
    steps: [
      {
        title: "The imperfect",
        body: "The tense presents the action as continuing or repeated in past time.",
        lines: [
          {
            form: "καὶ ἐδόξαζον",
            sound: "kahee e-DO-xa-dzon",
            gloss: "and they were glorifying", note: "Imperfect active indicative, third plural.", href: '/lexicon/G1392',
          },
        ],
      },
      {
        title: "The object and the sphere",
        body: "The accusative is the object. The ἐν phrase is the sphere.",
        lines: [
          {
            form: "ἐν ἐμοὶ τὸν θεόν",
            sound: "en e-MOY ton the-ON",
            gloss: "God in me", note: "τὸν θεόν accusative object; ἐν ἐμοί dative sphere.", href: '/lexicon/G2316',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the imperfect ἐδόξαζον suggest?", answer: "Continuing or repeated glorifying in past time." },
      { prompt: "What is the object of ἐδόξαζον?", answer: "τὸν θεόν, God, accusative." },
      { prompt: "What does ἐν ἐμοί add?", answer: "The sphere: they glorified God in Paul, as the evidence of God’s work." },
    ],
  },
  {
    slug: "ex-gal-right-hands",
    title: "The right hands of fellowship",
    aim: "See the aorist participle γνόντες and the ellipsis in the ἵνα clause.",
    practices: ["γνόντες is aorist, not present", "The second half of the ἵνα clause has no verb"],
    passage: { reference: "Galatians 2:9", href: read("Galatians", 2) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "What the pillars recognized",
        body: "γνόντες is aorist: having come to know the grace given to Paul. The main verb is ἔδωκαν, they gave, with δεξιὰς κοινωνίας as the object. The ἵνα clause has two halves: ἡμεῖς μὲν εἰς τὰ ἔθνη, αὐτοὶ δὲ εἰς τὴν περιτομήν. Neither half has a verb; the verb is supplied from the sense, we should go. The ellipsis is part of the agreement.",
      },
    ],
    steps: [
      {
        title: "What they knew",
        body: "The participle is aorist and agrees with the three names. The grace is the object of knowledge.",
        lines: [
          {
            form: "γνόντες τὴν χάριν τὴν δοθεῖσάν μοι",
            sound: "GNON-tes tayn KHA-rin tayn do-thee-SAN moy",
            gloss: "having known the grace given to me", note: "γνόντες second aorist participle; δοθεῖσαν aorist passive participle.", href: '/lexicon/G1097',
          },
        ],
      },
      {
        title: "What they gave",
        body: "The main verb is aorist. The object is right hands, a gesture of agreement.",
        lines: [
          {
            form: "δεξιὰς ἔδωκαν ἐμοὶ καὶ Βαρναβᾷ κοινωνίας",
            sound: "de-xee-AS E-do-kan e-MOY kahee bar-na-BA koy-no-NEE-as",
            gloss: "they gave the right hand of fellowship to me and Barnabas", note: "ἔδωκαν aorist active indicative, third plural.", href: '/lexicon/G1325',
          },
        ],
      },
      {
        title: "The division of labour",
        body: "The two μέν/δέ halves are verbless.",
        lines: [
          {
            form: "ἵνα ἡμεῖς μὲν εἰς τὰ ἔθνη, αὐτοὶ δὲ εἰς τὴν περιτομήν",
            sound: "HEE-na hay-MICE MEN ice ta ETH-nay ow-TOY de ice tayn pe-ree-to-MAYN",
            gloss: "that we should go to the Gentiles, and they to the circumcision", note: "No verb in either half; the movement is supplied.", href: '/lexicon/G4061',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is γνόντες?", answer: "Aorist: having come to know." },
      { prompt: "What did they give, and to whom?", answer: "δεξιὰς κοινωνίας, right hands of fellowship, to Paul and Barnabas." },
      { prompt: "What is missing from the ἵνα clause?", answer: "The verb. Both halves are verbless, and the movement is supplied: we should go." },
    ],
  },
  {
    slug: "ex-gal-before-they-came",
    title: "Before certain men came",
    aim: "See the genitive articular infinitive πρό τοῦ ἐλθεῖν and the three imperfects.",
    practices: ["πρό with the genitive infinitive", "The imperfects describe repeated conduct"],
    passage: { reference: "Galatians 2:12", href: read("Galatians", 2) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Time and habit",
        body: "πρὸ τοῦ ἐλθεῖν is a genitive articular infinitive: before the coming of certain men. The infinitive is aorist, but the phrase as a whole marks time. The three main verbs are imperfect: συνήσθιεν, he was eating; ὑπέστελλεν, he was drawing back; ἀφώριζεν, he was separating himself. The imperfects present a pattern, not a single moment. φοβούμενος gives the motive.",
      },
    ],
    steps: [
      {
        title: "Before the coming",
        body: "The article with the infinitive makes the phrase genitive after πρό.",
        lines: [
          {
            form: "πρὸ τοῦ γὰρ ἐλθεῖν τινας ἀπὸ Ἰακώβου",
            sound: "PRO too gar el-THIN tee-NAS a-PO ee-a-KO-boo",
            gloss: "before certain men came from James", note: "Aorist infinitive ἐλθεῖν with the genitive article after πρό.", href: '/lexicon/G2064',
          },
        ],
      },
      {
        title: "The withdrawal",
        body: "The imperfects are the main verbs. The participle gives the reason.",
        lines: [
          {
            form: "μετὰ τῶν ἐθνῶν συνήσθιεν",
            sound: "me-TA ton eth-NON soo-NAY-sthee-en",
            gloss: "he was eating with the Gentiles", note: "Imperfect active indicative, third singular.", href: '/lexicon/G4906',
          },
          {
            form: "ὑπέστελλεν καὶ ἀφώριζεν ἑαυτὸν φοβούμενος τοὺς ἐκ περιτομῆς",
            sound: "hoo-PE-stel-len kahee a-FO-ree-dzen he-ow-TON fo-BOO-me-nos tooce ek pe-ree-to-MACE",
            gloss: "he drew back and separated himself, fearing those of the circumcision", note: "Two imperfects; φοβούμενος present middle participle.", href: '/lexicon/G5288',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What construction is πρὸ τοῦ ἐλθεῖν?", answer: "A genitive articular infinitive after πρό: before the coming." },
      { prompt: "What do the imperfects contribute?", answer: "They present repeated or continuing conduct, not one act." },
      { prompt: "What does φοβούμενος give?", answer: "The motive: he was afraid of those of the circumcision." },
    ],
  },
  {
    slug: "ex-gal-not-walking-uprightly",
    title: "Not walking uprightly",
    aim: "See the present ὀρθοποδοῦσιν and the concessive participle ὑπάρχων.",
    practices: ["The verb is present, not past", "The participle concedes a fact"],
    passage: { reference: "Galatians 2:14", href: read("Galatians", 2) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The charge and its ground",
        body: "The charge is ὅτι οὐκ ὀρθοποδοῦσιν πρὸς τὴν ἀλήθειαν τοῦ εὐαγγελίου. The verb is present active, third plural: they are not walking straight. The direct speech then begins with εἰ ... ὑπάρχων, a concessive participle: although you are a Jew, you live like a Gentile. ζῇς is present. The question πῶς ἀναγκάζεις ends the verse: how do you compel?",
      },
    ],
    steps: [
      {
        title: "The charge",
        body: "The present verb describes their current conduct. πρός takes the accusative.",
        lines: [
          {
            form: "οὐκ ὀρθοποδοῦσιν πρὸς τὴν ἀλήθειαν τοῦ εὐαγγελίου",
            sound: "ook or-tho-po-DOO-sin pros tayn a-LAY-thee-an too yoo-ang-ghe-LEE-oo",
            gloss: "they are not walking uprightly toward the truth of the gospel", note: "Present active indicative, third plural.", href: '/lexicon/G3716',
          },
        ],
      },
      {
        title: "The concession",
        body: "ὑπάρχων concedes the premise. The two adverbs are the contrast.",
        lines: [
          {
            form: "εἰ σὺ Ἰουδαῖος ὑπάρχων ἐθνικῶς καὶ οὐχὶ Ἰουδαϊκῶς ζῇς",
            sound: "ee SOO ee-oo-DAHEE-os hoo-PAR-khon eth-nee-KOCE kahee oo-KHEE ee-oo-da-ee-KOCE DZAYS",
            gloss: "if you, being a Jew, live like a Gentile and not like a Jew", note: "ὑπάρχων present participle; ζῇς present indicative.", href: '/lexicon/G2198',
          },
          {
            form: "πῶς τὰ ἔθνη ἀναγκάζεις ἰουδαΐζειν",
            sound: "POS ta ETH-nay a-nang-KA-dzice ee-oo-da-EE-dzin",
            gloss: "how do you compel the Gentiles to Judaize", note: "ἀναγκάζεις present indicative, second singular.", href: '/lexicon/G0315',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is ὀρθοποδοῦσιν?", answer: "Present active indicative: they are not walking uprightly now." },
      { prompt: "What does ὑπάρχων do in the sentence?", answer: "It concedes the premise: although you are a Jew." },
      { prompt: "What is the force of πῶς ἀναγκάζεις?", answer: "A present question: how are you compelling the Gentiles?" },
    ],
  },
  {
    slug: "ex-gal-found-sinners",
    title: "Found sinners",
    aim: "See the aorist passives δικαιωθῆναι and εὑρέθημεν, and the optative μὴ γένοιτο.",
    practices: ["Two aorist passives", "γένοιτο is optative"],
    passage: { reference: "Galatians 2:17", href: read("Galatians", 2) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The objection and the denial",
        body: "ζητοῦντες is a present participle: seeking to be justified. δικαιωθῆναι is an aorist passive infinitive. εὑρέθημεν is aorist passive: we were found. The question ἆρα Χριστὸς ἁμαρτίας διάκονος; expects a negative answer. μὴ γένοιτο is the strongest denial: may it never be. γένοιτο is aorist optative of γίνομαι, and it is the only optative in the verse.",
      },
    ],
    steps: [
      {
        title: "Seeking and being found",
        body: "The participle gives the purpose. The two passives are aorist.",
        lines: [
          {
            form: "ζητοῦντες δικαιωθῆναι ἐν Χριστῷ",
            sound: "dzay-TOON-tes dee-kahee-o-THAY-nahee en khree-STO",
            gloss: "seeking to be justified in Christ", note: "ζητοῦντες present participle; δικαιωθῆναι aorist passive infinitive.", href: '/lexicon/G1344',
          },
          {
            form: "εὑρέθημεν καὶ αὐτοὶ ἁμαρτωλοί",
            sound: "hyoo-RE-thay-men kahee ow-TOY ha-mar-to-LOY",
            gloss: "we ourselves were found to be sinners", note: "Aorist passive indicative, first plural.", href: '/lexicon/G2147',
          },
        ],
      },
      {
        title: "The denial",
        body: "γένοιτο is optative, and μή rejects the thought.",
        lines: [
          {
            form: "ἆρα Χριστὸς ἁμαρτίας διάκονος; μὴ γένοιτο",
            sound: "A-ra khree-STOS ha-mar-TEE-as dee-A-ko-nos may GHE-noy-to",
            gloss: "is Christ a minister of sin? May it never be", note: "γένοιτο second aorist optative of γίνομαι.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is δικαιωθῆναι?", answer: "Aorist passive infinitive: to be justified." },
      { prompt: "What mood is γένοιτο?", answer: "Aorist optative, used in the fixed denial μὴ γένοιτο." },
      { prompt: "What answer does ἆρα expect?", answer: "A negative one: Christ is not a minister of sin." },
    ],
  },
  {
    slug: "ex-gal-sons-of-abraham",
    title: "The sons of Abraham",
    aim: "See the present imperative γινώσκετε and the predicate υἱοί εἰσιν.",
    practices: ["γινώσκετε is imperative", "οἱ ἐκ πίστεως is the subject"],
    passage: { reference: "Galatians 3:7", href: read("Galatians", 3) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Who counts as a son",
        body: "γινώσκετε is present active imperative, second plural: know, or recognize. It is not indicative. The subject is οἱ ἐκ πίστεως, those of faith, and υἱοὶ Ἀβραάμ is the predicate with εἰσιν. The phrase ἐκ πίστεως marks source or defining characteristic, not descent. The verse defines the family by faith.",
      },
    ],
    steps: [
      {
        title: "The command to recognize",
        body: "The imperative is present, and ἄρα draws the inference.",
        lines: [
          {
            form: "γινώσκετε ἄρα ὅτι",
            sound: "ghee-NO-ske-te A-ra HO-tee",
            gloss: "know then that", note: "Present active imperative, second plural.", href: '/lexicon/G1097',
          },
        ],
      },
      {
        title: "The predicate",
        body: "The subject is the ἐκ phrase. υἱοί is predicate nominative.",
        lines: [
          {
            form: "οἱ ἐκ πίστεως οὗτοι υἱοί εἰσιν Ἀβραάμ",
            sound: "hoy ek PEE-ste-oce HOO-toy hwee-OY ee-SEEN a-bra-AM",
            gloss: "those of faith, these are sons of Abraham", note: "υἱοί predicate nominative; εἰσιν present indicative.", href: '/lexicon/G5207',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is γινώσκετε?", answer: "Present active imperative: know, recognize." },
      { prompt: "What is the subject of εἰσιν?", answer: "οἱ ἐκ πίστεως, those of faith." },
      { prompt: "What does ἐκ πίστεως mark?", answer: "Source or defining characteristic: those whose identity is faith." },
    ],
  },
  {
    slug: "ex-gal-under-a-curse",
    title: "Under a curse",
    aim: "See the two εἰσίν in Galatians 3:10 and the perfect γέγραπται.",
    practices: ["Two clauses, two εἰσίν", "The citation is perfect passive"],
    passage: { reference: "Galatians 3:10", href: read("Galatians", 3) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The doubled verdict",
        body: "The sentence has two εἰσίν. The first says ὅσοι ἐξ ἔργων νόμου εἰσίν, as many as are of the works of the law. The second says ὑπὸ κατάραν εἰσίν, they are under a curse. The repetition is not redundancy: the first identifies the group, the second states its position. γέγραπται is perfect passive: it stands written. ἐμμένει is present, and ποιῆσαι is aorist infinitive.",
      },
    ],
    steps: [
      {
        title: "The group and its position",
        body: "The first εἰσίν identifies; the second predicates the curse.",
        lines: [
          {
            form: "ὅσοι γὰρ ἐξ ἔργων νόμου εἰσίν",
            sound: "HO-soy gar ex ER-gon NO-moo ee-SIN",
            gloss: "as many as are of the works of the law", note: "First εἰσίν, present indicative, third plural.", href: '/lexicon/G2041',
          },
          {
            form: "ὑπὸ κατάραν εἰσίν",
            sound: "hoo-PO ka-TA-ran ee-SIN",
            gloss: "they are under a curse", note: "Second εἰσίν; ὑπό with the accusative.", href: '/lexicon/G2671',
          },
        ],
      },
      {
        title: "The citation",
        body: "The perfect γέγραπται introduces scripture. The participle and infinitive state the demand.",
        lines: [
          {
            form: "γέγραπται γὰρ ὅτι ἐπικατάρατος πᾶς ὃς οὐκ ἐμμένει",
            sound: "GHE-gra-ptahee gar HO-tee e-pee-ka-TA-ra-tos PAS HOS ook em-ME-nee",
            gloss: "for it is written, cursed is everyone who does not continue", note: "γέγραπται perfect passive indicative; ἐμμένει present indicative.", href: '/lexicon/G1125',
          },
          {
            form: "ἐν πᾶσιν τοῖς γεγραμμένοις ἐν τῷ βιβλίῳ τοῦ νόμου τοῦ ποιῆσαι αὐτά",
            sound: "en PA-sin toice ghe-gram-ME-noice en to bee-BLEE-o too NO-moo too poy-AY-sahee ow-TA",
            gloss: "in all things written in the book of the law, to do them", note: "γεγραμμένοις perfect passive participle; ποιῆσαι aorist infinitive.", href: '/lexicon/G1125',
          },
        ],
      },
    ],
    checks: [
      { prompt: "Why are there two εἰσίν?", answer: "The first identifies the group; the second states that they are under a curse." },
      { prompt: "What tense is γέγραπται?", answer: "Perfect passive: it stands written." },
      { prompt: "What case follows ὑπό here?", answer: "The accusative: ὑπὸ κατάραν." },
    ],
  },
  {
    slug: "ex-gal-why-the-law",
    title: "Why then the law",
    aim: "See the verbless question and the purpose clause ἄχρις οὗ ἂν ἔλθῃ.",
    practices: ["The question has no verb", "προσετέθη is aorist passive"],
    passage: { reference: "Galatians 3:19", href: read("Galatians", 3) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "A question and a limit",
        body: "Τί οὖν ὁ νόμος; is verbless: why then the law? The answer begins with τῶν παραβάσεων χάριν, for the sake of transgressions, and the verb προσετέθη, it was added. χάριν takes the genitive and stands after its noun. The limit is ἄχρις οὗ ἂν ἔλθῃ τὸ σπέρμα, until the seed should come. ἔλθῃ is aorist subjunctive after ἄχρις οὗ ἄν. ἐπήγγελται is perfect passive.",
      },
    ],
    steps: [
      {
        title: "The question",
        body: "There is no verb. The noun and the interrogative carry the question.",
        lines: [
          {
            form: "Τί οὖν ὁ νόμος",
            sound: "TEE OON ho NO-mos",
            gloss: "why then the law", note: "Verbless question; ὁ νόμος nominative.", href: '/lexicon/G3551',
          },
        ],
      },
      {
        title: "The addition and its limit",
        body: "The verb is aorist passive. The subjunctive marks the limit.",
        lines: [
          {
            form: "τῶν παραβάσεων χάριν προσετέθη",
            sound: "ton pa-ra-BA-se-on KHA-rin pro-se-TE-thay",
            gloss: "it was added for the sake of transgressions", note: "προσετέθη aorist passive indicative, third singular.", href: '/lexicon/G4369',
          },
          {
            form: "ἄχρις οὗ ἔλθῃ τὸ σπέρμα ᾧ ἐπήγγελται",
            sound: "A-khris hoo EL-thay to SPER-ma HO e-PAYNG-ghel-tahee",
            gloss: "until the seed should come to whom the promise has been made", note: "ἔλθῃ aorist subjunctive; ἐπήγγελται perfect passive.", href: '/lexicon/G2064',
          },
          {
            form: "διαταγεὶς δι᾽ ἀγγέλων ἐν χειρὶ μεσίτου",
            sound: "dee-a-ta-GHICE dee ang-GHE-lon en khee-REE me-SEE-too",
            gloss: "ordained through angels by the hand of a mediator", note: "διαταγείς aorist passive participle.", href: '/lexicon/G1299',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is unusual about the first question?", answer: "It has no verb: why then the law?" },
      { prompt: "What case does χάριν take?", answer: "The genitive: τῶν παραβάσεων χάριν, for the sake of transgressions." },
      { prompt: "Why is ἔλθῃ subjunctive?", answer: "It follows ἄχρις οὗ ἄν, until the seed should come." },
    ],
  },
  {
    slug: "ex-gal-you-are-sons",
    title: "You are all sons",
    aim: "See the predicate υἱοὶ θεοῦ and the two prepositional phrases that qualify it.",
    practices: ["ἐστε is the verb", "διά and ἐν mark different relations"],
    passage: { reference: "Galatians 3:26", href: read("Galatians", 3) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The ground of the sonship",
        body: "The verse is πάντες γὰρ υἱοὶ θεοῦ ἐστε. υἱοί is predicate nominative, and θεοῦ is genitive. The verb ἐστε is present indicative, second plural. Two phrases follow: διὰ τῆς πίστεως, through faith, and ἐν Χριστῷ Ἰησοῦ, in Christ Jesus. διά with the genitive marks means; ἐν with the dative marks sphere. Both qualify the sonship.",
      },
    ],
    steps: [
      {
        title: "The predicate",
        body: "The verb is present, and πάντες is nominative.",
        lines: [
          {
            form: "πάντες γὰρ υἱοὶ θεοῦ ἐστε",
            sound: "PAN-tes gar hwee-OY the-OO e-STEH",
            gloss: "for you are all sons of God", note: "ἐστε present indicative, second plural; υἱοί predicate nominative.", href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: "The two phrases",
        body: "διά takes the genitive, ἐν takes the dative.",
        lines: [
          {
            form: "διὰ τῆς πίστεως",
            sound: "dee-A tays PEE-ste-oce",
            gloss: "through faith", note: "διά with the genitive: means.", href: '/lexicon/G4102',
          },
          {
            form: "ἐν Χριστῷ Ἰησοῦ",
            sound: "en khree-STO ee-ay-SOO",
            gloss: "in Christ Jesus", note: "ἐν with the dative: sphere.", href: '/lexicon/G5547',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is the predicate nominative?", answer: "υἱοί, sons, with θεοῦ as genitive." },
      { prompt: "What does διά with the genitive mark?", answer: "Means: through faith." },
      { prompt: "What does ἐν with the dative mark?", answer: "Sphere: in Christ Jesus." },
    ],
  },
  {
    slug: "ex-gal-put-on-christ",
    title: "You put on Christ",
    aim: "See the two aorist verbs ἐβαπτίσθητε and ἐνεδύσασθε.",
    practices: ["Both verbs are aorist", "The second is middle, not passive"],
    passage: { reference: "Galatians 3:27", href: read("Galatians", 3) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Baptized and clothed",
        body: "ὅσοι introduces the group. ἐβαπτίσθητε is aorist passive, second plural: you were baptized. ἐνεδύσασθε is aorist middle, second plural: you put on, or you clothed yourselves with. The middle is important; the action is not done to them but is theirs to do in the image. Χριστόν is the accusative object of the second verb. The two aorists present the whole as a completed event.",
      },
    ],
    steps: [
      {
        title: "The group",
        body: "ὅσοι takes the indicative. εἰς Χριστόν is the goal of baptism.",
        lines: [
          {
            form: "ὅσοι γὰρ εἰς Χριστὸν ἐβαπτίσθητε",
            sound: "HO-soy gar ice khree-STON e-ba-PTEE-sthay-te",
            gloss: "for as many of you as were baptized into Christ", note: "Aorist passive indicative, second plural.", href: '/lexicon/G0907',
          },
        ],
      },
      {
        title: "The clothing",
        body: "The verb is middle. The object is Christ.",
        lines: [
          {
            form: "Χριστὸν ἐνεδύσασθε",
            sound: "khree-STON e-ne-DOO-sa-sthe",
            gloss: "you have put on Christ", note: "Aorist middle indicative, second plural.", href: '/lexicon/G1746',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What voice is ἐβαπτίσθητε?", answer: "Passive: you were baptized." },
      { prompt: "What voice is ἐνεδύσασθε, and why does it matter?", answer: "Middle: you put on, or clothed yourselves with. The action is theirs." },
      { prompt: "What case is Χριστόν?", answer: "Accusative, the object of ἐνεδύσασθε." },
    ],
  },
  {
    slug: "ex-gal-two-purpose-clauses",
    title: "Two purpose clauses",
    aim: "See the two ἵνα clauses of Galatians 4:5 and the difference between their verbs.",
    practices: ["Both verbs are aorist subjunctive", "The first is third singular, the second first plural"],
    passage: { reference: "Galatians 4:5", href: read("Galatians", 4) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Redeem and receive",
        body: "The verse has two ἵνα clauses. The first is ἵνα τοὺς ὑπὸ νόμον ἐξαγοράσῃ: that he might redeem those under the law. The second is ἵνα τὴν υἱοθεσίαν ἀπολάβωμεν: that we might receive the adoption. Both verbs are aorist subjunctive, but the first is third singular and the second first plural. The subject shifts from the redeemer to the redeemed.",
      },
    ],
    steps: [
      {
        title: "The redemption",
        body: "ἐξαγοράσῃ is third singular. Its object is those under the law.",
        lines: [
          {
            form: "ἵνα τοὺς ὑπὸ νόμον ἐξαγοράσῃ",
            sound: "HEE-na tooce hoo-PO NO-mon e-xa-go-RA-say",
            gloss: "that he might redeem those under the law", note: "Aorist active subjunctive, third singular; ὑπό with the accusative.", href: '/lexicon/G1805',
          },
        ],
      },
      {
        title: "The adoption",
        body: "The second verb is first plural. υἱοθεσίαν is the object.",
        lines: [
          {
            form: "ἵνα τὴν υἱοθεσίαν ἀπολάβωμεν",
            sound: "HEE-na tayn hwee-o-the-SEE-an a-po-LA-bo-men",
            gloss: "that we might receive the adoption", note: "Second aorist active subjunctive, first plural.", href: '/lexicon/G5206',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What are the two verbs after ἵνα?", answer: "ἐξαγοράσῃ, he might redeem, and ἀπολάβωμεν, we might receive." },
      { prompt: "Why does the person change?", answer: "The subject shifts from the redeemer to the redeemed." },
      { prompt: "What case follows ὑπό here?", answer: "The accusative: ὑπὸ νόμον." },
    ],
  },
  {
    slug: "ex-gal-no-longer-a-slave",
    title: "No longer a slave",
    aim: "See the verbless apodosis in εἰ δὲ υἱός and the predicate κληρονόμος.",
    practices: ["εἰ δὲ υἱός has no verb", "κληρονόμος is predicate"],
    passage: { reference: "Galatians 4:7", href: read("Galatians", 4) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The two vocations",
        body: "ὥστε draws the conclusion. οὐκέτι εἶ δοῦλος is a complete clause: you are no longer a slave. The ἀλλά clause has no verb: ἀλλ᾽ υἱός, but a son. The verb εἶ is supplied from the first clause. Then εἰ δὲ υἱός, if a son, is another verbless protasis, and the apodosis is καὶ κληρονόμος, also an heir. The missing verbs are the point: the status is stated, not argued.",
      },
    ],
    steps: [
      {
        title: "Slave and son",
        body: "The first clause has εἶ. The second omits it.",
        lines: [
          {
            form: "οὐκέτι εἶ δοῦλος ἀλλ᾽ υἱός",
            sound: "oo-KE-tee ee DOO-los all hwee-OS",
            gloss: "you are no longer a slave but a son", note: "εἶ present indicative; δοῦλος and υἱός predicate nominatives.", href: '/lexicon/G1401',
          },
        ],
      },
      {
        title: "The inheritance",
        body: "The conditional is verbless, and so is the apodosis.",
        lines: [
          {
            form: "εἰ δὲ υἱός, καὶ κληρονόμος διὰ θεοῦ",
            sound: "ee de hwee-OS kahee klay-ro-NO-mos dee-A the-OO",
            gloss: "and if a son, then an heir through God", note: "No verb in either half; κληρονόμος predicate nominative.", href: '/lexicon/G2818',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What verb is missing from ἀλλ᾽ υἱός?", answer: "εἶ, supplied from the previous clause: but a son." },
      { prompt: "What is κληρονόμος?", answer: "Predicate nominative: an heir." },
      { prompt: "What does διά with the genitive mark here?", answer: "Means or source: through God." },
    ],
  },
  {
    slug: "ex-gal-i-travail",
    title: "I am in travail",
    aim: "See the present ὠδίνω and the subjunctive μορφωθῇ.",
    practices: ["The present is ongoing", "The ἵνα clause is aorist passive"],
    passage: { reference: "Galatians 4:19", href: read("Galatians", 4) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The image and its limit",
        body: "Paul addresses them as τέκνα μου, my children, in the vocative. ὠδίνω is present active indicative, first singular: I am in travail. The image is maternal and the present tense keeps it current. The limit is μέχρις οὗ μορφωθῇ Χριστὸς ἐν ὑμῖν: until Christ is formed in you. μορφωθῇ is aorist passive subjunctive after μέχρις οὗ. The relative οὕς is the object of the travail.",
      },
    ],
    steps: [
      {
        title: "The address and the image",
        body: "The vocative is plural. The verb is present and first singular.",
        lines: [
          {
            form: "τέκνα μου, οὓς πάλιν ὠδίνω",
            sound: "TEK-na moo HOOS PA-lin o-DEE-no",
            gloss: "my children, for whom I am again in travail", note: "τέκνα vocative; ὠδίνω present active indicative, first singular.", href: '/lexicon/G5605',
          },
        ],
      },
      {
        title: "The goal",
        body: "The subjunctive is aorist passive. The phrase ἐν ὑμῖν is the sphere.",
        lines: [
          {
            form: "μέχρις οὗ μορφωθῇ Χριστὸς ἐν ὑμῖν",
            sound: "ME-khris hoo mor-fo-THAY khree-STOS en hoo-MIN",
            gloss: "until Christ is formed in you", note: "Aorist passive subjunctive, third singular.", href: '/lexicon/G3445',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the present ὠδίνω suggest?", answer: "The travail is current and ongoing, not a completed event." },
      { prompt: "What form is μορφωθῇ?", answer: "Aorist passive subjunctive: until Christ is formed." },
      { prompt: "What case is τέκνα?", answer: "Vocative plural: my children." },
    ],
  },
  {
    slug: "ex-gal-we-eagerly-wait",
    title: "We eagerly wait",
    aim: "See the present middle ἀπεκδεχόμεθα and the genitive ἐλπὶς δικαιοσύνης.",
    practices: ["The verb is present and middle", "Two prepositional phrases qualify the hope"],
    passage: { reference: "Galatians 5:5", href: read("Galatians", 5) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The posture of waiting",
        body: "ἡμεῖς is emphatic. ἀπεκδεχόμεθα is present middle, first plural: we eagerly await. The object is ἐλπίδα δικαιοσύνης, hope of righteousness, with the genitive defining the hope. Two phrases name the ground and means: πνεύματι, by the Spirit, and ἐκ πίστεως, by faith. The present tense presents the waiting as the community’s continuing posture.",
      },
    ],
    steps: [
      {
        title: "The waiting",
        body: "The verb is present middle. The object is ἐλπίδα.",
        lines: [
          {
            form: "ἡμεῖς γὰρ πνεύματι ἐκ πίστεως ἐλπίδα δικαιοσύνης ἀπεκδεχόμεθα",
            sound: "hay-MICE gar PNYOO-ma-tee ek PEE-ste-oce el-PEE-da dee-kahee-o-SOO-nace a-pek-de-KHO-me-tha",
            gloss: "for we, by the Spirit, by faith, eagerly wait for the hope of righteousness", note: "ἀπεκδεχόμεθα present middle indicative, first plural; πνεύματι dative.", href: '/lexicon/G0553',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense and voice is ἀπεκδεχόμεθα?", answer: "Present middle indicative: we eagerly wait." },
      { prompt: "What case is πνεύματι, and what does it express?", answer: "Dative, expressing means: by the Spirit." },
      { prompt: "What does the genitive δικαιοσύνης do?", answer: "It defines the hope: the hope of righteousness." },
    ],
  },
  {
    slug: "ex-gal-faith-working-through-love",
    title: "Faith working through love",
    aim: "See the verbless ἀλλά clause and the present participle ἐνεργουμένη.",
    practices: ["ἰσχύει is the only finite verb", "The participle modifies πίστις"],
    passage: { reference: "Galatians 5:6", href: read("Galatians", 5) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "What counts",
        body: "The only finite verb is ἰσχύει, present active, third singular: has power, or counts. The two οὔτε clauses remove circumcision and uncircumcision as conditions. The ἀλλά clause has no verb: ἀλλὰ πίστις δι᾽ ἀγάπης ἐνεργουμένη. πίστις is nominative, and ἐνεργουμένη is a present middle/passive participle agreeing with it. The phrase δι᾽ ἀγάπης is the means.",
      },
    ],
    steps: [
      {
        title: "What does not count",
        body: "The two nouns are nominative subjects. The verb is present.",
        lines: [
          {
            form: "οὔτε περιτομή τι ἰσχύει οὔτε ἀκροβυστία",
            sound: "OO-te pe-ree-to-MAY tee ee-SKHOO-ee OO-te a-kro-boo-STEE-a",
            gloss: "neither circumcision nor uncircumcision has any power", note: "ἰσχύει present active indicative, third singular.", href: '/lexicon/G2480',
          },
        ],
      },
      {
        title: "What does count",
        body: "The clause is verbless. The participle agrees with πίστις.",
        lines: [
          {
            form: "ἀλλὰ πίστις δι᾽ ἀγάπης ἐνεργουμένη",
            sound: "al-LA PEE-stis dee a-GA-pace e-ner-goo-ME-nay",
            gloss: "but faith working through love", note: "ἐνεργουμένη present middle/passive participle, nominative singular feminine.", href: '/lexicon/G1754',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is the only finite verb in the verse?", answer: "ἰσχύει, present active: has power, or counts." },
      { prompt: "What does the participle ἐνεργουμένη modify?", answer: "πίστις, faith." },
      { prompt: "Why is the ἀλλά clause verbless?", answer: "It supplies the alternative to the two negated nouns, with the verb understood from ἰσχύει." },
    ],
  },
  {
    slug: "ex-gal-called-to-freedom",
    title: "Called to freedom",
    aim: "See the aorist passive ἐκλήθητε and the prohibition μὴ εἰς ἀφορμήν.",
    practices: ["ἐκλήθητε is aorist passive", "The prohibition has no main verb"],
    passage: { reference: "Galatians 5:13", href: read("Galatians", 5) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "Freedom and its misuse",
        body: "ἐκλήθητε is aorist passive, second plural: you were called. ἐπ᾽ ἐλευθερίᾳ is the goal: for freedom. The prohibition μόνον μὴ τὴν ἐλευθερίαν εἰς ἀφορμὴν τῇ σαρκί is verbless, and the verb is supplied from the imperative δουλεύετε at the end. That imperative is present: serve one another. The verse sets freedom against opportunity for the flesh.",
      },
    ],
    steps: [
      {
        title: "The calling",
        body: "The verb is aorist passive. The dative ἐλευθερίᾳ is the goal.",
        lines: [
          {
            form: "ὑμεῖς γὰρ ἐπ᾽ ἐλευθερίᾳ ἐκλήθητε, ἀδελφοί",
            sound: "hoo-MICE gar ep e-lyoo-the-REE-a e-KLAY-thay-te a-del-FOY",
            gloss: "for you were called to freedom, brothers", note: "Aorist passive indicative, second plural.", href: '/lexicon/G2564',
          },
        ],
      },
      {
        title: "The limit and the service",
        body: "The prohibition is verbless; the final imperative supplies the verb.",
        lines: [
          {
            form: "μὴ τὴν ἐλευθερίαν εἰς ἀφορμὴν τῇ σαρκί",
            sound: "may tayn e-lyoo-the-REE-an ice a-for-MAYN tay sar-KEE",
            gloss: "not the freedom as an opportunity for the flesh", note: "Verbless prohibition; ἀφορμήν accusative.", href: '/lexicon/G0874',
          },
          {
            form: "ἀλλὰ διὰ τῆς ἀγάπης δουλεύετε ἀλλήλοις",
            sound: "al-LA dee-A tays a-GA-pace doo-LYOO-e-te al-LAY-loice",
            gloss: "but through love serve one another", note: "Present active imperative, second plural.", href: '/lexicon/G1398',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What voice and tense is ἐκλήθητε?", answer: "Aorist passive: you were called." },
      { prompt: "Where is the verb for the prohibition?", answer: "It is supplied from the final imperative δουλεύετε." },
      { prompt: "What does ἀφορμήν mean?", answer: "An opportunity, a starting point: freedom must not become a base of operations for the flesh." },
    ],
  },
  {
    slug: "ex-gal-flesh-and-spirit",
    title: "Flesh and Spirit opposed",
    aim: "See the two present verbs and the indefinite relative clause ἃ ἐὰν θέλητε.",
    practices: ["ἐπιθυμεῖ and ἀντίκειται are present", "ἐάν with the subjunctive"],
    passage: { reference: "Galatians 5:17", href: read("Galatians", 5) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The opposition",
        body: "The two main verbs are present: ἐπιθυμεῖ, desires, and ἀντίκειται, is opposed. Each takes κατά with the genitive to name its opposite. The ἵνα clause states the result: ἃ ἐὰν θέλητε, ταῦτα ποιῆτε. ἐάν with the present subjunctive θέλητε makes the relative indefinite: whatever you wish. ποιῆτε is also present subjunctive. The verse describes a standing conflict.",
      },
    ],
    steps: [
      {
        title: "The two desires",
        body: "Both verbs are present. κατά takes the genitive both times.",
        lines: [
          {
            form: "ἡ γὰρ σὰρξ ἐπιθυμεῖ κατὰ τοῦ πνεύματος",
            sound: "hay gar SARX e-pee-thoo-MEE ka-TA too PNYOO-ma-tos",
            gloss: "for the flesh desires against the Spirit", note: "ἐπιθυμεῖ present active indicative, third singular.", href: '/lexicon/G1937',
          },
          {
            form: "τὸ δὲ πνεῦμα κατὰ τῆς σαρκός",
            sound: "to de PNYOO-ma ka-TA tays sar-KOS",
            gloss: "and the Spirit against the flesh", note: "Verbless second half; the verb is supplied from ἐπιθυμεῖ.", href: '/lexicon/G4151',
          },
        ],
      },
      {
        title: "The result",
        body: "ἀντίκειται is present. The relative clause uses ἐάν with the subjunctive.",
        lines: [
          {
            form: "ταῦτα γὰρ ἀλλήλοις ἀντίκειται",
            sound: "TOW-ta gar al-LAY-loice an-TEE-kee-tahee",
            gloss: "for these are opposed to one another", note: "Present middle/passive indicative, third singular.", href: '/lexicon/G0480',
          },
          {
            form: "ἵνα μὴ ἃ ἐὰν θέλητε ταῦτα ποιῆτε",
            sound: "HEE-na may HA e-AN THE-lay-te TOW-ta poy-AY-te",
            gloss: "so that you may not do whatever you wish", note: "θέλητε and ποιῆτε present subjunctives; ἐάν makes the relative indefinite.", href: '/lexicon/G2309',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What case follows κατά in both clauses?", answer: "The genitive: κατὰ τοῦ πνεύματος, κατὰ τῆς σαρκός." },
      { prompt: "What does ἐάν with θέλητε make?", answer: "An indefinite relative clause: whatever you wish." },
      { prompt: "What is the second half of the first clause missing?", answer: "Its verb; it is supplied from ἐπιθυμεῖ." },
    ],
  },
  {
    slug: "ex-gal-fruit-singular",
    title: "One fruit, many words",
    aim: "See why καρπός is singular while the virtues that follow are plural nouns in the singular.",
    practices: ["The subject is singular", "The list has no verbs"],
    passage: { reference: "Galatians 5:22", href: read("Galatians", 5) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The singular fruit",
        body: "The subject is ὁ καρπός, nominative singular: the fruit. The verb ἐστιν is singular. The list that follows is a series of nominative singular nouns: ἀγάπη, χαρά, εἰρήνη, μακροθυμία, χρηστότης, ἀγαθωσύνη, πίστις. Greek could have used a plural, but the singular καρπός presents the list as one fruit. There are no verbs in the list.",
      },
    ],
    steps: [
      {
        title: "The subject and verb",
        body: "Both are singular. τοῦ πνεύματος is the genitive of source.",
        lines: [
          {
            form: "ὁ δὲ καρπὸς τοῦ πνεύματός ἐστιν",
            sound: "ho de kar-POS too pnyoo-ma-TOS e-STEEN",
            gloss: "but the fruit of the Spirit is", note: "καρπός nominative singular; ἐστιν present indicative.", href: '/lexicon/G2590',
          },
        ],
      },
      {
        title: "The list",
        body: "The nouns are all nominative singular, in apposition to καρπός.",
        lines: [
          {
            form: "ἀγάπη, χαρά, εἰρήνη, μακροθυμία",
            sound: "a-GA-pay kha-RA ee-RAY-nay ma-kro-thoo-MEE-a",
            gloss: "love, joy, peace, patience", note: "Four nominative singular nouns.", href: '/lexicon/G0026',
          },
          {
            form: "χρηστότης, ἀγαθωσύνη, πίστις",
            sound: "khray-STO-tace a-ga-tho-SOO-nay PEE-stis",
            gloss: "kindness, goodness, faithfulness", note: "Three more nominative singular nouns.", href: '/lexicon/G5544',
          },
        ],
      },
    ],
    checks: [
      { prompt: "Why is καρπός singular?", answer: "The list is presented as one fruit, not a collection of separate fruits." },
      { prompt: "What case are the listed virtues?", answer: "Nominative singular, in apposition to καρπός." },
      { prompt: "How many verbs are in the list?", answer: "None. The only verb is ἐστιν." },
    ],
  },
  {
    slug: "ex-gal-test-your-own-work",
    title: "Test your own work",
    aim: "See the third singular imperative δοκιμαζέτω and the future ἕξει.",
    practices: ["A third person imperative", "καύχημα is the object of ἕξει"],
    passage: { reference: "Galatians 6:4", href: read("Galatians", 6) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The work and the boast",
        body: "δοκιμαζέτω is present active imperative, third singular: let each one test. The subject is ἕκαστος, and the object is τὸ ἔργον ἑαυτοῦ. The future ἕξει then states the result: he will have his boast. καύχημα is the accusative object, and the two εἰς phrases contrast the sphere of the boast: εἰς ἑαυτὸν μόνον, in himself alone, and οὐκ εἰς τὸν ἕτερον, not in the other.",
      },
    ],
    steps: [
      {
        title: "The command",
        body: "The imperative is third person, not second. Each person is to test his own work.",
        lines: [
          {
            form: "τὸ δὲ ἔργον ἑαυτοῦ δοκιμαζέτω ἕκαστος",
            sound: "to de ER-gon he-ow-TOO do-kee-ma-DZE-to HE-ka-stos",
            gloss: "but let each one test his own work", note: "Present active imperative, third singular; ἕκαστος subject.", href: '/lexicon/G1381',
          },
        ],
      },
      {
        title: "The result",
        body: "The future verb takes καύχημα as its object.",
        lines: [
          {
            form: "καὶ τότε εἰς ἑαυτὸν μόνον τὸ καύχημα ἕξει",
            sound: "kahee TO-te ice he-ow-TON MO-non to KOW-khay-ma HE-xee",
            gloss: "and then he will have his boast in himself alone", note: "ἕξει future active indicative, third singular.", href: '/lexicon/G2192',
          },
          {
            form: "καὶ οὐκ εἰς τὸν ἕτερον",
            sound: "kahee ook ice ton HE-te-ron",
            gloss: "and not in the other", note: "Verbless phrase, parallel to εἰς ἑαυτόν.", href: '/lexicon/G2087',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What person is δοκιμαζέτω?", answer: "Third singular: let each one test." },
      { prompt: "What is the object of ἕξει?", answer: "τὸ καύχημα, his boast." },
      { prompt: "What do the two εἰς phrases contrast?", answer: "Boasting in oneself alone versus boasting in the other." },
    ],
  },
  {
    slug: "ex-gal-do-not-grow-weary",
    title: "Do not grow weary",
    aim: "See the present subjunctive ἐγκακῶμεν with μή and the future θερίσομεν.",
    practices: ["μή with the subjunctive", "The future grounds the exhortation"],
    passage: { reference: "Galatians 6:9", href: read("Galatians", 6) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "The exhortation and its harvest",
        body: "The participle ποιοῦντες is present: doing good. The prohibition μὴ ἐγκακῶμεν uses μή with the present subjunctive, first plural: let us not grow weary. The ground is καιρῷ γὰρ ἰδίῳ θερίσομεν, for in due season we will reap. θερίσομεν is future active. The final μὴ ἐκλυόμενοι repeats the warning with a present passive participle: not giving up.",
      },
    ],
    steps: [
      {
        title: "The doing and the weariness",
        body: "The participle is present. The prohibition is first plural subjunctive.",
        lines: [
          {
            form: "τὸ δὲ καλὸν ποιοῦντες μὴ ἐγκακῶμεν",
            sound: "to de ka-LON poy-OON-tes may eng-ka-KO-men",
            gloss: "and let us not grow weary in doing good", note: "ποιοῦντες present participle; ἐγκακῶμεν present subjunctive with μή.", href: '/lexicon/G1573',
          },
        ],
      },
      {
        title: "The harvest",
        body: "The future is the ground of the exhortation. The last participle restates the warning.",
        lines: [
          {
            form: "καιρῷ γὰρ ἰδίῳ θερίσομεν",
            sound: "kahee-RO gar ee-DEE-o the-REE-so-men",
            gloss: "for in due season we will reap", note: "θερίσομεν future active indicative, first plural.", href: '/lexicon/G2325',
          },
          {
            form: "μὴ ἐκλυόμενοι",
            sound: "may e-kloo-O-me-noy",
            gloss: "not giving up", note: "Present passive participle, nominative plural.", href: '/lexicon/G1590',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is ἐγκακῶμεν?", answer: "Present active subjunctive, first plural, with μή: let us not grow weary." },
      { prompt: "What tense is θερίσομεν?", answer: "Future active indicative: we will reap." },
      { prompt: "What does ἐκλυόμενοι add?", answer: "A present participle restating the warning: not giving up." },
    ],
  },
  {
    slug: "ex-gal-new-creation",
    title: "A new creation",
    aim: "See the two οὔτε clauses and the predicate καινὴ κτίσις.",
    practices: ["The two nouns are nominative", "κτίσις is predicate"],
    passage: { reference: "Galatians 6:15", href: read("Galatians", 6) },
    status: 'ready',
    stageId: "exegesis",
    notes: [
      {
        title: "What neither is",
        body: "The sentence is οὔτε γὰρ περιτομή τι ἐστιν οὔτε ἀκροβυστία. Both nouns are nominative singular subjects, and the verb ἐστιν is third singular. τι is the predicate nominative of value: anything. The ἀλλά clause is verbless: ἀλλὰ καινὴ κτίσις, but a new creation. κτίσις is nominative, and the verb is supplied from ἐστιν. The verse denies that the rite is the measure.",
      },
    ],
    steps: [
      {
        title: "Neither",
        body: "Both subjects are nominative. τι is the predicate of value.",
        lines: [
          {
            form: "οὔτε γὰρ περιτομή τι ἐστιν οὔτε ἀκροβυστία",
            sound: "OO-te gar pe-ree-to-MAY tee e-STEEN OO-te a-kro-boo-STEE-a",
            gloss: "for neither circumcision is anything nor uncircumcision", note: "ἐστιν present indicative, third singular; τι predicate nominative.", href: '/lexicon/G4061',
          },
        ],
      },
      {
        title: "But",
        body: "The clause is verbless. κτίσις is predicate nominative.",
        lines: [
          {
            form: "ἀλλὰ καινὴ κτίσις",
            sound: "al-LA kahee-NAY KTEE-sis",
            gloss: "but a new creation", note: "Verbless; καινή nominative singular feminine.", href: '/lexicon/G2937',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is τι in the sentence?", answer: "Predicate nominative of value: anything." },
      { prompt: "What is καινὴ κτίσις grammatically?", answer: "Predicate nominative, with ἐστιν supplied." },
      { prompt: "What does the verse deny?", answer: "That circumcision or uncircumcision is the measure of anything." },
    ],
  },
]
