import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

// Expansion round: John, εἰμί and γίνομαι in verses not yet covered.
export const greekResearchExpansionLessons: CourseLesson[] = [
  {
    slug: "research-jn-1-2-he-was",
    title: "He was in the beginning",
    aim: "Answer one question: why does John 1:2 use ἦν again rather than ἐγένετο?",
    practices: ["Parse ἦν", "Say what the verse adds to verse 1"],
    passage: { reference: "John 1:2", href: read("John", 1) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why the second verse repeats the imperfect ἦν. οὗτος is the subject, pointing back to ὁ λόγος. ἦν is imperfect of εἰμί: he was. John does not use ἐγένετο, became, which he uses for created things. The verse restates the first clause of verse 1 and adds πρὸς τὸν θεόν. The repetition keeps the Word on the side of being, not becoming.",
      },
    ],
    steps: [
      {
        title: "The subject and the verb",
        body: "οὗτος points back. ἦν is imperfect, and it has no augment in this form.",
        lines: [
          {
            form: "οὗτος ἦν ἐν ἀρχῇ",
            sound: "HOO-tos AYN en ar-KHAY",
            gloss: "he was in the beginning", note: "ἦν imperfect active indicative, third singular of εἰμί.", href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: "The relation",
        body: "The second phrase repeats verse 1 and names the relation.",
        lines: [
          {
            form: "πρὸς τὸν θεόν",
            sound: "pros ton the-ON",
            gloss: "with God", note: "πρός with the accusative.", href: '/lexicon/G2316',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why John 1:2 uses ἦν rather than ἐγένετο." },
      { prompt: "What does ἦν mean here?", answer: "Imperfect of εἰμί: he was, without a beginning in view." },
      { prompt: "What does the verse add to verse 1?", answer: "It restates the beginning and the relation πρὸς τὸν θεόν." },
    ],
  },
  {
    slug: "research-jn-1-12-become-children",
    title: "To become children",
    aim: "Answer one question: what does the aorist infinitive γενέσθαι add to ἐξουσίαν ἔδωκεν?",
    practices: ["Parse γενέσθαι", "Say who receives the authority"],
    passage: { reference: "John 1:12", href: read("John", 1) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what γενέσθαι contributes. ἔδωκεν is aorist active: he gave. ἐξουσίαν is the object, authority. γενέσθαι is aorist middle infinitive: to become. The infinitive states what the authority is for. The recipients are ὅσοι ... τοῖς πιστεύουσιν, present participle, those who are believing. The verse does not say they were always children; it says they were given the right to become such.",
      },
    ],
    steps: [
      {
        title: "The giving",
        body: "The main verb is aorist. The object is authority.",
        lines: [
          {
            form: "ἔδωκεν αὐτοῖς ἐξουσίαν",
            sound: "E-do-ken ow-TOICE e-xoo-SEE-an",
            gloss: "he gave them authority", note: "Aorist active indicative, third singular.", href: '/lexicon/G1325',
          },
        ],
      },
      {
        title: "The becoming",
        body: "The infinitive depends on ἐξουσίαν. τέκνα is its predicate.",
        lines: [
          {
            form: "τέκνα θεοῦ γενέσθαι",
            sound: "TEK-na the-OO ghe-NE-sthahee",
            gloss: "to become children of God", note: "Aorist middle infinitive; τέκνα is its predicate.", href: '/lexicon/G1096',
          },
          {
            form: "τοῖς πιστεύουσιν εἰς τὸ ὄνομα αὐτοῦ",
            sound: "toice pee-STYOO-oo-sin ice to O-no-ma ow-TOO",
            gloss: "to those who believe in his name", note: "Present active participle, dative plural.", href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What γενέσθαι adds to the gift of authority." },
      { prompt: "What form is γενέσθαι?", answer: "Aorist middle infinitive: to become." },
      { prompt: "Who receives the authority?", answer: "Those who believe in his name, expressed by a present participle." },
    ],
  },
  {
    slug: "research-jn-1-18-made-known",
    title: "The one who is in the bosom",
    aim: "Answer one question: what does the present participle ὢν say about the Son in John 1:18?",
    practices: ["Parse ὢν", "Contrast ἐξηγήσατο with the participle"],
    passage: { reference: "John 1:18", href: read("John", 1) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what ὢν contributes. The first clause says Θεὸν οὐδεὶς ἑώρακεν πώποτε, with the perfect ἑώρακεν: no one has ever seen God. The second names ὁ μονογενὴς θεός, then ὁ ὢν εἰς τὸν κόλπον τοῦ πατρός. ὢν is present active participle of εἰμί, and it describes the Son’s continuing relation. The main verb is ἐξηγήσατο, aorist middle: he made him known.",
      },
    ],
    steps: [
      {
        title: "The unseen God",
        body: "The perfect ἑώρακεν states a standing fact. πώποτε is ever yet.",
        lines: [
          {
            form: "Θεὸν οὐδεὶς ἑώρακεν πώποτε",
            sound: "the-ON oo-DICE he-O-ra-ken PO-po-te",
            gloss: "no one has ever seen God", note: "ἑώρακεν perfect active indicative, third singular.", href: '/lexicon/G3708',
          },
        ],
      },
      {
        title: "The one who is",
        body: "The participle describes the Son. The main verb follows.",
        lines: [
          {
            form: "ὁ ὢν εἰς τὸν κόλπον τοῦ πατρός",
            sound: "ho ON ice ton KOL-pon too pa-TROS",
            gloss: "the one who is in the bosom of the Father", note: "Present active participle of εἰμί, nominative singular.", href: '/lexicon/G1510',
          },
          {
            form: "ἐκεῖνος ἐξηγήσατο",
            sound: "e-KEE-nos e-xay-GHAY-sa-to",
            gloss: "he has made him known", note: "Aorist middle indicative, third singular.", href: '/lexicon/G1834',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What the present participle ὤν says about the Son." },
      { prompt: "What tense is ἑώρακεν?", answer: "Perfect active: no one has ever seen God." },
      { prompt: "What is the main verb of the second clause?", answer: "ἐξηγήσατο, he made him known." },
    ],
  },
  {
    slug: "research-jn-3-6-born-of-spirit",
    title: "That which is born",
    aim: "Answer one question: why does John 3:6 use the perfect participle γεγεννημένον twice?",
    practices: ["Parse γεγεννημένον", "Say what each ἐκ phrase marks"],
    passage: { reference: "John 3:6", href: read("John", 3) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what the perfect participle adds. γεγεννημένον is perfect passive, nominative singular neuter: that which has been born. The perfect marks a completed birth with a standing result. The two clauses are parallel: ἐκ τῆς σαρκός and ἐκ τοῦ πνεύματος. Each ἐκ phrase names the source, and each predicate repeats the source: σάρξ ἐστιν, πνεῦμά ἐστιν. The verb is present both times.",
      },
    ],
    steps: [
      {
        title: "Born of the flesh",
        body: "The participle is neuter and perfect. The predicate is σάρξ.",
        lines: [
          {
            form: "Τὸ γεγεννημένον ἐκ τῆς σαρκὸς σάρξ ἐστιν",
            sound: "to ghe-ghen-nay-ME-non ek tays sar-KOS SARX e-STEEN",
            gloss: "that which is born of the flesh is flesh", note: "Perfect passive participle, nominative singular neuter.", href: '/lexicon/G1080',
          },
        ],
      },
      {
        title: "Born of the Spirit",
        body: "The second clause repeats the structure. The predicate is πνεῦμα.",
        lines: [
          {
            form: "τὸ γεγεννημένον ἐκ τοῦ πνεύματος πνεῦμά ἐστιν",
            sound: "to ghe-ghen-nay-ME-non ek too PNYOO-ma-tos pnyoo-MA e-STEEN",
            gloss: "that which is born of the Spirit is spirit", note: "Second perfect passive participle; ἐστιν present indicative.", href: '/lexicon/G4151',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why the verse uses the perfect participle twice." },
      { prompt: "What does the perfect add?", answer: "A completed birth with a standing result: that which has been born." },
      { prompt: "What does each ἐκ phrase mark?", answer: "Source: from the flesh, from the Spirit." },
    ],
  },
  {
    slug: "research-jn-5-6-become-well",
    title: "Do you want to become well",
    aim: "Answer one question: why does Jesus ask γενέσθαι rather than a form of εἰμί?",
    practices: ["Parse γενέσθαι", "Say what the question assumes"],
    passage: { reference: "John 5:6", href: read("John", 5) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why the infinitive is γενέσθαι. θέλεις is present active, second singular: do you want. γενέσθαι is aorist middle infinitive of γίνομαι: to become. ὑγιής is the predicate adjective. The man is not being asked whether he is well; he is being asked whether he wants to become well. The aorist infinitive views the change as a whole, and γίνομαι is the right verb for a change of state.",
      },
    ],
    steps: [
      {
        title: "The question",
        body: "θέλεις takes an infinitive. The adjective is predicate.",
        lines: [
          {
            form: "θέλεις ὑγιὴς γενέσθαι",
            sound: "THE-lice hoo-ghee-ACE ghe-NE-sthahee",
            gloss: "do you want to become well", note: "θέλεις present indicative; γενέσθαι aorist middle infinitive.", href: '/lexicon/G2309',
          },
        ],
      },
      {
        title: "The long time",
        body: "The participle and the ὅτι clause give the setting.",
        lines: [
          {
            form: "πολὺν ἤδη χρόνον ἔχει",
            sound: "po-LOON AY-day KHRO-non E-khee",
            gloss: "he has already been a long time", note: "ἔχει present indicative, third singular.", href: '/lexicon/G2192',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why the infinitive is γενέσθαι rather than a form of εἰμί." },
      { prompt: "What does γενέσθαι mean?", answer: "To become, aorist middle infinitive: a change of state." },
      { prompt: "What does the question assume about the man?", answer: "That he is not well, and is being asked whether he wants to become well." },
    ],
  },
  {
    slug: "research-jn-6-48-bread-of-life",
    title: "I am the bread of life",
    aim: "Answer one question: how does ἐγώ εἰμι work when a predicate follows?",
    practices: ["Find the predicate nominative", "Compare with the absolute use"],
    passage: { reference: "John 6:48", href: read("John", 6) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is how the formula works with a predicate. ἐγώ is expressed for emphasis, and εἰμι is present indicative. ὁ ἄρτος is nominative with the article, and τῆς ζωῆς is genitive. ὁ ἄρτος is the predicate nominative, not a second subject: I am the bread. This is different from the absolute ἐγώ εἰμι, where no predicate is supplied. Here the metaphor names what he is.",
      },
    ],
    steps: [
      {
        title: "The formula",
        body: "The pronoun is emphatic. The predicate has the article.",
        lines: [
          {
            form: "ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς",
            sound: "e-GO ee-MEE ho AR-tos tays dzo-ACE",
            gloss: "I am the bread of life", note: "εἰμι present indicative; ὁ ἄρτος predicate nominative.", href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: "The genitive",
        body: "The genitive defines the bread. It is not a second predicate.",
        lines: [
          {
            form: "ὁ ἄρτος τῆς ζωῆς",
            sound: "ho AR-tos tays dzo-ACE",
            gloss: "the bread of life", note: "τῆς ζωῆς genitive singular feminine.", href: '/lexicon/G0740',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "How ἐγώ εἰμι works when a predicate follows." },
      { prompt: "What is ὁ ἄρτος in the clause?", answer: "Predicate nominative: I am the bread." },
      { prompt: "How does this differ from the absolute ἐγώ εἰμι?", answer: "Here a predicate is supplied; the absolute use has none." },
    ],
  },
  {
    slug: "research-jn-8-23-from-below",
    title: "You are from below",
    aim: "Answer one question: what do the two ἐκ phrases contrast in John 8:23?",
    practices: ["Parse ἐστέ and εἰμί", "Say what each ἐκ marks"],
    passage: { reference: "John 8:23", href: read("John", 8) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what the two ἐκ phrases contrast. The first pair is ὑμεῖς ἐκ τῶν κάτω ἐστέ, you are from below, and ἐγὼ ἐκ τῶν ἄνω εἰμί, I am from above. The second pair is ὑμεῖς ἐκ τούτου τοῦ κόσμου ἐστέ and ἐγὼ οὐκ εἰμὶ ἐκ τοῦ κόσμου τούτου. The verbs are present throughout. ἐκ with the genitive marks origin, and the contrast is between two origins, not two locations.",
      },
    ],
    steps: [
      {
        title: "Below and above",
        body: "Both verbs are present. The adverbs are genitive after ἐκ.",
        lines: [
          {
            form: "ὑμεῖς ἐκ τῶν κάτω ἐστέ",
            sound: "hoo-MICE ek ton KA-to e-STE",
            gloss: "you are from below", note: "ἐστέ present indicative, second plural.", href: '/lexicon/G1510',
          },
          {
            form: "ἐγὼ ἐκ τῶν ἄνω εἰμί",
            sound: "e-GO ek ton A-no ee-MEE",
            gloss: "I am from above", note: "εἰμί present indicative, first singular.", href: '/lexicon/G0507',
          },
        ],
      },
      {
        title: "This world and not this world",
        body: "The second contrast restates the first with κόσμος.",
        lines: [
          {
            form: "ὑμεῖς ἐκ τούτου τοῦ κόσμου ἐστέ",
            sound: "hoo-MICE ek TOO-too too KO-smoo e-STE",
            gloss: "you are of this world", note: "ἐκ with the genitive; ἐστέ present.", href: '/lexicon/G2889',
          },
          {
            form: "ἐγὼ οὐκ εἰμὶ ἐκ τοῦ κόσμου τούτου",
            sound: "e-GO ook ee-MEE ek too KO-smoo TOO-too",
            gloss: "I am not of this world", note: "οὐκ negates the predicate phrase, not the verb alone.", href: '/lexicon/G2889',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What the two ἐκ phrases contrast." },
      { prompt: "What does ἐκ with the genitive mark here?", answer: "Origin: from below, from above." },
      { prompt: "What is negated in the last clause?", answer: "The origin: I am not of this world." },
    ],
  },
  {
    slug: "research-jn-8-24-if-you-do-not-believe",
    title: "Unless you believe",
    aim: "Answer one question: what does the absolute ἐγώ εἰμι carry in John 8:24?",
    practices: ["Parse πιστεύσητε", "Say what the condition threatens"],
    passage: { reference: "John 8:24", href: read("John", 8) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what ἐγώ εἰμι means with no predicate. The warning is ἀποθανεῖσθε ἐν ταῖς ἁμαρτίαις ὑμῶν, future middle: you will die in your sins. The condition is ἐὰν μὴ πιστεύσητε ὅτι ἐγώ εἰμι, aorist subjunctive after ἐάν μή. The content of belief is the ὅτι clause, and that clause has no predicate. The hearer must supply the identification from Jesus himself.",
      },
    ],
    steps: [
      {
        title: "The warning",
        body: "The future is repeated at the start and end of the verse.",
        lines: [
          {
            form: "ἀποθανεῖσθε ἐν ταῖς ἁμαρτίαις ὑμῶν",
            sound: "a-po-tha-NEE-sthe en taheece ha-mar-TEE-aheece hoo-MON",
            gloss: "you will die in your sins", note: "Future middle indicative, second plural.", href: '/lexicon/G0599',
          },
        ],
      },
      {
        title: "The condition",
        body: "ἐάν with the aorist subjunctive. The ὅτι clause has no predicate.",
        lines: [
          {
            form: "ἐὰν γὰρ μὴ πιστεύσητε ὅτι ἐγώ εἰμι",
            sound: "e-AN gar may pee-STYOO-say-te HO-tee e-GO ee-MEE",
            gloss: "unless you believe that I am", note: "πιστεύσητε aorist active subjunctive; εἰμι present indicative.", href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What the absolute ἐγώ εἰμι carries here." },
      { prompt: "What mood is πιστεύσητε, and why?", answer: "Aorist subjunctive after ἐάν μή: unless you believe." },
      { prompt: "What predicate follows ἐγώ εἰμι?", answer: "None. The identification is left to be supplied." },
    ],
  },
  {
    slug: "research-jn-8-28-then-you-will-know",
    title: "Then you will know",
    aim: "Answer one question: how do ὅταν, τότε, and ἐγώ εἰμι fit together in John 8:28?",
    practices: ["Parse ὑψώσητε and γνώσεσθε", "Say what τότε marks"],
    passage: { reference: "John 8:28", href: read("John", 8) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is how the time words structure the sentence. ὅταν ὑψώσητε is indefinite: whenever you lift up, with the aorist subjunctive. τότε γνώσεσθε is future: then you will know. The content of the knowledge is ὅτι ἐγώ εἰμι. The lifting up is the moment that makes the identification clear. The verse does not say they will know before that.",
      },
    ],
    steps: [
      {
        title: "The lifting up",
        body: "ὅταν takes the subjunctive. The verb is aorist.",
        lines: [
          {
            form: "ὅταν ὑψώσητε τὸν υἱὸν τοῦ ἀνθρώπου",
            sound: "HO-tan hoo-PSO-say-te ton hwee-ON too an-THRO-poo",
            gloss: "when you lift up the Son of Man", note: "Aorist active subjunctive, second plural.", href: '/lexicon/G5312',
          },
        ],
      },
      {
        title: "The knowledge",
        body: "τότε introduces the apodosis. The future verb governs the ὅτι clause.",
        lines: [
          {
            form: "τότε γνώσεσθε ὅτι ἐγώ εἰμι",
            sound: "TO-te GNO-se-sthe HO-tee e-GO ee-MEE",
            gloss: "then you will know that I am", note: "γνώσεσθε future middle indicative, second plural.", href: '/lexicon/G1097',
          },
          {
            form: "καὶ ἀπ᾽ ἐμαυτοῦ ποιῶ οὐδέν",
            sound: "kahee ap e-mow-TOO poy-O oo-DEN",
            gloss: "and I do nothing from myself", note: "ποιῶ present indicative, first singular.", href: '/lexicon/G4160',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "How ὅταν, τότε, and ἐγώ εἰμι fit together." },
      { prompt: "What mood is ὑψώσητε?", answer: "Aorist subjunctive after ὅταν: whenever you lift up." },
      { prompt: "What does τότε mark?", answer: "The apodosis: then you will know." },
    ],
  },
  {
    slug: "research-jn-8-44-was-a-murderer",
    title: "He was a murderer",
    aim: "Answer one question: why does John 8:44 use ἦν for the devil and ἔστιν for truth?",
    practices: ["Parse ἦν and ἔστιν", "Parse ἔστηκεν"],
    passage: { reference: "John 8:44", href: read("John", 8) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why the tenses differ. ἐκεῖνος ἀνθρωποκτόνος ἦν ἀπ᾽ ἀρχῆς uses the imperfect: he was a murderer from the beginning, a continuing state in past time. οὐκ ἔστηκεν is perfect: he has not stood in the truth. οὐκ ἔστιν ἀλήθεια ἐν αὐτῷ is present: there is no truth in him. The present describes what is true of him now; the imperfect describes what has been true from the beginning.",
      },
    ],
    steps: [
      {
        title: "From the beginning",
        body: "ἦν is imperfect. The predicate is ἀνθρωποκτόνος.",
        lines: [
          {
            form: "ἐκεῖνος ἀνθρωποκτόνος ἦν ἀπ᾽ ἀρχῆς",
            sound: "e-KEE-nos an-thro-po-KTO-nos AYN ap ar-KHACE",
            gloss: "he was a murderer from the beginning", note: "ἦν imperfect indicative, third singular.", href: '/lexicon/G0443',
          },
        ],
      },
      {
        title: "Truth and falsehood",
        body: "The perfect and the present verbs describe his standing relation to truth.",
        lines: [
          {
            form: "ἐν τῇ ἀληθείᾳ οὐκ ἔστηκεν",
            sound: "en tay a-lay-THEE-a ook E-stay-ken",
            gloss: "he has not stood in the truth", note: "ἔστηκεν perfect active indicative, third singular.", href: '/lexicon/G2476',
          },
          {
            form: "οὐκ ἔστιν ἀλήθεια ἐν αὐτῷ",
            sound: "ook E-stin a-LAY-thee-a en ow-TO",
            gloss: "there is no truth in him", note: "ἔστιν present indicative, third singular.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why the verse uses ἦν for the devil and ἔστιν for truth." },
      { prompt: "What does the imperfect ἦν mark?", answer: "A continuing state in past time: he was a murderer from the beginning." },
      { prompt: "What tense is ἔστηκεν?", answer: "Perfect: he has not stood, and does not stand." },
    ],
  },
  {
    slug: "research-jn-8-57-fifty-years",
    title: "You are not yet fifty",
    aim: "Answer one question: what do ἔχεις and ἑώρακας show about the question in John 8:57?",
    practices: ["Parse both verbs", "Say why the question is ironic"],
    passage: { reference: "John 8:57", href: read("John", 8) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what the two verbs show. ἔχεις is present active, second singular, used with ἔτη to express age: you are not yet fifty years old. ἑώρακας is perfect active: you have seen Abraham. The perfect looks back on a completed seeing with a present result, and the question treats it as impossible. The irony is that the one who is speaking was before Abraham, as the next verse says.",
      },
    ],
    steps: [
      {
        title: "The age",
        body: "ἔχεις with ἔτη is the idiom for age. οὔπω is not yet.",
        lines: [
          {
            form: "πεντήκοντα ἔτη οὔπω ἔχεις",
            sound: "pen-TAY-kon-ta E-tay OO-po E-khice",
            gloss: "you are not yet fifty years old", note: "ἔχεις present active indicative, second singular.", href: '/lexicon/G2192',
          },
        ],
      },
      {
        title: "The seeing",
        body: "The perfect verb states the completed act the question denies.",
        lines: [
          {
            form: "καὶ Ἀβραὰμ ἑώρακας",
            sound: "kahee a-bra-AM he-O-ra-kas",
            gloss: "and you have seen Abraham", note: "ἑώρακας perfect active indicative, second singular.", href: '/lexicon/G3708',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What ἔχεις and ἑώρακας show about the question." },
      { prompt: "What does ἔχεις with ἔτη mean?", answer: "To be a certain age: you are not yet fifty." },
      { prompt: "What tense is ἑώρακας, and what does it claim?", answer: "Perfect: you have seen Abraham, a completed seeing with a present result." },
    ],
  },
  {
    slug: "research-jn-9-9-i-am-he",
    title: "I am he",
    aim: "Answer one question: who uses ἐγώ εἰμι in John 9:9, and what does it mean there?",
    practices: ["Identify the speaker", "Compare with the crowds’ ἐστιν"],
    passage: { reference: "John 9:9", href: read("John", 9) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is who speaks the formula. The crowd is divided: ἄλλοι ἔλεγον ὅτι οὗτός ἐστιν, others said, this is he; ἄλλοι ἔλεγον οὐχί, but others said no. Then ἐκεῖνος ἔλεγεν ὅτι ἐγώ εἰμι, that one kept saying, I am he. The speaker is the man born blind, not Jesus. The formula here identifies a person, and the imperfect ἔλεγεν presents repeated speech.",
      },
    ],
    steps: [
      {
        title: "The divided crowd",
        body: "Two imperfects report what people kept saying. ἐστιν is present.",
        lines: [
          {
            form: "ἄλλοι ἔλεγον ὅτι οὗτός ἐστιν",
            sound: "AL-loy E-le-gon HO-tee hoo-TOS e-STEEN",
            gloss: "some were saying, this is he", note: "ἔλεγον imperfect; ἐστιν present indicative.", href: '/lexicon/G1510',
          },
          {
            form: "ἄλλοι ἔλεγον· οὐχί, ἀλλ᾽ ὅτι ὅμοιος αὐτῷ ἐστιν",
            sound: "AL-loy E-le-gon oo-KHEE all HO-tee HO-moy-os ow-TO e-STEEN",
            gloss: "others were saying, no, but he is like him", note: "ὅμοιος predicate adjective with ἐστιν.", href: '/lexicon/G3664',
          },
        ],
      },
      {
        title: "The man himself",
        body: "ἐκεῖνος is the healed man. The imperfect marks repeated insistence.",
        lines: [
          {
            form: "ἐκεῖνος ἔλεγεν ὅτι ἐγώ εἰμι",
            sound: "e-KEE-nos E-le-ghen HO-tee e-GO ee-MEE",
            gloss: "he kept saying, I am he", note: "ἔλεγεν imperfect indicative; εἰμι present indicative.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Who uses ἐγώ εἰμι in John 9:9 and what it means there." },
      { prompt: "Who is speaking?", answer: "The man born blind, not Jesus." },
      { prompt: "What does the imperfect ἔλεγεν add?", answer: "Repeated speech: he kept saying." },
    ],
  },
  {
    slug: "research-jn-11-25-resurrection",
    title: "I am the resurrection",
    aim: "Answer one question: how do the two clauses of John 11:25 relate the present εἰμι to the future ζήσεται?",
    practices: ["Find the predicate nominatives", "Parse ἀποθάνῃ and ζήσεται"],
    passage: { reference: "John 11:25", href: read("John", 11) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is how the present and the future fit together. ἐγώ εἰμι ἡ ἀνάστασις καὶ ἡ ζωή: both predicates are nominative with the article. The second clause is ὁ πιστεύων εἰς ἐμέ, a present participle, then κἂν ἀποθάνῃ, aorist subjunctive after καί ἐάν, then ζήσεται, future middle: he will live. The present εἰμι grounds the future life; the dying is real, and the living is promised.",
      },
    ],
    steps: [
      {
        title: "The two predicates",
        body: "Both nouns are nominative with the article, joined by καί.",
        lines: [
          {
            form: "ἐγώ εἰμι ἡ ἀνάστασις καὶ ἡ ζωή",
            sound: "e-GO ee-MEE hay a-NA-sta-sis kahee hay dzo-AY",
            gloss: "I am the resurrection and the life", note: "εἰμι present indicative; ἀνάστασις and ζωή predicate nominatives.", href: '/lexicon/G0386',
          },
        ],
      },
      {
        title: "The condition and the promise",
        body: "κἄν is καί ἐάν. The subjunctive is aorist; the promise is future.",
        lines: [
          {
            form: "ὁ πιστεύων εἰς ἐμὲ κἂν ἀποθάνῃ ζήσεται",
            sound: "ho pee-STYOO-on ice e-ME KAN a-po-THA-nay DZAY-se-tahee",
            gloss: "the one who believes in me, even if he dies, will live", note: "πιστεύων present participle; ἀποθάνῃ aorist subjunctive; ζήσεται future middle.", href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "How the present εἰμι relates to the future ζήσεται." },
      { prompt: "What are the two predicate nominatives?", answer: "ἡ ἀνάστασις and ἡ ζωή." },
      { prompt: "What mood is ἀποθάνῃ, and why?", answer: "Aorist subjunctive after κἄν (καί ἐάν): even if he dies." },
    ],
  },
  {
    slug: "research-jn-12-36-become-sons",
    title: "Become sons of light",
    aim: "Answer one question: why does John 12:36 use γένησθε rather than ἐστέ?",
    practices: ["Parse γένησθε", "Contrast εἰμί and γίνομαι"],
    passage: { reference: "John 12:36", href: read("John", 12) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why the verb is γίνομαι. The imperative πιστεύετε is present: believe, and keep believing. The purpose clause is ἵνα υἱοὶ φωτὸς γένησθε. γένησθε is second aorist middle subjunctive of γίνομαι: that you may become. If John had written ἦτε or ἐστέ, the sonship would be stated as a fact. γίνομαι presents it as a change to be entered. The aorist views the change as a whole.",
      },
    ],
    steps: [
      {
        title: "The command",
        body: "The imperative is present. The object is the light.",
        lines: [
          {
            form: "ὡς τὸ φῶς ἔχετε, πιστεύετε εἰς τὸ φῶς",
            sound: "hos to FOS E-khe-te pee-STYOO-e-te ice to FOS",
            gloss: "while you have the light, believe in the light", note: "ἔχετε present indicative; πιστεύετε present imperative.", href: '/lexicon/G4100',
          },
        ],
      },
      {
        title: "The becoming",
        body: "The purpose clause uses γίνομαι, not εἰμί. υἱοί is predicate.",
        lines: [
          {
            form: "ἵνα υἱοὶ φωτὸς γένησθε",
            sound: "HEE-na hwee-OY fo-TOS GHE-nay-sthe",
            gloss: "so that you may become sons of light", note: "Second aorist middle subjunctive, second plural.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why the verse uses γένησθε rather than ἐστέ." },
      { prompt: "What form is γένησθε?", answer: "Second aorist middle subjunctive: that you may become." },
      { prompt: "What would εἰμί have said instead?", answer: "It would state sonship as a fact rather than a change to be entered." },
    ],
  },
  {
    slug: "research-jn-13-19-before-it-happens",
    title: "Before it happens",
    aim: "Answer one question: what does πρὸ τοῦ γενέσθαι add to the purpose clause in John 13:19?",
    practices: ["Parse the articular infinitive", "Say what the belief rests on"],
    passage: { reference: "John 13:19", href: read("John", 13) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what the time phrase contributes. ἀπ᾽ ἄρτι λέγω ὑμῖν, from now I am telling you. πρὸ τοῦ γενέσθαι is a genitive articular infinitive: before it comes to pass. The purpose is ἵνα πιστεύσητε, aorist subjunctive: so that you may believe. The content is ὅταν γένηται ὅτι ἐγώ εἰμι. The prediction is given in advance so that the event may confirm the identification.",
      },
    ],
    steps: [
      {
        title: "The time phrase",
        body: "The infinitive is aorist, and the article makes it genitive after πρό.",
        lines: [
          {
            form: "πρὸ τοῦ γενέσθαι",
            sound: "PRO too ghe-NE-sthahee",
            gloss: "before it comes to pass", note: "Aorist middle infinitive with the genitive article.", href: '/lexicon/G1096',
          },
        ],
      },
      {
        title: "The purpose",
        body: "The subjunctive is aorist. The ὅτι clause has no predicate.",
        lines: [
          {
            form: "ἵνα πιστεύσητε ὅταν γένηται ὅτι ἐγώ εἰμι",
            sound: "HEE-na pee-STYOO-say-te HO-tan GHE-nay-tahee HO-tee e-GO ee-MEE",
            gloss: "so that you may believe when it happens that I am", note: "πιστεύσητε aorist subjunctive; γένηται second aorist subjunctive.", href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What πρὸ τοῦ γενέσθαι adds to the purpose clause." },
      { prompt: "What construction is πρὸ τοῦ γενέσθαι?", answer: "A genitive articular infinitive: before the coming to pass." },
      { prompt: "Why is the prediction given in advance?", answer: "So that when it happens the disciples may believe that he is." },
    ],
  },
  {
    slug: "research-jn-14-6-the-way",
    title: "I am the way",
    aim: "Answer one question: what does the single ἐγώ εἰμι govern in John 14:6?",
    practices: ["Count the predicate nominatives", "Parse ἔρχεται"],
    passage: { reference: "John 14:6", href: read("John", 14) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what the one εἰμι governs. Three nouns follow, each with the article: ἡ ὁδός, ἡ ἀλήθεια, ἡ ζωή. They are joined by καί, and all three are predicate nominatives of the single ἐγώ εἰμι. The second sentence is οὐδεὶς ἔρχεται πρὸς τὸν πατέρα εἰ μὴ δι᾽ ἐμοῦ. ἔρχεται is present middle, and εἰ μή means except.",
      },
    ],
    steps: [
      {
        title: "The three predicates",
        body: "One verb governs three nouns. Each has the article.",
        lines: [
          {
            form: "ἐγώ εἰμι ἡ ὁδὸς καὶ ἡ ἀλήθεια καὶ ἡ ζωή",
            sound: "e-GO ee-MEE hay ho-DOS kahee hay a-LAY-thee-a kahee hay dzo-AY",
            gloss: "I am the way and the truth and the life", note: "εἰμι present indicative; three predicate nominatives.", href: '/lexicon/G3598',
          },
        ],
      },
      {
        title: "The exclusive clause",
        body: "οὐδείς is the subject. εἰ μή introduces the exception.",
        lines: [
          {
            form: "οὐδεὶς ἔρχεται πρὸς τὸν πατέρα εἰ μὴ δι᾽ ἐμοῦ",
            sound: "oo-DICE ER-khe-tahee pros ton pa-TE-ra ee may dee e-MOO",
            gloss: "no one comes to the Father except through me", note: "ἔρχεται present middle indicative, third singular.", href: '/lexicon/G2064',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What the single ἐγώ εἰμι governs." },
      { prompt: "How many predicate nominatives follow εἰμι?", answer: "Three: ἡ ὁδός, ἡ ἀλήθεια, ἡ ζωή." },
      { prompt: "What does εἰ μή mean?", answer: "Except: no one comes except through me." },
    ],
  },
  {
    slug: "research-jn-15-8-become-disciples",
    title: "Become my disciples",
    aim: "Answer one question: why does John 15:8 use γένησθε after φέρητε?",
    practices: ["Parse φέρητε and γένησθε", "Say what the glory of the Father depends on"],
    passage: { reference: "John 15:8", href: read("John", 15) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why the second verb is γίνομαι. The main clause is ἐν τούτῳ ἐδοξάσθη ὁ πατήρ μου, aorist passive: in this the Father was glorified. The ἵνα clause has two verbs: φέρητε, present subjunctive, you may bear fruit, and γένησθε, second aorist middle subjunctive, you may become. The fruit-bearing and the becoming are both stated as purpose. γένησθε presents discipleship as a change, not a static title.",
      },
    ],
    steps: [
      {
        title: "The glory",
        body: "The aorist passive states the fact. The ἵνα clause gives the content.",
        lines: [
          {
            form: "ἐν τούτῳ ἐδοξάσθη ὁ πατήρ μου",
            sound: "en TOO-to e-do-XA-sthay ho pa-TAYR moo",
            gloss: "in this my Father was glorified", note: "Aorist passive indicative, third singular.", href: '/lexicon/G1392',
          },
        ],
      },
      {
        title: "The fruit and the becoming",
        body: "Both verbs are subjunctive. The second is from γίνομαι.",
        lines: [
          {
            form: "ἵνα καρπὸν πολὺν φέρητε",
            sound: "HEE-na kar-PON po-LOON FE-ray-te",
            gloss: "that you may bear much fruit", note: "Present active subjunctive, second plural.", href: '/lexicon/G5342',
          },
          {
            form: "καὶ γένησθε ἐμοὶ μαθηταί",
            sound: "kahee GHE-nay-sthe e-MOY ma-thay-TAHEE",
            gloss: "and become my disciples", note: "Second aorist middle subjunctive; μαθηταί predicate nominative.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why the verse uses γένησθε after φέρητε." },
      { prompt: "What form is γένησθε?", answer: "Second aorist middle subjunctive: you may become." },
      { prompt: "What is the main clause?", answer: "ἐν τούτῳ ἐδοξάσθη ὁ πατήρ μου, in this my Father was glorified." },
    ],
  },
  {
    slug: "research-jn-16-20-grief-to-joy",
    title: "Your grief will become joy",
    aim: "Answer one question: what does γενήσεται contribute to the contrast in John 16:20?",
    practices: ["Parse γενήσεται", "Contrast the futures"],
    passage: { reference: "John 16:20", href: read("John", 16) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is what γενήσεται adds. The verse sets two futures side by side: ὑμεῖς κλαύσετε καὶ θρηνήσετε, you will weep and lament, and ὁ κόσμος χαρήσεται, the world will rejoice. Then ὑμεῖς λυπηθήσεσθε, you will be grieved. The last clause is ἡ λύπη ὑμῶν εἰς χαρὰν γενήσεται. γενήσεται is future middle of γίνομαι: will become. The grief does not merely end; it becomes joy.",
      },
    ],
    steps: [
      {
        title: "The two futures",
        body: "Both verbs are future. The subjects are contrasted by ὑμεῖς and ὁ κόσμος.",
        lines: [
          {
            form: "κλαύσετε καὶ θρηνήσετε ὑμεῖς",
            sound: "KLOW-se-te kahee thray-NAY-se-te hoo-MICE",
            gloss: "you will weep and lament", note: "κλαύσετε future active; θρηνήσετε future active.", href: '/lexicon/G2799',
          },
          {
            form: "ὁ δὲ κόσμος χαρήσεται",
            sound: "ho de KO-smos kha-RAY-se-tahee",
            gloss: "but the world will rejoice", note: "χαρήσεται future indicative, passive in form.", href: '/lexicon/G5463',
          },
        ],
      },
      {
        title: "The transformation",
        body: "γενήσεται takes εἰς with the accusative of the result.",
        lines: [
          {
            form: "ἡ λύπη ὑμῶν εἰς χαρὰν γενήσεται",
            sound: "hay LOO-pay hoo-MON ice kha-RAN ghe-NAY-se-tahee",
            gloss: "your grief will become joy", note: "Future middle indicative, third singular of γίνομαι.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "What γενήσεται contributes to the contrast." },
      { prompt: "What form is γενήσεται?", answer: "Future middle indicative of γίνομαι: will become." },
      { prompt: "What does εἰς χαράν express?", answer: "The result of the change: into joy." },
    ],
  },
  {
    slug: "research-jn-16-32-not-alone",
    title: "You will leave me alone",
    aim: "Answer one question: how does the present εἰμί answer the future ἀφῆτε in John 16:32?",
    practices: ["Parse ἐλήλυθεν and εἰμί", "Say what μόνος modifies"],
    passage: { reference: "John 16:32", href: read("John", 16) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is how the two halves relate. The first half has ἔρχεται, present: an hour is coming, and ἐλήλυθεν, second perfect: has come. The ἵνα clause has σκορπισθῆτε and ἀφῆτε, both aorist subjunctive: you may be scattered and may leave me alone. The second half answers with οὐκ εἰμὶ μόνος, present: I am not alone, because the Father is with me. The present states a fact that the scattering cannot change.",
      },
    ],
    steps: [
      {
        title: "The hour",
        body: "The present and the perfect stand together. The purpose clause is aorist.",
        lines: [
          {
            form: "ἔρχεται ὥρα καὶ νῦν ἐλήλυθεν",
            sound: "ER-khe-tahee HO-ra kahee NOON e-LAY-loo-then",
            gloss: "an hour is coming and now has come", note: "ἔρχεται present; ἐλήλυθεν second perfect active.", href: '/lexicon/G2064',
          },
          {
            form: "ἵνα σκορπισθῆτε ἕκαστος εἰς τὰ ἴδια κἀμὲ μόνον ἀφῆτε",
            sound: "HEE-na skor-pee-STHAY-te HE-ka-stos ice ta EE-dee-a ka-ME MO-non a-FAY-te",
            gloss: "that you may be scattered each to his own, and leave me alone", note: "σκορπισθῆτε aorist passive subjunctive; ἀφῆτε aorist subjunctive.", href: '/lexicon/G4650',
          },
        ],
      },
      {
        title: "The answer",
        body: "The present εἰμί is the main verb. ὅτι gives the reason.",
        lines: [
          {
            form: "καὶ οὐκ εἰμὶ μόνος, ὅτι ὁ πατὴρ μετ᾽ ἐμοῦ ἐστιν",
            sound: "kahee ook ee-MEE MO-nos HO-tee ho pa-TAYR met e-MOO e-STEEN",
            gloss: "and I am not alone, because the Father is with me", note: "εἰμί and ἐστιν present indicatives; μόνος predicate adjective.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "How the present εἰμί answers the future desertion." },
      { prompt: "What tense is ἐλήλυθεν?", answer: "Second perfect: has come." },
      { prompt: "What does μόνος modify?", answer: "The implied subject, me: leave me alone." },
    ],
  },
  {
    slug: "research-jn-18-37-born-for-this",
    title: "For this I have been born",
    aim: "Answer one question: why does John 18:37 use γεγέννημαι and ἐλήλυθα together?",
    practices: ["Parse the two perfects", "Say what the ἵνα clause states"],
    passage: { reference: "John 18:37", href: read("John", 18) },
    status: 'ready',
    stageId: "research",
    notes: [
      {
        title: "The question and the evidence",
        body: "The question is why two perfects stand together. γεγέννημαι is perfect middle/passive, first singular: I have been born. ἐλήλυθα is second perfect active: I have come. Both look back on a completed act with a present standing result. The purpose is stated twice with εἰς τοῦτο, then ἵνα μαρτυρήσω τῇ ἀληθεία. μαρτυρήσω is aorist subjunctive. The verse grounds the witness in the birth and the coming.",
      },
    ],
    steps: [
      {
        title: "The two perfects",
        body: "Both verbs are first singular and perfect. εἰς τοῦτο is repeated.",
        lines: [
          {
            form: "ἐγὼ εἰς τοῦτο γεγέννημαι",
            sound: "e-GO ice TOO-to ghe-GHEN-nay-mahee",
            gloss: "for this I have been born", note: "Perfect middle/passive indicative, first singular.", href: '/lexicon/G1080',
          },
          {
            form: "καὶ εἰς τοῦτο ἐλήλυθα εἰς τὸν κόσμον",
            sound: "kahee ice TOO-to e-LAY-loo-tha ice ton KO-smon",
            gloss: "and for this I have come into the world", note: "Second perfect active indicative, first singular.", href: '/lexicon/G2064',
          },
        ],
      },
      {
        title: "The purpose",
        body: "ἵνα takes the aorist subjunctive. ἀληθεία is dative.",
        lines: [
          {
            form: "ἵνα μαρτυρήσω τῇ ἀληθείᾳ",
            sound: "HEE-na mar-too-RAY-so tay a-lay-THEE-a",
            gloss: "that I may bear witness to the truth", note: "Aorist active subjunctive, first singular.", href: '/lexicon/G3140',
          },
          {
            form: "πᾶς ὁ ὢν ἐκ τῆς ἀληθείας ἀκούει μου τῆς φωνῆς",
            sound: "PAS ho ON ek tays a-lay-THEE-as a-KOO-ee moo tays fo-NACE",
            gloss: "everyone who is of the truth hears my voice", note: "ὤν present participle of εἰμί; ἀκούει present indicative.", href: '/lexicon/G0191',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What question does this lesson answer?", answer: "Why γεγέννημαι and ἐλήλυθα stand together." },
      { prompt: "What do the two perfects share?", answer: "Completed acts with standing results: I have been born, I have come." },
      { prompt: "What does ὤν modify in the last clause?", answer: "πᾶς, everyone: everyone who is of the truth." },
    ],
  },
]
