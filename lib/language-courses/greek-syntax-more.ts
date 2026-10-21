import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

export const greekSyntaxMoreLessons: CourseLesson[] = [
  {
    slug: "syn-say-nothing-to-anyone",
    title: "Say nothing to anyone",
    aim: "Hear εἴπῃς as an aorist subjunctive of prohibition, not as the imperative.",
    practices: ["μηδὲν εἴπῃς is subjunctive", "ὕπαγε, δεῖξον, and προσένεγκε are the imperatives"],
    passage: { reference: "Mark 1:44", href: read("Mark", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The prohibition is a subjunctive",
        body: "λέγει is present in a past scene: he says to him. The English is past. ὅρα is an imperative, see to it. εἴπῃς is aorist subjunctive with μηδενί and μηδέν: say nothing to anyone. A prohibition in the aorist uses the subjunctive, not the imperative. εἴπῃς is not the main verb. The commands that follow are imperatives: ὕπαγε, δεῖξον, and προσένεγκε. Burton notes this aorist prohibition in a short clause. ἃ προσέταξεν sits inside the relative, so that verb is not one of the commands.",
      },
    ],
    steps: [
      {
        title: "Say nothing",
        body: "Read the subjunctive as the thing he must not do. It is not an imperative, and it is not the main verb.",
        lines: [
          {
            form: "ὅρα μηδενὶ μηδὲν εἴπῃς",
            sound: "HO-ra may-de-NEE may-DEN EE-pace",
            gloss: "See that you say nothing to anyone",
            note: "εἴπῃς is aorist subjunctive. ὅρα is the imperative.",
            href: "/lexicon/G2036",
          },
        ],
      },
      {
        title: "The commands that follow",
        body: "ἀλλά turns to what he must do. These three are imperatives.",
        lines: [
          {
            form: "ἀλλ᾽ ὕπαγε σεαυτὸν δεῖξον τῷ ἱερεῖ καὶ προσένεγκε",
            sound: "all HOO-pa-ghe se-ow-TON DIX-on to hee-e-REE kahee pro-SEN-eng-ke",
            gloss: "but go, show yourself to the priest and offer",
            note: "Imperatives. εἴπῃς is not one of them.",
            href: "/lexicon/G5217",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Why is εἴπῃς subjunctive rather than imperative?", answer: "A prohibition in the aorist uses μή with the subjunctive. εἴπῃς is that subjunctive: say nothing." },
      { prompt: "Which verbs are the imperatives?", answer: "ὅρα, ὕπαγε, δεῖξον, and προσένεγκε. εἴπῃς is not an imperative." },
      { prompt: "Where does προσέταξεν sit?", answer: "Inside the relative ἅ. It is not one of the commands." },
    ],
  },
  {
    slug: "syn-so-that-he-could-no-longer",
    title: "So that he could no longer enter",
    aim: "Hear ὥστε with the infinitive as the result, and αὐτὸν as the subject of that infinitive.",
    practices: ["ὥστε δύνασθαι εἰσελθεῖν is result", "ἤρξατο is the main verb of he began"],
    passage: { reference: "Mark 1:45", href: read("Mark", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Result, with the infinitive",
        body: "ἐξελθών is a participle: when he had gone out. ἤρξατο is the main verb: he began. κηρύσσειν and διαφημίζειν complete began. They are not the main verb. ὥστε with the infinitive states the result: so that he could no longer enter a town openly. δύνασθαι and εἰσελθεῖν sit inside that result. αὐτὸν is accusative because it is the subject of the infinitive. ἦν, he was outside, is the verb of the ἀλλά clause, a different finite verb.",
      },
    ],
    steps: [
      {
        title: "He began to proclaim",
        body: "The participle sets the leaving. The finite verb is he began.",
        lines: [
          {
            form: "ὁ δὲ ἐξελθὼν ἤρξατο κηρύσσειν πολλὰ καὶ διαφημίζειν τὸν λόγον",
            sound: "ho de e-xel-THON AYR-xa-to kay-ROOS-sin pol-LA kahee dee-a-fay-MEE-dzin ton LO-gon",
            gloss: "But he went out and began to talk freely about it and to spread the news",
            note: "ἤρξατο is the main verb. ἐξελθών is a participle.",
            href: "/lexicon/G757",
          },
        ],
      },
      {
        title: "The result",
        body: "ὥστε does not start a new main clause with a finite verb. The infinitives name the result.",
        lines: [
          {
            form: "ὥστε μηκέτι αὐτὸν δύνασθαι φανερῶς εἰς πόλιν εἰσελθεῖν",
            sound: "HOS-te may-KE-tee ow-TON DOO-nas-thahee fa-ne-ROCE ice PO-lin ee-sel-THIN",
            gloss: "so that he could no longer openly enter a town",
            note: "Infinitives of result. αὐτὸν is their subject.",
            href: "/lexicon/G5620",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does ὥστε with δύνασθαι and εἰσελθεῖν express?", answer: "The result: so that he could no longer enter a town openly." },
      { prompt: "Which word is the subject of δύνασθαι?", answer: "αὐτόν, accusative, the subject of the infinitive." },
      { prompt: "Which verb is the main verb of he began?", answer: "ἤρξατο. The infinitives after it, and the infinitives after ὥστε, are not that verb." },
    ],
  },
  {
    slug: "syn-where-he-was",
    title: "Where he was",
    aim: "Keep the verbs inside ὅπου from becoming the main verbs.",
    practices: ["ἦν sits inside the first ὅπου", "κατέκειτο sits inside the second ὅπου"],
    passage: { reference: "Mark 2:4", href: read("Mark", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Where is not the main clause",
        body: "ἀπεστέγασαν is aorist: they unroofed the roof. ἦν sits inside ὅπου, where he was, so it is not that main verb. χαλῶσιν is present in a past scene: they let the bed down. The English is past. κατέκειτο sits inside the second ὅπου, where the paralytic was lying, so it is not the verb of the letting down. μὴ δυνάμενοι is a participle, and προσενέγκαι is the infinitive with it. Neither is the main verb.",
      },
    ],
    steps: [
      {
        title: "Where he was",
        body: "The unroofing is the finite verb. The being is inside where.",
        lines: [
          {
            form: "ἀπεστέγασαν τὴν στέγην ὅπου ἦν",
            sound: "a-pe-STE-ga-san tayn STE-ghayn HO-poo ayn",
            gloss: "they removed the roof where he was",
            note: "ἦν is inside ὅπου. ἀπεστέγασαν is the main verb.",
            href: "/lexicon/G3699",
          },
        ],
      },
      {
        title: "Where he was lying",
        body: "χαλῶσιν is present. The story is past. The lying stays inside the second where.",
        lines: [
          {
            form: "χαλῶσιν τὸν κράβαττον ὅπου ὁ παραλυτικὸς κατέκειτο",
            sound: "kha-LO-sin ton KRA-bat-ton HO-poo ho pa-ra-loo-tee-KOS ka-TE-kee-to",
            gloss: "they let down the bed on which the paralytic lay",
            note: "κατέκειτο is inside ὅπου. χαλῶσιν is the narrative verb.",
            href: "/lexicon/G5465",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is inside the first ὅπου?", answer: "ἦν, he was. ἀπεστέγασαν is the main verb of that clause." },
      { prompt: "Which verb is inside the second ὅπου?", answer: "κατέκειτο, he was lying. χαλῶσιν is the verb of they let the bed down." },
      { prompt: "What tense is χαλῶσιν, and what is the English sense?", answer: "Present. The English is past: they let the bed down." },
    ],
  },
  {
    slug: "syn-can-the-wedding-guests-fast",
    title: "Can the wedding guests fast",
    aim: "Hear μή on the question as expecting the answer no, and keep ἐστιν inside the relative.",
    practices: ["μὴ δύνανται expects no", "ἐστιν sits inside ἐν ᾧ"],
    passage: { reference: "Mark 2:19", href: read("Mark", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "A question that expects no",
        body: "εἶπεν is the narrative verb. μὴ δύνανται is the question, and μή marks it as expecting no. δύνανται is the verb of the question. νηστεύειν is the infinitive with can. It is not the main verb. ἐστιν sits inside the relative ἐν ᾧ, while the bridegroom is with them, so it is not the verb of the question. The next sentence drops the μή: ὅσον χρόνον ἔχουσιν, as long as they have him, οὐ δύνανται νηστεύειν. That one is a statement. ὅσον χρόνον is accusative, the length of time.",
      },
    ],
    steps: [
      {
        title: "Can they fast?",
        body: "μή on a question looks for no. The relative’s verb stays inside the relative.",
        lines: [
          {
            form: "μὴ δύνανται οἱ υἱοὶ τοῦ νυμφῶνος ἐν ᾧ ὁ νυμφίος μετ᾽ αὐτῶν ἐστιν νηστεύειν",
            sound: "may DOO-nan-tahee hoy hwee-OY too noom-FO-nos en ho ho noom-FEE-os met ow-TON es-TIN nays-TYOO-in",
            gloss: "Can the wedding guests fast while the bridegroom is with them?",
            note: "μή expects no. ἐστιν is inside ἐν ᾧ.",
            href: "/lexicon/G1410",
          },
        ],
      },
      {
        title: "As long as they have him",
        body: "This sentence is not a μή question. It states the same limit.",
        lines: [
          {
            form: "ὅσον χρόνον ἔχουσιν τὸν νυμφίον μετ᾽ αὐτῶν οὐ δύνανται νηστεύειν",
            sound: "HO-son KHRO-non E-khoo-sin ton noom-FEE-on met ow-TON oo DOO-nan-tahee nays-TYOO-in",
            gloss: "As long as they have the bridegroom with them, they cannot fast",
            note: "A statement. ὅσον χρόνον is accusative of time.",
            href: "/lexicon/G3745",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does μή do on μὴ δύνανται?", answer: "It marks a question that expects the answer no." },
      { prompt: "Where does ἐστιν sit?", answer: "Inside the relative ἐν ᾧ. It is not the verb of the question." },
      { prompt: "What is νηστεύειν?", answer: "The infinitive with δύνανται. It is not the main verb." },
    ],
  },
  {
    slug: "syn-is-it-lawful-on-the-sabbath",
    title: "Is it lawful on the Sabbath",
    aim: "Hear ἔξεστιν as the verb of the question, and the infinitives as what is lawful.",
    practices: ["ἔξεστιν carries the question", "The infinitives are not the main verb"],
    passage: { reference: "Mark 3:4", href: read("Mark", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Lawful, and then the infinitive",
        body: "λέγει is present in a past scene. ἔξεστιν is the verb of the question: is it lawful. ποιῆσαι, κακοποιῆσαι, σῶσαι, and ἀποκτεῖναι are infinitives. They name the deeds. They are not the main verb. τοῖς σάββασιν is dative, on the Sabbath. οἱ δὲ ἐσιώπων is a new clause. Its verb is imperfect: they were silent. The grave on δέ is an acute that softened because ἐσιώπων follows.",
      },
    ],
    steps: [
      {
        title: "Is it lawful?",
        body: "The infinitives tell which deeds the question is about.",
        lines: [
          {
            form: "ἔξεστιν τοῖς σάββασιν ἀγαθὸν ποιῆσαι ἢ κακοποιῆσαι",
            sound: "EX-es-tin toice SAB-ba-sin a-ga-THON poy-AY-sahee ay ka-ko-poy-AY-sahee",
            gloss: "Is it lawful on the Sabbath to do good or to do harm",
            note: "ἔξεστιν is the verb. The infinitives are not.",
            href: "/lexicon/G1832",
          },
        ],
      },
      {
        title: "To save or to kill",
        body: "The same question continues. Then a new clause says they were silent.",
        lines: [
          {
            form: "ψυχὴν σῶσαι ἢ ἀποκτεῖναι οἱ δὲ ἐσιώπων",
            sound: "psoo-KHAYN SO-sahee ay a-pok-TEE-nahee hoy de e-see-O-pon",
            gloss: "to save life or to kill? But they were silent",
            note: "σῶσαι and ἀποκτεῖναι are infinitives. ἐσιώπων is imperfect.",
            href: "/lexicon/G4982",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which word is the verb of the question?", answer: "ἔξεστιν, is it lawful." },
      { prompt: "What are ποιῆσαι, σῶσαι, and ἀποκτεῖναι?", answer: "Infinitives. They name the deeds. They are not the main verb." },
      { prompt: "What tense is ἐσιώπων?", answer: "Imperfect: they were silent. It is the verb of the next clause." },
    ],
  },
  {
    slug: "syn-whenever-they-saw-him",
    title: "Whenever they saw him",
    aim: "Keep ἐθεώρουν inside ὅταν, and hear the imperfects as what they would do.",
    practices: ["ἐθεώρουν is inside ὅταν", "προσέπιπτον and ἔκραζον are the main verbs"],
    passage: { reference: "Mark 3:11", href: read("Mark", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Whenever is not the main verb",
        body: "ὅταν αὐτὸν ἐθεώρουν means whenever they saw him. ἐθεώρουν is imperfect, and it sits inside ὅταν, so it is not the main verb. προσέπιπτον and ἔκραζον are the main verbs, also imperfect: they would fall down before him and cry out. The English is past. λέγοντες is a participle. In the cry, εἶ sits inside ὅτι, so it is not one of those main verbs.",
      },
    ],
    steps: [
      {
        title: "Whenever they saw him",
        body: "The seeing is the circumstance. It does not carry the sentence.",
        lines: [
          {
            form: "τὰ πνεύματα τὰ ἀκάθαρτα ὅταν αὐτὸν ἐθεώρουν",
            sound: "ta PNYOO-ma-ta ta a-KA-thar-ta HO-tan ow-TON e-the-O-roon",
            gloss: "the unclean spirits, whenever they saw him",
            note: "ἐθεώρουν is inside ὅταν.",
            href: "/lexicon/G3752",
          },
        ],
      },
      {
        title: "They fell down and cried out",
        body: "These imperfects are the main verbs. They tell what happened whenever the spirits saw him.",
        lines: [
          {
            form: "προσέπιπτον αὐτῷ καὶ ἔκραζον",
            sound: "pro-SE-pip-ton ow-TO kahee E-kra-dzon",
            gloss: "they fell down before him and cried out",
            note: "Main verbs. Imperfect, in a past scene.",
            href: "/lexicon/G4363",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does ἐθεώρουν sit?", answer: "Inside ὅταν. It is not the main verb." },
      { prompt: "Which verbs are the main verbs?", answer: "προσέπιπτον and ἔκραζον." },
      { prompt: "Where does εἶ in the cry sit?", answer: "Inside ὅτι. It is not the main verb." },
    ],
  },
  {
    slug: "syn-whoever-blasphemes-the-spirit",
    title: "Whoever blasphemes the Spirit",
    aim: "Keep βλασφημήσῃ inside ὃς ἄν, and hear οὐκ ἔχει as the main verb.",
    practices: ["The subjunctive is inside the relative", "οὐκ ἔχει carries the sentence"],
    passage: { reference: "Mark 3:29", href: read("Mark", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The relative does not take the sentence",
        body: "ὃς δ᾽ ἂν βλασφημήσῃ is whoever blasphemes. βλασφημήσῃ is aorist subjunctive inside the relative, so it is not the main verb. οὐκ ἔχει ἄφεσιν is the main clause: he never has forgiveness. ἔχει is present. The English will is the sense of εἰς τὸν αἰῶνα, into the age. ἐστιν is the verb of the ἀλλά clause: he is guilty. The grave on δ᾽ is a softened acute.",
      },
    ],
    steps: [
      {
        title: "Whoever blasphemes",
        body: "The subjunctive draws the person. It does not assert the guilt.",
        lines: [
          {
            form: "ὃς δ᾽ ἂν βλασφημήσῃ εἰς τὸ πνεῦμα τὸ ἅγιον",
            sound: "hos d an blas-fay-MAY-say ays to PNYOO-ma to HA-gi-on",
            gloss: "but whoever blasphemes against the Holy Spirit",
            note: "βλασφημήσῃ is inside ὃς ἄν.",
            href: "/lexicon/G987",
          },
        ],
      },
      {
        title: "He does not have forgiveness",
        body: "This is the main clause. The present states a lasting fact.",
        lines: [
          {
            form: "οὐκ ἔχει ἄφεσιν εἰς τὸν αἰῶνα",
            sound: "ook E-khee A-fe-sin ice ton ahee-O-na",
            gloss: "never has forgiveness",
            note: "ἔχει is the main verb.",
            href: "/lexicon/G2192",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb?", answer: "ἔχει. He does not have forgiveness." },
      { prompt: "Where does βλασφημήσῃ sit?", answer: "Inside ὃς ἄν. It is not the main verb." },
      { prompt: "What is the verb of but he is guilty?", answer: "ἐστιν, in ἀλλ᾽ ἔνοχός ἐστιν." },
    ],
  },
  {
    slug: "syn-asleep-on-the-cushion",
    title: "Asleep on the cushion",
    aim: "Hear ἦν καθεύδων as one idea, he was asleep, not as two main verbs.",
    practices: ["καθεύδων is a participle with ἦν", "ἐγείρουσιν and λέγουσιν are a new clause"],
    passage: { reference: "Mark 4:38", href: read("Mark", 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Was, and the participle",
        body: "ἦν is the finite verb: he was. καθεύδων is a participle: sleeping. Together they say he was in the stern, asleep on the cushion. The participle is not a second main verb. Robertson notes this as a periphrastic imperfect. ἐγείρουσιν and λέγουσιν are present in a past scene: they woke him and said. Those are finite verbs of the next clause. ἀπολλύμεθα sits inside ὅτι, that we are perishing, so it is not the verb of they said.",
      },
    ],
    steps: [
      {
        title: "He was asleep",
        body: "Read ἦν and the participle as one picture. The words between them tell where.",
        lines: [
          {
            form: "καὶ αὐτὸς ἦν ἐν τῇ πρύμνῃ ἐπὶ τὸ προσκεφάλαιον καθεύδων",
            sound: "kahee ow-TOS ayn en tay PROOM-nay e-PEE to pros-ke-FA-lahee-on ka-THYOO-don",
            gloss: "And he was in the stern, asleep on the cushion",
            note: "ἦν is the finite verb. καθεύδων is a participle.",
            href: "/lexicon/G2518",
          },
        ],
      },
      {
        title: "They woke him",
        body: "A new clause. The verbs are present. The story is past.",
        lines: [
          {
            form: "καὶ ἐγείρουσιν αὐτὸν καὶ λέγουσιν αὐτῷ",
            sound: "kahee e-GHEE-roo-sin ow-TON kahee LE-goo-sin ow-TO",
            gloss: "And they woke him and said to him",
            note: "Finite verbs of the next clause, present in a past scene.",
            href: "/lexicon/G1453",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is καθεύδων?", answer: "A participle, sleeping. It is not a second main verb. ἦν is the finite verb." },
      { prompt: "Which verbs belong to they woke him and said?", answer: "ἐγείρουσιν and λέγουσιν. They are present. The English is past." },
      { prompt: "Where does ἀπολλύμεθα sit?", answer: "Inside ὅτι. It is not the verb of λέγουσιν." },
    ],
  },
  {
    slug: "syn-if-i-touch-even-his-garments",
    title: "If I touch even his garments",
    aim: "Keep ἅψωμαι inside ἐάν, and hear σωθήσομαι as the verb of what she says.",
    practices: ["The verb inside ἐάν is not the main verb of the saying", "ἔλεγεν is the narrative verb"],
    passage: { reference: "Mark 5:28", href: read("Mark", 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The if is not the promise",
        body: "ἔλεγεν is imperfect: she was saying. The English is she said. ὅτι introduces her words. Inside those words, ἅψωμαι sits inside ἐάν, if I touch, so it is not the verb of the promise. κἄν means even. σωθήσομαι is future, the main verb of what she says: I will be made well. τῶν ἱματίων is genitive with touch.",
      },
    ],
    steps: [
      {
        title: "She was saying",
        body: "The narrative verb is imperfect. The ὅτι gives her words.",
        lines: [
          {
            form: "ἔλεγεν γὰρ ὅτι ἐὰν ἅψωμαι",
            sound: "E-le-ghen gar HO-tee e-AN HAPS-o-mahee",
            gloss: "For she said, If I touch",
            note: "ἔλεγεν is the narrative verb. ἅψωμαι is inside ἐάν.",
            href: "/lexicon/G3004",
          },
        ],
      },
      {
        title: "I will be made well",
        body: "This future is the main verb of her sentence. The touch stays in the if.",
        lines: [
          {
            form: "κἂν τῶν ἱματίων αὐτοῦ σωθήσομαι",
            sound: "kan ton hee-ma-TEE-on ow-TOO so-THAY-so-mahee",
            gloss: "even his garments, I will be made well",
            note: "σωθήσομαι is the verb of the saying. κἄν means even.",
            href: "/lexicon/G4982",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the narrative verb?", answer: "ἔλεγεν, imperfect, she was saying." },
      { prompt: "Where does ἅψωμαι sit?", answer: "Inside ἐάν. It is not the main verb of what she says." },
      { prompt: "Which verb is the main verb of her promise?", answer: "σωθήσομαι, I will be made well." },
    ],
  },
  {
    slug: "syn-not-dead-but-sleeping",
    title: "Not dead but sleeping",
    aim: "Hear the aorist ἀπέθανεν beside the present καθεύδει, and keep the English sense.",
    practices: ["ἀπέθανεν is aorist", "καθεύδει is present"],
    passage: { reference: "Mark 5:39", href: read("Mark", 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Two tenses, one contrast",
        body: "εἰσελθών is a participle: when he had entered. λέγει is present in a past scene: he says. The child is named, and then two verbs contrast. ἀπέθανεν is aorist: she did not die. καθεύδει is present: she is sleeping. The English is, the child is not dead but sleeping. ἀλλά joins the contrast. Neither verb sits inside ὅτι or ἵνα.",
      },
    ],
    steps: [
      {
        title: "He says",
        body: "The participle sets the entering. The saying is present.",
        lines: [
          {
            form: "εἰσελθὼν λέγει αὐτοῖς",
            sound: "ee-sel-THON LE-ghee ow-TOICE",
            gloss: "when he had entered, he said to them",
            note: "λέγει is present. εἰσελθών is a participle.",
            href: "/lexicon/G3004",
          },
        ],
      },
      {
        title: "Not dead, but sleeping",
        body: "Name the Greek tenses. Keep the English sense.",
        lines: [
          {
            form: "τὸ παιδίον οὐκ ἀπέθανεν ἀλλὰ καθεύδει",
            sound: "to pahee-DEE-on ook a-PE-tha-nen al-LA ka-THYOO-dee",
            gloss: "The child is not dead but sleeping",
            note: "ἀπέθανεν is aorist. καθεύδει is present.",
            href: "/lexicon/G599",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is ἀπέθανεν?", answer: "Aorist. The English sense is, she is not dead." },
      { prompt: "What tense is καθεύδει?", answer: "Present: she is sleeping." },
      { prompt: "What is εἰσελθών?", answer: "A participle, when he had entered. λέγει is the narrative verb." },
    ],
  },
  {
    slug: "syn-they-thought-it-was-a-ghost",
    title: "They thought it was a ghost",
    aim: "Keep ἐστιν inside ὅτι, and name the Greek present beside the English past.",
    practices: ["ἔδοξαν is the main verb", "ἐστιν sits inside ὅτι"],
    passage: { reference: "Mark 6:49", href: read("Mark", 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "They thought that it is",
        body: "ἰδόντες is a participle: when they saw. περιπατοῦντα is a participle agreeing with αὐτόν, walking. ἔδοξαν is the main verb, aorist: they thought. ἐστιν sits inside ὅτι, so it is not the main verb. It is present: that it is a ghost. The English is, they thought it was a ghost. Keep that sense, and name the Greek present.",
      },
    ],
    steps: [
      {
        title: "When they saw him walking",
        body: "The participles set the scene. They are not the main verb.",
        lines: [
          {
            form: "ἰδόντες αὐτὸν ἐπὶ τῆς θαλάσσης περιπατοῦντα",
            sound: "ee-DON-tes ow-TON e-PEE tays tha-LAS-sace pe-ree-pa-TOON-ta",
            gloss: "when they saw him walking on the sea",
            note: "Both words are participles.",
            href: "/lexicon/G1492",
          },
        ],
      },
      {
        title: "They thought that it is a ghost",
        body: "The thinking is the finite verb. The being stays inside that.",
        lines: [
          {
            form: "ἔδοξαν ὅτι φάντασμά ἐστιν",
            sound: "E-dox-an HO-tee FAN-tas-ma ES-tin",
            gloss: "they thought it was a ghost",
            note: "ἐστιν is present, inside ὅτι. ἔδοξαν is the main verb.",
            href: "/lexicon/G1380",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb?", answer: "ἔδοξαν, they thought." },
      { prompt: "Where does ἐστιν sit, and what tense is it?", answer: "Inside ὅτι. It is present. The English is was." },
      { prompt: "What is ἰδόντες?", answer: "A participle, when they saw. It is not the main verb." },
    ],
  },
  {
    slug: "syn-you-leave-the-commandment",
    title: "You leave the commandment",
    aim: "Hear ἀφέντες as a participle, and κρατεῖτε as the imperative.",
    practices: ["Leaving is a participle", "κρατεῖτε is the main verb"],
    passage: { reference: "Mark 7:8", href: read("Mark", 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The participle and the command",
        body: "ἀφέντες is an aorist participle: leaving the commandment of God. It is not a finite verb. κρατεῖτε is present imperative, the main verb: hold to the tradition of men. The English makes both finite, you leave and you hold. Keep that sense. The Greek puts the leaving in the participle and the holding in the imperative.",
      },
    ],
    steps: [
      {
        title: "Leaving the commandment",
        body: "The participle tells what they do as they hold the tradition. It is not the finite verb.",
        lines: [
          {
            form: "Ἀφέντες τὴν ἐντολὴν τοῦ θεοῦ",
            sound: "a-FEN-tes tayn en-to-LAYN too the-OO",
            gloss: "You leave the commandment of God",
            note: "ἀφέντες is a participle.",
            href: "/lexicon/G863",
          },
        ],
      },
      {
        title: "You hold the tradition",
        body: "This imperative is the main verb.",
        lines: [
          {
            form: "κρατεῖτε τὴν παράδοσιν τῶν ἀνθρώπων",
            sound: "kra-TEE-te tayn pa-RA-do-sin ton an-THRO-pon",
            gloss: "and hold to the tradition of men",
            note: "κρατεῖτε is present imperative.",
            href: "/lexicon/G2902",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is ἀφέντες?", answer: "An aorist participle, leaving. It is not a finite verb." },
      { prompt: "Which word is the main verb?", answer: "κρατεῖτε, hold." },
      { prompt: "How does the English say the line?", answer: "You leave the commandment of God and hold to the tradition of men." },
    ],
  },
  {
    slug: "syn-even-the-dogs",
    title: "Even the dogs",
    aim: "Hear this καί as even, and ἐσθίουσιν as the main verb.",
    practices: ["καί here means even", "ἐσθίουσιν carries her answer"],
    passage: { reference: "Mark 7:28", href: read("Mark", 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "And, or even",
        body: "ἀπεκρίθη is aorist: she answered. λέγει is present in a past scene: she says. The καί between those two verbs simply joins them. The next καί, before τὰ κυνάρια, means even: even the dogs. κύριε is vocative. ἐσθίουσιν is the main verb of her answer: they eat. ὑποκάτω takes the genitive τῆς τραπέζης, under the table. The grave on δέ in ἡ δέ is an acute that softened because ἀπεκρίθη follows.",
      },
    ],
    steps: [
      {
        title: "She answered and says",
        body: "One καί joins the two narrative verbs. λέγει is present.",
        lines: [
          {
            form: "ἡ δὲ ἀπεκρίθη καὶ λέγει",
            sound: "hay de a-pe-KREE-thay kahee LE-ghee",
            gloss: "But she answered and said",
            note: "ἀπεκρίθη is aorist. λέγει is present. This καί means and.",
            href: "/lexicon/G611",
          },
        ],
      },
      {
        title: "Even the dogs eat",
        body: "This καί is not a new sentence. It means even.",
        lines: [
          {
            form: "κύριε καὶ τὰ κυνάρια ὑποκάτω τῆς τραπέζης ἐσθίουσιν",
            sound: "KOO-ree-e kahee ta koo-NA-ree-a hoo-po-KA-to tays tra-PE-dzace es-THEE-oo-sin",
            gloss: "Yes, Lord; yet even the dogs under the table eat",
            note: "This καί means even. ἐσθίουσιν is the main verb.",
            href: "/lexicon/G2068",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the καί before τὰ κυνάρια mean?", answer: "Even. Even the dogs." },
      { prompt: "Which word is the main verb of her answer?", answer: "ἐσθίουσιν, they eat." },
      { prompt: "What case follows ὑποκάτω?", answer: "The genitive: τῆς τραπέζης, under the table." },
    ],
  },
  {
    slug: "syn-if-a-sign-will-be-given",
    title: "If a sign will be given",
    aim: "Hear εἰ with the future, and no second clause, as a refusal.",
    practices: ["There is no apodosis", "δοθήσεται is future passive"],
    passage: { reference: "Mark 8:12", href: read("Mark", 8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "A refusal shaped as if",
        body: "ἀναστενάξας is a participle: sighing. λέγει is present in a past scene. The question τί ζητεῖ has ζητεῖ as its verb. Then he says εἰ δοθήσεται τῇ γενεᾷ ταύτῃ σημεῖον. There is no second clause. δοθήσεται is future passive, and it sits inside εἰ. Burton notes this εἰ with the future as a strong refusal, in the shape of a Hebrew oath. The English is, no sign will be given to this generation. Keep that sense.",
      },
    ],
    steps: [
      {
        title: "He says",
        body: "The sigh is a participle. The saying is the narrative verb.",
        lines: [
          {
            form: "ἀναστενάξας τῷ πνεύματι αὐτοῦ λέγει",
            sound: "a-na-ste-NAX-as to PNYOO-ma-tee ow-TOO LE-ghee",
            gloss: "he sighed deeply in his spirit and said",
            note: "λέγει is the narrative verb. ἀναστενάξας is a participle.",
            href: "/lexicon/G3004",
          },
        ],
      },
      {
        title: "If a sign will be given",
        body: "Do not wait for a then. The εἰ with the future is the refusal.",
        lines: [
          {
            form: "εἰ δοθήσεται τῇ γενεᾷ ταύτῃ σημεῖον",
            sound: "ee do-THAY-se-tahee tay ghe-ne-A TOW-tay say-MEE-on",
            gloss: "no sign will be given to this generation",
            note: "Future passive inside εἰ. No second clause.",
            href: "/lexicon/G1325",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is missing after εἰ δοθήσεται?", answer: "A second clause. The εἰ with the future is itself the refusal." },
      { prompt: "What tense is δοθήσεται?", answer: "Future passive. The English is, no sign will be given." },
      { prompt: "Which word is the narrative verb?", answer: "λέγει. ἀναστενάξας is a participle." },
    ],
  },
  {
    slug: "syn-if-anyone-would-come-after-me",
    title: "If anyone would come after me",
    aim: "Keep θέλει inside εἰ, and hear the imperatives as the command.",
    practices: ["The verb inside εἰ is not the command", "ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω are imperatives"],
    passage: { reference: "Mark 8:34", href: read("Mark", 8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The if, then the command",
        body: "προσκαλεσάμενος is a participle: calling the crowd. εἶπεν is the narrative verb. εἴ τις θέλει is if anyone wants. θέλει sits inside εἰ, so it is not the main verb of the command. ἀκολουθεῖν is the infinitive with θέλει, to come after me. It is not the main verb. ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω are aorist imperatives: let him deny himself, take up his cross, and follow me. Those carry the command.",
      },
    ],
    steps: [
      {
        title: "If anyone wants",
        body: "The wanting stays in the if. The infinitive completes it.",
        lines: [
          {
            form: "εἴ τις θέλει ὀπίσω μου ἀκολουθεῖν",
            sound: "ee tis THE-lee o-PEE-so moo a-ko-loo-THIN",
            gloss: "If anyone would come after me",
            note: "θέλει is inside εἰ. ἀκολουθεῖν is an infinitive.",
            href: "/lexicon/G2309",
          },
        ],
      },
      {
        title: "Let him deny himself",
        body: "The imperatives are the command. They do not sit inside the if.",
        lines: [
          {
            form: "ἀπαρνησάσθω ἑαυτὸν καὶ ἀράτω τὸν σταυρὸν αὐτοῦ καὶ ἀκολουθείτω μοι",
            sound: "a-par-nay-SAS-tho he-ow-TON kahee a-RA-to ton stow-RON ow-TOO kahee a-ko-loo-THEE-to moy",
            gloss: "let him deny himself and take up his cross and follow me",
            note: "Three imperatives. These are the main verbs of the command.",
            href: "/lexicon/G533",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does θέλει sit?", answer: "Inside εἰ. It is not the verb of the command." },
      { prompt: "What is ἀκολουθεῖν?", answer: "The infinitive with θέλει. It is not an imperative." },
      { prompt: "Which words are the imperatives?", answer: "ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω." },
    ],
  },
  {
    slug: "syn-what-does-it-profit",
    title: "What does it profit a man",
    aim: "Hear ὠφελεῖ as the verb of the question, and the infinitives as the gaining and the losing.",
    practices: ["ὠφελεῖ carries the question", "κερδῆσαι and ζημιωθῆναι are infinitives"],
    passage: { reference: "Mark 8:36", href: read("Mark", 8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The question’s verb is profit",
        body: "τί γὰρ ὠφελεῖ is the question: for what does it profit. ὠφελεῖ is the main verb. ἄνθρωπον is accusative, a man. κερδῆσαι and ζημιωθῆναι are infinitives: to gain the whole world and to forfeit his life. They are not main verbs. γάρ is postpositive. It comes second, and it explains.",
      },
    ],
    steps: [
      {
        title: "What does it profit",
        body: "The profit is the finite verb. The gaining is an infinitive.",
        lines: [
          {
            form: "τί γὰρ ὠφελεῖ ἄνθρωπον κερδῆσαι τὸν κόσμον ὅλον",
            sound: "tee gar o-fe-LEE AN-thro-pon ker-DAY-sahee ton KOS-mon HO-lon",
            gloss: "For what does it profit a man to gain the whole world",
            note: "ὠφελεῖ is the main verb. κερδῆσαι is an infinitive.",
            href: "/lexicon/G5623",
          },
        ],
      },
      {
        title: "And forfeit his life",
        body: "The second infinitive is joined by καί. It is still not a finite verb.",
        lines: [
          {
            form: "καὶ ζημιωθῆναι τὴν ψυχὴν αὐτοῦ",
            sound: "kahee dzay-mee-o-THAY-nahee tayn psoo-KHAYN ow-TOO",
            gloss: "and forfeit his soul",
            note: "ζημιωθῆναι is an infinitive.",
            href: "/lexicon/G2210",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which word is the verb of the question?", answer: "ὠφελεῖ, it profits." },
      { prompt: "What are κερδῆσαι and ζημιωθῆναι?", answer: "Infinitives: to gain, and to forfeit. They are not main verbs." },
      { prompt: "Where does γάρ stand?", answer: "Second. It is postpositive." },
    ],
  },
  {
    slug: "syn-they-will-not-taste-death",
    title: "They will not taste death",
    aim: "Keep γεύσωνται inside the relative, and hear οὐ μή as a strong will not.",
    practices: ["The strong negation sits inside οἵτινες", "εἰσίν is the verb inside the ὅτι"],
    passage: { reference: "Mark 9:1", href: read("Mark", 9) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Will not, inside the relative",
        body: "ἔλεγεν is the narrative verb, imperfect: he was saying. λέγω is I say, and ὅτι gives what he says. Inside that ὅτι, εἰσίν is the verb: there are some of those standing here. οἵτινες οὐ μὴ γεύσωνται is the relative. γεύσωνται is aorist subjunctive inside the relative, so it is not the main verb. οὐ μή with that subjunctive is a strong they will not. θανάτου is genitive with taste. ἴδωσιν sits inside ἕως ἄν, until they see, so it is not the main verb either. ἐληλυθυῖαν is a participle, having come, not a finite verb.",
      },
    ],
    steps: [
      {
        title: "There are some",
        body: "This is the verb inside the ὅτι. The narrative verb is ἔλεγεν.",
        lines: [
          {
            form: "ἔλεγεν αὐτοῖς ἀμὴν λέγω ὑμῖν ὅτι εἰσίν τινες ὧδε τῶν ἑστηκότων",
            sound: "E-le-ghen ow-TOICE a-MAYN LE-go hoo-MIN HO-tee ee-SIN TEE-nes HO-de ton he-stay-KO-ton",
            gloss: "And he said to them, Truly, I say to you, there are some standing here",
            note: "εἰσίν is inside ὅτι. τῶν ἑστηκότων is a participle.",
            href: "/lexicon/G1510",
          },
        ],
      },
      {
        title: "Who will not taste death",
        body: "The strong negation belongs to the relative. Taste takes the genitive.",
        lines: [
          {
            form: "οἵτινες οὐ μὴ γεύσωνται θανάτου",
            sound: "HOY-tee-nes oo may GHYOO-son-tahee tha-NA-too",
            gloss: "who will not taste death",
            note: "γεύσωνται is inside οἵτινες. οὐ μή with the aorist subjunctive.",
            href: "/lexicon/G1089",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does γεύσωνται sit?", answer: "Inside the relative οἵτινες. It is not the main verb." },
      { prompt: "What does οὐ μή with the aorist subjunctive mean here?", answer: "A strong they will not. The English is will not taste death." },
      { prompt: "Which verb is inside the ὅτι of I say?", answer: "εἰσίν, there are. ἔλεγεν is the narrative verb." },
    ],
  },
  {
    slug: "syn-if-you-can",
    title: "If you can",
    aim: "Hear the article τό turn εἰ δύνῃ into a thing he names, not into the main verb.",
    practices: ["δύνῃ sits inside the quoted εἰ", "The next line has no finite verb"],
    passage: { reference: "Mark 9:23", href: read("Mark", 9) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The words if you can, as a noun",
        body: "εἶπεν is the narrative verb. τὸ εἰ δύνῃ puts the article on the words if you can. δύνῃ sits inside that εἰ, so it is not the main verb. The article makes the phrase a thing he picks up. πάντα δυνατὰ τῷ πιστεύοντι has no finite verb: all things are possible for the one who believes. τῷ πιστεύοντι is an articular participle, dative, for the one who believes. It is not a finite verb.",
      },
    ],
    steps: [
      {
        title: "The if you can",
        body: "Read the article as making a noun of the quoted words.",
        lines: [
          {
            form: "εἶπεν αὐτῷ τὸ εἰ δύνῃ",
            sound: "EE-pen ow-TO to ee DOO-nay",
            gloss: "he said to him, If you can",
            note: "δύνῃ is inside εἰ. εἶπεν is the narrative verb.",
            href: "/lexicon/G1410",
          },
        ],
      },
      {
        title: "All things are possible",
        body: "No finite verb is written. The participle names the person.",
        lines: [
          {
            form: "πάντα δυνατὰ τῷ πιστεύοντι",
            sound: "PAN-ta doo-na-TA to pis-TYOO-on-tee",
            gloss: "All things are possible for one who believes",
            note: "No finite verb. τῷ πιστεύοντι is a participle.",
            href: "/lexicon/G4100",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the article τό do to εἰ δύνῃ?", answer: "It makes the words if you can a thing he names." },
      { prompt: "Is δύνῃ the main verb?", answer: "No. It sits inside εἰ. εἶπεν is the narrative verb." },
      { prompt: "What is τῷ πιστεύοντι?", answer: "An articular participle, dative: for the one who believes. The line has no finite verb." },
    ],
  },
  {
    slug: "syn-let-the-children-come",
    title: "Let the children come",
    aim: "Hear ἔρχεσθαι as what ἄφετε allows, not as a purpose clause.",
    practices: ["ἄφετε with the infinitive means let", "The infinitive is not ἵνα and not the main verb"],
    passage: { reference: "Mark 10:14", href: read("Mark", 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Allow, and the infinitive",
        body: "ἰδών is a participle: when he saw. ἠγανάκτησεν is the narrative verb: he was indignant. ἄφετε is aorist imperative: let, allow. ἔρχεσθαι is the infinitive of what he allows: the children to come to him. It is not ἵνα, and it is not in order that. τὰ παιδία is accusative, the subject of the infinitive. μὴ κωλύετε is a separate prohibition, present imperative: do not hinder them. In the γάρ clause, ἐστίν is the verb, and τῶν τοιούτων is genitive: of such is the kingdom.",
      },
    ],
    steps: [
      {
        title: "Let the children come",
        body: "The infinitive tells what to allow. It does not tell the purpose of the indignation.",
        lines: [
          {
            form: "ἄφετε τὰ παιδία ἔρχεσθαι πρός με",
            sound: "A-fe-te ta pahee-DEE-a ER-khes-thahee pros me",
            gloss: "Let the children come to me",
            note: "Content of allow. τὰ παιδία is the subject of the infinitive.",
            href: "/lexicon/G863",
          },
        ],
      },
      {
        title: "Do not hinder them",
        body: "A second command, this one a present prohibition.",
        lines: [
          {
            form: "μὴ κωλύετε αὐτά",
            sound: "may ko-LOO-e-te ow-TA",
            gloss: "do not hinder them",
            note: "Present imperative with μή.",
            href: "/lexicon/G2967",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does ἔρχεσθαι express after ἄφετε?", answer: "What he allows: that the children come. Not a purpose, and not ἵνα." },
      { prompt: "What case is τὰ παιδία, and why?", answer: "Accusative. It is the subject of the infinitive ἔρχεσθαι." },
      { prompt: "Which verb is the narrative verb before the command?", answer: "ἠγανάκτησεν. ἰδών is a participle." },
    ],
  },
  {
    slug: "syn-with-man-it-is-impossible",
    title: "With man it is impossible",
    aim: "Hear a line with no finite verb, and παρά with the dative as with.",
    practices: ["No finite verb is written", "παρὰ ἀνθρώποις is dative"],
    passage: { reference: "Mark 10:27", href: read("Mark", 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "With, and no written verb",
        body: "ἐμβλέψας is a participle: looking at them. λέγει is present in a past scene. παρὰ ἀνθρώποις ἀδύνατον has no finite verb: with man it is impossible. παρά with the dative means with. ἀλλ᾽ οὐ παρὰ θεῷ continues the same shape: but not with God. πάντα γὰρ δυνατὰ παρὰ τῷ θεῷ also writes no finite verb: for all things are possible with God. The English supplies is. The Greek lets the case and the adjective do that work.",
      },
    ],
    steps: [
      {
        title: "With man",
        body: "Read the dative after παρά as with whom. Do not look for a written is.",
        lines: [
          {
            form: "λέγει παρὰ ἀνθρώποις ἀδύνατον ἀλλ᾽ οὐ παρὰ θεῷ",
            sound: "LE-ghee pa-RA an-THRO-poice a-DOO-na-ton al oo pa-RA the-O",
            gloss: "he said, With man it is impossible, but not with God",
            note: "No finite verb in the saying. παρά takes the dative.",
            href: "/lexicon/G3844",
          },
        ],
      },
      {
        title: "All things are possible",
        body: "γάρ explains. Again the verb is not written.",
        lines: [
          {
            form: "πάντα γὰρ δυνατὰ παρὰ τῷ θεῷ",
            sound: "PAN-ta gar doo-na-TA pa-RA to the-O",
            gloss: "For all things are possible with God",
            note: "No finite verb. παρὰ τῷ θεῷ is dative.",
            href: "/lexicon/G1415",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What case follows παρά here?", answer: "The dative: with man, with God." },
      { prompt: "Where is the verb is in the Greek?", answer: "It is not written. The line is an adjective and the dative." },
      { prompt: "What is ἐμβλέψας?", answer: "A participle. λέγει is the narrative verb, present in a past scene." },
    ],
  },
  {
    slug: "syn-not-to-be-served",
    title: "Not to be served, but to serve",
    aim: "Hear the infinitives after ἦλθεν as the purpose of his coming.",
    practices: ["ἦλθεν is the main verb", "διακονηθῆναι, διακονῆσαι, and δοῦναι are purpose"],
    passage: { reference: "Mark 10:45", href: read("Mark", 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "He came, in order to",
        body: "ἦλθεν is the main verb: the Son of Man came. διακονηθῆναι, διακονῆσαι, and δοῦναι are infinitives of purpose: not to be served, but to serve, and to give his life. They are not main verbs, and this purpose is not written with ἵνα. οὐκ... ἀλλά makes the contrast. λύτρον stands with τὴν ψυχήν: his life as a ransom. ἀντὶ πολλῶν is in place of many. γάρ is postpositive.",
      },
    ],
    steps: [
      {
        title: "He came not to be served",
        body: "The coming is the finite verb. The infinitives tell the purpose.",
        lines: [
          {
            form: "ὁ υἱὸς τοῦ ἀνθρώπου οὐκ ἦλθεν διακονηθῆναι ἀλλὰ διακονῆσαι",
            sound: "ho hwee-OS too an-THRO-poo ook AYL-then dee-a-ko-nay-THAY-nahee al-LA dee-a-ko-NAY-sahee",
            gloss: "the Son of Man came not to be served but to serve",
            note: "ἦλθεν is the main verb. The infinitives are purpose.",
            href: "/lexicon/G2064",
          },
        ],
      },
      {
        title: "And to give his life",
        body: "A third infinitive of the same purpose. λύτρον names what the life is given as.",
        lines: [
          {
            form: "καὶ δοῦναι τὴν ψυχὴν αὐτοῦ λύτρον ἀντὶ πολλῶν",
            sound: "kahee DOO-nahee tayn psoo-KHAYN ow-TOO LOO-tron an-TEE pol-LON",
            gloss: "and to give his life as a ransom for many",
            note: "δοῦναι is an infinitive of purpose. λύτρον is in apposition to the life.",
            href: "/lexicon/G1325",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb?", answer: "ἦλθεν, he came." },
      { prompt: "What do the infinitives express?", answer: "Purpose: not to be served, but to serve and to give his life. Not ἵνα." },
      { prompt: "What does λύτρον do in the line?", answer: "It stands with τὴν ψυχήν: his life as a ransom." },
    ],
  },
  {
    slug: "syn-rabbi-that-i-may-see",
    title: "Rabbi, that I may see",
    aim: "Hear ἵνα ἀναβλέψω as the content of what he asks, not as in order that.",
    practices: ["ἵνα after the request is content", "ἀναβλέψω is inside ἵνα"],
    passage: { reference: "Mark 10:51", href: read("Mark", 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "What he asks, not the purpose",
        body: "ἀποκριθείς is a participle. εἶπεν is the narrative verb. In the question, θέλεις is the verb: what do you want. ποιήσω is aorist subjunctive, deliberative, what I should do. It is not a second statement, and it is not inside ἵνα. The answer is ραββουνι, ἵνα ἀναβλέψω. This ἵνα gives the content of the wish: that I may recover my sight. It does not mean he said Rabbi in order that. ἀναβλέψω sits inside ἵνα, so it is not the main verb.",
      },
    ],
    steps: [
      {
        title: "What do you want me to do",
        body: "θέλεις is the verb of the question. The subjunctive asks what he should do.",
        lines: [
          {
            form: "τί σοι θέλεις ποιήσω",
            sound: "tee soy THE-lice poy-AY-so",
            gloss: "What do you want me to do for you?",
            note: "θέλεις is the verb. ποιήσω is deliberative subjunctive.",
            href: "/lexicon/G2309",
          },
        ],
      },
      {
        title: "That I may see",
        body: "Read the ἵνα as the thing he asks. It is not the purpose of the address.",
        lines: [
          {
            form: "ραββουνι ἵνα ἀναβλέψω",
            sound: "rab-boo-NEE HEE-na a-na-BLEPS-o",
            gloss: "Rabbi, let me recover my sight",
            note: "Content of the wish. ἀναβλέψω is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does ἵνα ἀναβλέψω express?", answer: "The content of the request: that he may see. Not in order that." },
      { prompt: "Which verb is inside ἵνα?", answer: "ἀναβλέψω. It is not the main verb." },
      { prompt: "In the question, which word is the verb?", answer: "θέλεις. ποιήσω is the deliberative subjunctive, what I should do." },
    ],
  },
  {
    slug: "syn-may-no-one-eat-fruit",
    title: "May no one eat fruit from you",
    aim: "Hear φάγοι as an optative of wish, not as a future and not as ἵνα.",
    practices: ["φάγοι is optative", "εἶπεν is the narrative verb"],
    passage: { reference: "Mark 11:14", href: read("Mark", 11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "A wish in the optative",
        body: "ἀποκριθείς is a participle. εἶπεν is the narrative verb: he said to it. The wish itself has no indicative and no ἵνα. φάγοι is aorist optative: may no one eat. μηδείς is the subject. καρπόν is the object. μηκέτι εἰς τὸν αἰῶνα is never again, into the age. Smyth describes the optative of wish in a short clause. ἤκουον is a different clause, imperfect: the disciples were hearing.",
      },
    ],
    steps: [
      {
        title: "May no one eat",
        body: "The optative is the wish. It is not a purpose clause.",
        lines: [
          {
            form: "μηκέτι εἰς τὸν αἰῶνα ἐκ σοῦ μηδεὶς καρπὸν φάγοι",
            sound: "may-KE-tee ice ton ahee-O-na ek soo may-DICE kar-PON FA-goy",
            gloss: "May no one ever eat fruit from you again",
            note: "φάγοι is aorist optative of wish.",
            href: "/lexicon/G5315",
          },
        ],
      },
      {
        title: "The disciples heard",
        body: "This imperfect is the narrative clause after the wish.",
        lines: [
          {
            form: "καὶ ἤκουον οἱ μαθηταὶ αὐτοῦ",
            sound: "kahee AY-koo-on hoy ma-thay-TAHEE ow-TOO",
            gloss: "And his disciples heard it",
            note: "ἤκουον is imperfect. It is not part of the wish.",
            href: "/lexicon/G191",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is φάγοι?", answer: "Aorist optative, a wish: may no one eat." },
      { prompt: "Is this ἵνα?", answer: "No. The wish is the optative itself. εἶπεν is the narrative verb." },
      { prompt: "What tense is ἤκουον?", answer: "Imperfect: they were hearing." },
    ],
  },
  {
    slug: "syn-believe-that-you-received",
    title: "Believe that you have received",
    aim: "Keep ἐλάβετε inside ὅτι, and name the Greek aorist beside the English have received.",
    practices: ["πιστεύετε is the command", "ἐλάβετε is aorist inside ὅτι"],
    passage: { reference: "Mark 11:24", href: read("Mark", 11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The aorist inside that",
        body: "λέγω is I tell you. προσεύχεσθε and αἰτεῖσθε sit inside ὅσα, whatever you ask in prayer, so they are not the main verb. πιστεύετε is present imperative, the command: believe. ἐλάβετε sits inside ὅτι. It is aorist: you received. The English is you have received. Keep that sense, and name the Greek aorist. ἔσται is future, it will be yours, the verb of the next clause.",
      },
    ],
    steps: [
      {
        title: "Whatever you ask",
        body: "Those verbs stay inside the relative. They do not carry the command.",
        lines: [
          {
            form: "πάντα ὅσα προσεύχεσθε καὶ αἰτεῖσθε",
            sound: "PAN-ta HO-sa pro-SYOO-khes-the kahee ahee-TIS-the",
            gloss: "whatever you ask in prayer",
            note: "προσεύχεσθε and αἰτεῖσθε are inside ὅσα.",
            href: "/lexicon/G3745",
          },
        ],
      },
      {
        title: "Believe that you received",
        body: "The imperative is the command. The receiving is inside that.",
        lines: [
          {
            form: "πιστεύετε ὅτι ἐλάβετε καὶ ἔσται ὑμῖν",
            sound: "pis-TYOO-e-te HO-tee e-LA-be-te kahee ES-tahee hoo-MIN",
            gloss: "believe that you have received it, and it will be yours",
            note: "ἐλάβετε is aorist, inside ὅτι. πιστεύετε is the imperative.",
            href: "/lexicon/G4100",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does ἐλάβετε sit, and what tense is it?", answer: "Inside ὅτι. Aorist. The English is have received." },
      { prompt: "Which word is the command?", answer: "πιστεύετε, believe." },
      { prompt: "Where do προσεύχεσθε and αἰτεῖσθε sit?", answer: "Inside ὅσα. They are not the main verb." },
    ],
  },
  {
    slug: "syn-the-things-that-are-caesars",
    title: "The things that are Caesar’s",
    aim: "Hear the article with a genitive, and no noun written, as the things of.",
    practices: ["τὰ Καίσαρος means the things of Caesar", "ἀπόδοτε is the imperative"],
    passage: { reference: "Mark 12:17", href: read("Mark", 12) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The article and the genitive",
        body: "εἶπεν is the narrative verb. ἀπόδοτε is aorist imperative, the main verb: render, pay back. τὰ Καίσαρος has the article and a genitive, and no noun between them: the things of Caesar. τὰ τοῦ θεοῦ is the same shape: the things of God. Καίσαρι and τῷ θεῷ are dative, the people to whom they are rendered. Thayer notes this article with the genitive as the things belonging to someone.",
      },
    ],
    steps: [
      {
        title: "Render to Caesar",
        body: "The genitive after the article names whose things. The imperative is the verb.",
        lines: [
          {
            form: "τὰ Καίσαρος ἀπόδοτε Καίσαρι",
            sound: "ta KAHEE-sa-ros a-PO-do-te KAHEE-sa-ree",
            gloss: "Render to Caesar the things that are Caesar’s",
            note: "τὰ Καίσαρος is article plus genitive. ἀπόδοτε is the imperative.",
            href: "/lexicon/G591",
          },
        ],
      },
      {
        title: "And to God",
        body: "The same shape, with the article τοῦ before the genitive θεοῦ.",
        lines: [
          {
            form: "καὶ τὰ τοῦ θεοῦ τῷ θεῷ",
            sound: "kahee ta too the-OO to the-O",
            gloss: "and to God the things that are God’s",
            note: "τὰ τοῦ θεοῦ, the things of God. τῷ θεῷ is dative.",
            href: "/lexicon/G2316",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does τὰ Καίσαρος mean, with no noun written?", answer: "The things of Caesar." },
      { prompt: "Which word is the main verb?", answer: "ἀπόδοτε, render." },
      { prompt: "What case is Καίσαρι?", answer: "Dative: to Caesar." },
    ],
  },
  {
    slug: "syn-not-one-stone",
    title: "Not one stone upon another",
    aim: "Keep καταλυθῇ inside the relative, and hear οὐ μή with the subjunctive as will not.",
    practices: ["ἀφεθῇ is the main verb of the prediction", "καταλυθῇ sits inside ὅς"],
    passage: { reference: "Mark 13:2", href: read("Mark", 13) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Two strong negations",
        body: "εἶπεν is the narrative verb. βλέπεις is the verb of the question: do you see. οὐ μὴ ἀφεθῇ is the prediction. ἀφεθῇ is aorist passive subjunctive with οὐ μή: there will not be left. That is the main verb of the prediction. ὃς οὐ μὴ καταλυθῇ is the relative: which will not be thrown down. καταλυθῇ sits inside ὅς, so it is not the main verb. The same οὐ μή makes it a strong will not.",
      },
    ],
    steps: [
      {
        title: "There will not be left",
        body: "This subjunctive with οὐ μή is the prediction.",
        lines: [
          {
            form: "οὐ μὴ ἀφεθῇ ὧδε λίθος ἐπὶ λίθον",
            sound: "oo may a-fe-THAY HO-de LEE-thos e-PEE LEE-thon",
            gloss: "There will not be left here one stone upon another",
            note: "ἀφεθῇ is the main verb of the prediction.",
            href: "/lexicon/G863",
          },
        ],
      },
      {
        title: "That will not be thrown down",
        body: "The relative only describes the stone. Its verb stays inside the relative.",
        lines: [
          {
            form: "ὃς οὐ μὴ καταλυθῇ",
            sound: "hos oo may ka-ta-loo-THAY",
            gloss: "that will not be thrown down",
            note: "καταλυθῇ is inside ὅς.",
            href: "/lexicon/G2647",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb of there will not be left?", answer: "ἀφεθῇ, with οὐ μή." },
      { prompt: "Where does καταλυθῇ sit?", answer: "Inside the relative ὅς. It is not the main verb." },
      { prompt: "What is βλέπεις?", answer: "The verb of the question, do you see. εἶπεν is the narrative verb." },
    ],
  },
  {
    slug: "syn-before-the-rooster-crows",
    title: "Before the rooster crows",
    aim: "Hear φωνῆσαι as the infinitive after before, with the rooster as its subject.",
    practices: ["πρὶν ἤ takes the infinitive", "ἀπαρνήσῃ is the verb of the warning, inside ὅτι"],
    passage: { reference: "Mark 14:30", href: read("Mark", 14) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Before, and the infinitive",
        body: "λέγει is present in a past scene: Jesus says. λέγω σοι ὅτι introduces the warning. ἀπαρνήσῃ is future, you will deny me, and it sits inside that ὅτι. It is the verb of the warning, not the narrative verb. φωνῆσαι is aorist infinitive after πρὶν ἤ, before. It is not the main verb. ἀλέκτορα is accusative, the subject of the infinitive: before the rooster crows twice.",
      },
    ],
    steps: [
      {
        title: "Before the rooster crows",
        body: "The infinitive names the crowing. The rooster is its subject.",
        lines: [
          {
            form: "πρὶν ἢ δὶς ἀλέκτορα φωνῆσαι",
            sound: "prin ay dis a-LEK-to-ra fo-NAY-sahee",
            gloss: "before the rooster crows twice",
            note: "φωνῆσαι is infinitive. ἀλέκτορα is its subject.",
            href: "/lexicon/G5455",
          },
        ],
      },
      {
        title: "You will deny me",
        body: "This future is the verb of the warning. It sits inside ὅτι.",
        lines: [
          {
            form: "λέγω σοι ὅτι",
            sound: "LE-go soy HO-tee",
            gloss: "I tell you that",
            note: "ὅτι introduces the warning. λέγει, earlier in the verse, is the narrative verb.",
            href: "/lexicon/G3754",
          },
          {
            form: "τρίς με ἀπαρνήσῃ",
            sound: "tris me a-par-NAY-say",
            gloss: "you will deny me three times",
            note: "ἀπαρνήσῃ is future, inside ὅτι.",
            href: "/lexicon/G533",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is φωνῆσαι?", answer: "An aorist infinitive after πρὶν ἤ, before. It is not the main verb." },
      { prompt: "What case is ἀλέκτορα, and why?", answer: "Accusative. It is the subject of the infinitive." },
      { prompt: "Where does ἀπαρνήσῃ sit?", answer: "Inside ὅτι. It is the future verb of the warning. λέγει is the narrative verb." },
    ],
  },
  {
    slug: "syn-this-man-was-the-son-of-god",
    title: "This man was the Son of God",
    aim: "Hear υἱὸς θεοῦ as the predicate, with no article, and οὗτος ὁ ἄνθρωπος as the subject.",
    practices: ["The noun with the article is the subject", "ἦν is the verb of the saying"],
    passage: { reference: "Mark 15:39", href: read("Mark", 15) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Which noun is the subject",
        body: "ἰδών and παρεστηκώς are participles: when the centurion who stood facing him saw. ἐξέπνευσεν sits inside ὅτι, that he breathed his last, so it is not the main verb. εἶπεν is the narrative verb of he said. In the saying, οὗτος ὁ ἄνθρωπος has the article: this man is the subject. υἱὸς θεοῦ has no article: it is the predicate, the Son of God. ἦν is the verb. Machen uses this pattern: the articular noun is the subject, and the anarthrous noun is the predicate. The English adds the.",
      },
    ],
    steps: [
      {
        title: "He saw that he breathed his last",
        body: "The seeing is a participle. The breathing stays inside that.",
        lines: [
          {
            form: "ἰδὼν δὲ ὁ κεντυρίων ὁ παρεστηκὼς ἐξ ἐναντίας αὐτοῦ ὅτι οὕτως ἐξέπνευσεν",
            sound: "ee-DON de ho ken-too-REE-on ho pa-re-stay-KOCE ex e-nan-TEE-as ow-TOO HO-tee HOO-toce ex-EP-nyoo-sen",
            gloss: "when the centurion, who stood facing him, saw that in this way he breathed his last",
            note: "ἐξέπνευσεν is inside ὅτι. The two -ων words are participles.",
            href: "/lexicon/G1606",
          },
        ],
      },
      {
        title: "This man was God’s Son",
        body: "The article marks the subject. The predicate has none.",
        lines: [
          {
            form: "ἀληθῶς οὗτος ὁ ἄνθρωπος υἱὸς θεοῦ ἦν",
            sound: "a-lay-THOCE HOO-tos ho AN-thro-pos hwee-OS the-OO ayn",
            gloss: "Truly this man was the Son of God",
            note: "οὗτος ὁ ἄνθρωπος is the subject. υἱὸς θεοῦ is the predicate. ἦν is the verb.",
            href: "/lexicon/G1510",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which phrase is the subject of ἦν?", answer: "οὗτος ὁ ἄνθρωπος, this man. It has the article." },
      { prompt: "Why does υἱὸς θεοῦ have no article?", answer: "It is the predicate: the Son of God." },
      { prompt: "Where does ἐξέπνευσεν sit?", answer: "Inside ὅτι. It is not the verb of the saying." },
    ],
  },
  {
    slug: "syn-he-has-risen-he-is-not-here",
    title: "He has risen; he is not here",
    aim: "Hear ἠγέρθη as aorist and ἔστιν as present, and keep ἔθηκαν inside ὅπου.",
    practices: ["The rising is aorist", "The verb inside ὅπου is not the main verb"],
    passage: { reference: "Mark 16:6", href: read("Mark", 16) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Rose, and is not here",
        body: "λέγει is present in a past scene. μὴ ἐκθαμβεῖσθε is a present prohibition: do not be alarmed. ζητεῖτε is the verb of you seek. τὸν ἐσταυρωμένον is a participle, the crucified one. ἠγέρθη is aorist passive: he was raised. The English is he has risen. ἔστιν is present: he is not here. ἔθηκαν sits inside ὅπου, where they laid him, so it is not the verb of he is not here.",
      },
    ],
    steps: [
      {
        title: "He has risen",
        body: "Name the aorist. The not-here is a different tense.",
        lines: [
          {
            form: "ἠγέρθη οὐκ ἔστιν ὧδε",
            sound: "ay-GHER-thay ook ES-tin HO-de",
            gloss: "He has risen; he is not here",
            note: "ἠγέρθη is aorist. ἔστιν is present.",
            href: "/lexicon/G1453",
          },
        ],
      },
      {
        title: "Where they laid him",
        body: "The laying stays inside where.",
        lines: [
          {
            form: "ἴδε ὁ τόπος ὅπου ἔθηκαν αὐτόν",
            sound: "EE-de ho TO-pos HO-poo E-thay-kan ow-TON",
            gloss: "See the place where they laid him",
            note: "ἔθηκαν is inside ὅπου.",
            href: "/lexicon/G5087",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is ἠγέρθη?", answer: "Aorist passive. The English is he has risen." },
      { prompt: "What tense is ἔστιν?", answer: "Present: he is not here." },
      { prompt: "Where does ἔθηκαν sit?", answer: "Inside ὅπου. It is not the main verb of he is not here." },
    ],
  },
  {
    slug: "syn-for-they-were-afraid",
    title: "For they were afraid",
    aim: "Hear γάρ as postpositive, and stop the sentence at the fear.",
    practices: ["ἔφυγον is the verb of they fled", "ἐφοβοῦντο γάρ is the reason, and it can end the line"],
    passage: { reference: "Mark 16:8", href: read("Mark", 16) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The reason comes second",
        body: "ἐξελθοῦσαι is a participle: when they had gone out. ἔφυγον is the main verb: they fled. εἶχεν γάρ is a reason: trembling and astonishment had seized them. γάρ stands second. εἶπαν is the verb of they said nothing to anyone. ἐφοβοῦντο γάρ is the last clause: for they were afraid. ἐφοβοῦντο is imperfect, the verb of that reason. The lesson stops at γάρ. It does not take up the bracketed words that follow in the reader.",
      },
    ],
    steps: [
      {
        title: "They fled",
        body: "The participle sets the going out. The flight is the finite verb. A γάρ clause then gives a reason.",
        lines: [
          {
            form: "καὶ ἐξελθοῦσαι ἔφυγον ἀπὸ τοῦ μνημείου",
            sound: "kahee e-xel-THOO-sahee E-foo-gon a-PO too mnay-MEE-oo",
            gloss: "And they went out and fled from the tomb",
            note: "ἔφυγον is the main verb. ἐξελθοῦσαι is a participle.",
            href: "/lexicon/G5343",
          },
          {
            form: "εἶχεν γὰρ αὐτὰς τρόμος καὶ ἔκστασις",
            sound: "EE-khen gar ow-TAS TRO-mos kahee EK-sta-sis",
            gloss: "for trembling and astonishment had seized them",
            note: "εἶχεν is the verb of this reason. γάρ is second.",
            href: "/lexicon/G2192",
          },
        ],
      },
      {
        title: "For they were afraid",
        body: "The line can end on the reason. γάρ still stands second.",
        lines: [
          {
            form: "ἐφοβοῦντο γάρ",
            sound: "e-fo-BOON-to gar",
            gloss: "for they were afraid",
            note: "ἐφοβοῦντο is imperfect, the verb of this last clause.",
            href: "/lexicon/G5399",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb of they fled?", answer: "ἔφυγον. ἐξελθοῦσαι is a participle." },
      { prompt: "What does ἐφοβοῦντο γάρ do?", answer: "It gives the reason, for they were afraid. γάρ stands second, and the clause can end the verse." },
      { prompt: "What tense is ἐφοβοῦντο?", answer: "Imperfect: they were afraid." },
    ],
  },
  {
    slug: "syn-if-we-say-we-have-fellowship",
    title: "If we say we have fellowship",
    aim: "Keep the verbs inside ἐάν from becoming the main verbs.",
    practices: ["εἴπωμεν, ἔχομεν, and περιπατῶμεν sit inside the first ἐάν", "ψευδόμεθα and ποιοῦμεν are the main verbs"],
    passage: { reference: "1 John 1:6–7", href: read("1 John", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The if is not the lie",
        body: "In verse 6, εἴπωμεν, ἔχομεν, and περιπατῶμεν all sit inside ἐάν: if we say that we have fellowship and walk in darkness. They are not the main verbs. ψευδόμεθα and ποιοῦμεν are the main verbs: we lie and do not practice the truth. ἔχομεν also sits inside ὅτι, the content of we say. In verse 7, περιπατῶμεν sits inside ἐάν, and ἐστιν sits inside ὡς. ἔχομεν is the verb of we have fellowship. καθαρίζει is the verb of the next clause, the blood cleanses. Neither sits inside the ἐάν.",
      },
    ],
    steps: [
      {
        title: "If we say",
        body: "Everything up to the walking is the if. The lie is the main clause.",
        lines: [
          {
            form: "ἐὰν εἴπωμεν ὅτι κοινωνίαν ἔχομεν μετ᾽ αὐτοῦ καὶ ἐν τῷ σκότει περιπατῶμεν ψευδόμεθα καὶ οὐ ποιοῦμεν τὴν ἀλήθειαν",
            sound: "e-AN EE-po-men HO-tee koy-no-NEE-an E-kho-men met ow-TOO kahee en to SKO-tee pe-ree-pa-TO-men psyoo-DO-me-tha kahee oo poy-OO-men tayn a-LAY-thee-an",
            gloss: "If we say we have fellowship with him while we walk in darkness, we lie and do not practice the truth",
            note: "The verbs before ψευδόμεθα sit inside ἐάν. ψευδόμεθα and ποιοῦμεν are the main verbs.",
            href: "/lexicon/G5574",
          },
        ],
      },
      {
        title: "But if we walk in the light",
        body: "Again the walking is inside the if. The having and the cleansing are the main verbs.",
        lines: [
          {
            form: "ἐὰν δὲ ἐν τῷ φωτὶ περιπατῶμεν ὡς αὐτός ἐστιν ἐν τῷ φωτί κοινωνίαν ἔχομεν",
            sound: "e-AN de en to fo-TEE pe-ree-pa-TO-men hos ow-TOS es-TIN en to fo-TEE koy-no-NEE-an E-kho-men",
            gloss: "But if we walk in the light, as he is in the light, we have fellowship",
            note: "περιπατῶμεν is inside ἐάν. ἐστιν is inside ὡς. ἔχομεν is a main verb.",
            href: "/lexicon/G4043",
          },
        ],
      },
    ],
    checks: [
      { prompt: "In verse 6, which verbs are the main verbs?", answer: "ψευδόμεθα and ποιοῦμεν. The verbs inside ἐάν are not." },
      { prompt: "Where does the first ἔχομεν sit?", answer: "Inside ὅτι, and that ὅτι is inside ἐάν. It is not the main verb." },
      { prompt: "In verse 7, where does περιπατῶμεν sit?", answer: "Inside ἐάν. ἔχομεν is the verb of we have fellowship. καθαρίζει is the verb of the next clause." },
    ],
  },
  {
    slug: "syn-whoever-says-he-is-in-the-light",
    title: "Whoever says he is in the light",
    aim: "Hear ὁ λέγων and μισῶν as the subject, and ἐστίν as the verb.",
    practices: ["Two participles make the subject", "εἶναι is an infinitive, not a main verb"],
    passage: { reference: "1 John 2:9", href: read("1 John", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The one who says, and hates",
        body: "ὁ λέγων is an articular participle: the one who says. εἶναι is the infinitive with says, to be in the light. It is not a finite verb. μισῶν is a second participle with the same article: and hates his brother. Together they are the subject. ἐστίν is the main verb: he is in the darkness until now. The participles are not that verb.",
      },
    ],
    steps: [
      {
        title: "The one who says and hates",
        body: "Read both participles as the person. The being-in-the-light is an infinitive.",
        lines: [
          {
            form: "ὁ λέγων ἐν τῷ φωτὶ εἶναι καὶ τὸν ἀδελφὸν αὐτοῦ μισῶν",
            sound: "ho LE-gon en to fo-TEE EE-nahee kahee ton a-del-FON ow-TOO mee-SON",
            gloss: "Whoever says he is in the light and hates his brother",
            note: "ὁ λέγων and μισῶν are participles, the subject. εἶναι is an infinitive.",
            href: "/lexicon/G3004",
          },
        ],
      },
      {
        title: "Is in the darkness",
        body: "This is the finite verb.",
        lines: [
          {
            form: "ἐν τῇ σκοτίᾳ ἐστὶν ἕως ἄρτι",
            sound: "en tay sko-TEE-a es-TIN HE-os AR-tee",
            gloss: "is still in darkness",
            note: "ἐστίν is the main verb.",
            href: "/lexicon/G1510",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is the subject of ἐστίν?", answer: "ὁ λέγων ... καὶ ... μισῶν, the one who says and hates." },
      { prompt: "What is εἶναι?", answer: "An infinitive with λέγων. It is not the main verb." },
      { prompt: "Which word is the main verb?", answer: "ἐστίν." },
    ],
  },
  {
    slug: "syn-i-am-writing-because",
    title: "I am writing because",
    aim: "Hear ὅτι as because, and keep the perfect ἀφέωνται inside it.",
    practices: ["γράφω is the main verb", "ἀφέωνται is perfect inside ὅτι"],
    passage: { reference: "1 John 2:12", href: read("1 John", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Because, inside that",
        body: "γράφω is present: I am writing. It is the main verb. τεκνία is vocative. ὅτι here means because, not a purpose. ἀφέωνται sits inside that ὅτι. It is perfect passive: your sins have been forgiven. The English is are forgiven. Keep that sense, and name the Greek perfect. The verb inside ὅτι is not the main verb.",
      },
    ],
    steps: [
      {
        title: "I am writing",
        body: "The writing is the spine of the sentence.",
        lines: [
          {
            form: "Γράφω ὑμῖν τεκνία",
            sound: "GRA-fo hoo-MIN tek-NEE-a",
            gloss: "I am writing to you, little children",
            note: "γράφω is present, the main verb.",
            href: "/lexicon/G1125",
          },
        ],
      },
      {
        title: "Because your sins have been forgiven",
        body: "The forgiveness is the reason. Its verb stays inside because.",
        lines: [
          {
            form: "ὅτι ἀφέωνται ὑμῖν αἱ ἁμαρτίαι",
            sound: "HO-tee a-FE-on-tahee hoo-MIN hahee ha-mar-TEE-ahee",
            gloss: "because your sins are forgiven",
            note: "ἀφέωνται is perfect, inside ὅτι.",
            href: "/lexicon/G863",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb?", answer: "γράφω, I am writing." },
      { prompt: "What does this ὅτι mean?", answer: "Because. It gives the reason, not a purpose." },
      { prompt: "What tense is ἀφέωνται, and where does it sit?", answer: "Perfect. Inside ὅτι. The English is are forgiven." },
    ],
  },
  {
    slug: "syn-no-need-that-anyone-teach",
    title: "No need that anyone should teach you",
    aim: "Hear this ἵνα as the content of the need, not as in order that.",
    practices: ["χρείαν ἔχετε ἵνα is content", "διδάσκῃ sits inside ἵνα"],
    passage: { reference: "1 John 2:27", href: read("1 John", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "No need that, not in order that",
        body: "μένει is the verb of the first clause: the anointing abides in you. ὃ ἐλάβετε is a relative, which you received, so ἐλάβετε is not that verb. οὐ χρείαν ἔχετε is you have no need. The ἵνα gives the content of the need: that anyone should teach you. It does not mean they have no need in order that someone teach. διδάσκῃ sits inside ἵνα. Later, διδάσκει is indicative, the anointing teaches, a different finite verb. μένετε at the end is imperative: abide.",
      },
    ],
    steps: [
      {
        title: "The anointing abides",
        body: "The abiding is the finite verb. The receiving is inside the relative.",
        lines: [
          {
            form: "τὸ χρῖσμα ὃ ἐλάβετε ἀπ᾽ αὐτοῦ μένει ἐν ὑμῖν",
            sound: "to KHRIS-ma ho e-LA-be-te ap ow-TOO ME-nee en hoo-MIN",
            gloss: "the anointing that you received from him abides in you",
            note: "μένει is the verb. ἐλάβετε is inside ὅ.",
            href: "/lexicon/G3306",
          },
        ],
      },
      {
        title: "You have no need that",
        body: "Read the ἵνα as what they do not need. It is not purpose.",
        lines: [
          {
            form: "οὐ χρείαν ἔχετε ἵνα τις διδάσκῃ ὑμᾶς",
            sound: "oo KHREE-an E-khe-te HEE-na tis dee-DAS-kay hoo-MAS",
            gloss: "you have no need that anyone should teach you",
            note: "Content of the need. διδάσκῃ is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does ἵνα τις διδάσκῃ express?", answer: "The content of the need: that anyone should teach you. Not in order that." },
      { prompt: "Which verb is inside ἵνα?", answer: "διδάσκῃ. ἔχετε is the verb of you have no need." },
      { prompt: "Where does ἐλάβετε sit?", answer: "Inside the relative ὅ. μένει is the verb of the anointing abides." },
    ],
  },
  {
    slug: "syn-in-order-to-destroy",
    title: "In order to destroy the works",
    aim: "Hear this ἵνα as purpose: he appeared in order that he might destroy.",
    practices: ["ἐφανερώθη is the main verb of the appearance", "λύσῃ sits inside purpose ἵνα"],
    passage: { reference: "1 John 3:8", href: read("1 John", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "In order that he might destroy",
        body: "The first clause has ἐστίν as its verb: the one who makes a practice of sinning is of the devil. ὁ ποιῶν is a participle, the subject. ἁμαρτάνει sits inside ὅτι, because the devil sins, so it is not that verb. The next clause is εἰς τοῦτο ἐφανερώθη, for this the Son of God appeared. ἐφανερώθη is the main verb. ἵνα λύσῃ means in order that he might destroy. This ἵνα is purpose. λύσῃ sits inside it.",
      },
    ],
    steps: [
      {
        title: "For this he appeared",
        body: "εἰς τοῦτο points ahead to the purpose. The appearing is the finite verb.",
        lines: [
          {
            form: "εἰς τοῦτο ἐφανερώθη ὁ υἱὸς τοῦ θεοῦ",
            sound: "ice TOO-to e-fa-ne-RO-thay ho hwee-OS too the-OO",
            gloss: "The reason the Son of God appeared",
            note: "ἐφανερώθη is the main verb.",
            href: "/lexicon/G5319",
          },
        ],
      },
      {
        title: "In order that he might destroy",
        body: "This ἵνα means in order that. It does not merely rename the appearing.",
        lines: [
          {
            form: "ἵνα λύσῃ τὰ ἔργα τοῦ διαβόλου",
            sound: "HEE-na LOO-say ta ER-ga too dee-a-BO-loo",
            gloss: "was to destroy the works of the devil",
            note: "Purpose. λύσῃ is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does this ἵνα mean in order that?", answer: "Yes. He appeared in order that he might destroy the works of the devil." },
      { prompt: "Which verb is the main verb of the appearance?", answer: "ἐφανερώθη. λύσῃ is inside ἵνα." },
      { prompt: "Is this ἵνα the content of a request?", answer: "No. It is purpose: he appeared in order that he might destroy." },
    ],
  },
  {
    slug: "syn-he-cannot-keep-sinning",
    title: "He cannot keep on sinning",
    aim: "Hear ἁμαρτάνειν as the infinitive that completes cannot, not as a purpose.",
    practices: ["δύναται is the verb", "The infinitive is not ἵνα"],
    passage: { reference: "1 John 3:9", href: read("1 John", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Cannot, and the infinitive",
        body: "πᾶς ὁ γεγεννημένος is the subject: everyone who has been born. γεγεννημένος is a participle. ποιεῖ is the main verb of the first clause: he does not practice sin. μένει sits inside the first ὅτι, because his seed abides, so it is not that verb. οὐ δύναται ἁμαρτάνειν is he cannot keep on sinning. ἁμαρτάνειν is a present infinitive completing can. It is not a purpose clause and not ἵνα. γεγέννηται sits inside the second ὅτι. It is perfect: he has been born.",
      },
    ],
    steps: [
      {
        title: "He does not practice sin",
        body: "The participle is the subject. The doing is the finite verb.",
        lines: [
          {
            form: "πᾶς ὁ γεγεννημένος ἐκ τοῦ θεοῦ ἁμαρτίαν οὐ ποιεῖ",
            sound: "pas ho ghe-ghen-nay-ME-nos ek too the-OO ha-mar-TEE-an oo poy-EE",
            gloss: "No one born of God makes a practice of sinning",
            note: "ποιεῖ is the main verb. ὁ γεγεννημένος is a participle.",
            href: "/lexicon/G4160",
          },
        ],
      },
      {
        title: "He cannot keep on sinning",
        body: "The infinitive completes cannot. The present infinitive matches keep on.",
        lines: [
          {
            form: "οὐ δύναται ἁμαρτάνειν",
            sound: "oo DOO-na-tahee ha-mar-TA-nin",
            gloss: "and he cannot keep on sinning",
            note: "ἁμαρτάνειν is a complementary infinitive, not purpose.",
            href: "/lexicon/G1410",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is ἁμαρτάνειν?", answer: "A present infinitive with δύναται: to keep on sinning. Not purpose, and not ἵνα." },
      { prompt: "Which word is the verb of he cannot?", answer: "δύναται." },
      { prompt: "What is ὁ γεγεννημένος?", answer: "A participle, the subject. ποιεῖ is the verb of the first clause." },
    ],
  },
  {
    slug: "syn-god-is-love",
    title: "God is love",
    aim: "Hear ὁ θεός as the subject and ἀγάπη, with no article, as the predicate.",
    practices: ["The articular noun is the subject", "ἐστίν sits inside ὅτι"],
    passage: { reference: "1 John 4:8", href: read("1 John", 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "God is the subject",
        body: "ὁ μὴ ἀγαπῶν is an articular participle, the subject: the one who does not love. ἔγνω is the main verb, aorist: he did not know God. The English is does not know. Keep that sense, and name the Greek aorist. ὅτι means because. Inside it, ὁ θεός has the article, so it is the subject. ἀγάπη has no article, so it is the predicate: love. ἐστίν sits inside ὅτι, so it is not the main verb of the sentence. Machen marks the subject by the article.",
      },
    ],
    steps: [
      {
        title: "The one who does not love",
        body: "The participle is the subject. The knowing is aorist.",
        lines: [
          {
            form: "ὁ μὴ ἀγαπῶν οὐκ ἔγνω τὸν θεόν",
            sound: "ho may a-ga-PON ook EG-no ton the-ON",
            gloss: "Anyone who does not love does not know God",
            note: "ἔγνω is aorist, the main verb. ὁ μὴ ἀγαπῶν is a participle.",
            href: "/lexicon/G1097",
          },
        ],
      },
      {
        title: "Because God is love",
        body: "The noun with the article is God. Love is the predicate.",
        lines: [
          {
            form: "ὅτι ὁ θεὸς ἀγάπη ἐστίν",
            sound: "HO-tee ho the-OS a-GA-pay es-TIN",
            gloss: "because God is love",
            note: "ὁ θεός is the subject. ἀγάπη is the predicate. ἐστίν is inside ὅτι.",
            href: "/lexicon/G2316",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which noun is the subject of ἐστίν?", answer: "ὁ θεός. It has the article. ἀγάπη is the predicate." },
      { prompt: "Where does ἐστίν sit?", answer: "Inside ὅτι, the verb of because God is love. ἔγνω is the main verb of the first clause." },
      { prompt: "What tense is ἔγνω?", answer: "Aorist. The English is does not know." },
    ],
  },
  {
    slug: "syn-this-is-the-love-of-god",
    title: "This is the love of God",
    aim: "Hear this ἵνα as what the love is, not as in order that.",
    practices: ["ἐστίν is the main verb", "τηρῶμεν sits inside a content ἵνα"],
    passage: { reference: "1 John 5:3", href: read("1 John", 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The love is that we keep",
        body: "αὕτη ἐστίν is the main verb: this is the love of God. γάρ is postpositive. The ἵνα tells what this love is: that we keep his commandments. It does not mean the love exists in order that we keep them. τηρῶμεν sits inside ἵνα, so it is not the main verb. The next clause has its own verb, εἰσίν: his commandments are not burdensome.",
      },
    ],
    steps: [
      {
        title: "This is the love",
        body: "The being is the finite verb. The genitive tells whose love, or the love God commands.",
        lines: [
          {
            form: "αὕτη γάρ ἐστιν ἡ ἀγάπη τοῦ θεοῦ",
            sound: "HOW-tay gar es-TIN hay a-GA-pay too the-OO",
            gloss: "For this is the love of God",
            note: "ἐστίν is the main verb.",
            href: "/lexicon/G26",
          },
        ],
      },
      {
        title: "That we keep his commandments",
        body: "Read the ἵνα as the content of this. It is not purpose.",
        lines: [
          {
            form: "ἵνα τὰς ἐντολὰς αὐτοῦ τηρῶμεν",
            sound: "HEE-na tas en-to-LAS ow-TOO tay-RO-men",
            gloss: "that we keep his commandments",
            note: "Content. τηρῶμεν is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does this ἵνα mean in order that?", answer: "No. It tells what the love of God is: that we keep his commandments." },
      { prompt: "Which verb is the main verb?", answer: "ἐστίν. τηρῶμεν is inside ἵνα." },
      { prompt: "Where does τηρῶμεν sit?", answer: "Inside ἵνα. It names what the love is. ἐστίν is the main verb." },
    ],
  },
  {
    slug: "syn-if-we-ask-according-to-his-will",
    title: "If we ask according to his will",
    aim: "Keep αἰτώμεθα inside ἐάν and ἀκούει inside ὅτι, and hear ἐστίν as the main verb.",
    practices: ["The verb inside ἐάν is not the main verb", "The verb inside ὅτι is not the main verb"],
    passage: { reference: "1 John 5:14", href: read("1 John", 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Confidence that, if",
        body: "αὕτη ἐστίν is the main verb: this is the confidence. ἔχομεν sits inside the relative ἥν, which we have, so it is not the main verb. ὅτι gives the content of the confidence. Inside that ὅτι, αἰτώμεθα sits inside ἐάν, if we ask, so it is not the verb of the confidence. ἀκούει is the verb inside the ὅτι: he hears us. It is not the main verb of the sentence.",
      },
    ],
    steps: [
      {
        title: "This is the confidence",
        body: "The being is the spine. The having stays in the relative.",
        lines: [
          {
            form: "αὕτη ἐστὶν ἡ παρρησία ἣν ἔχομεν πρὸς αὐτόν",
            sound: "HOW-tay es-TIN hay par-ray-SEE-a hayn E-kho-men pros ow-TON",
            gloss: "this is the confidence that we have toward him",
            note: "ἐστίν is the main verb. ἔχομεν is inside ἥν.",
            href: "/lexicon/G1510",
          },
        ],
      },
      {
        title: "That if we ask, he hears",
        body: "Two layers. The if is inside the that. Neither verb is the main verb.",
        lines: [
          {
            form: "ὅτι ἐάν τι αἰτώμεθα κατὰ τὸ θέλημα αὐτοῦ ἀκούει ἡμῶν",
            sound: "HO-tee e-AN tee ahee-TO-me-tha ka-TA to THE-lay-ma ow-TOO a-KOO-ee hay-MON",
            gloss: "that if we ask anything according to his will he hears us",
            note: "αἰτώμεθα is inside ἐάν. ἀκούει is inside ὅτι.",
            href: "/lexicon/G191",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb of the sentence?", answer: "ἐστίν, this is the confidence." },
      { prompt: "Where does αἰτώμεθα sit?", answer: "Inside ἐάν, and that ἐάν is inside ὅτι." },
      { prompt: "Where does ἀκούει sit?", answer: "Inside ὅτι. It is the verb of he hears, not the main verb of this is." },
    ],
  },
  {
    slug: "syn-so-that-we-may-know-the-true-one",
    title: "So that we may know him who is true",
    aim: "Hear this ἵνα as purpose, and keep ἥκει and δέδωκεν inside ὅτι.",
    practices: ["οἴδαμεν is the main verb", "ἵνα γινώσκωμεν means in order that we may know"],
    passage: { reference: "1 John 5:20", href: read("1 John", 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "He gave understanding in order that",
        body: "οἴδαμεν is the main verb: we know. ἥκει and δέδωκεν sit inside ὅτι, that the Son has come and has given us understanding. They are not the main verb. ἥκει is present: he has come, he is here. δέδωκεν is perfect: he has given. The ἵνα is purpose: he gave understanding in order that we may know him who is true. γινώσκωμεν sits inside that ἵνα. It does not complete a verb of asking or commanding. ἐσμέν is the verb of the next clause: and we are in him.",
      },
    ],
    steps: [
      {
        title: "We know that the Son has come",
        body: "The knowing is the main verb. The coming and the giving stay inside that.",
        lines: [
          {
            form: "οἴδαμεν δὲ ὅτι ὁ υἱὸς τοῦ θεοῦ ἥκει καὶ δέδωκεν ἡμῖν διάνοιαν",
            sound: "OY-da-men de HO-tee ho hwee-OS too the-OO HAY-kee kahee DE-do-ken hay-MIN dee-A-noy-an",
            gloss: "And we know that the Son of God has come and has given us understanding",
            note: "οἴδαμεν is the main verb. ἥκει and δέδωκεν are inside ὅτι.",
            href: "/lexicon/G1492",
          },
        ],
      },
      {
        title: "In order that we may know",
        body: "This ἵνα is the purpose of the giving.",
        lines: [
          {
            form: "ἵνα γινώσκωμεν τὸν ἀληθινόν",
            sound: "HEE-na ghee-NOS-ko-men ton a-lay-thee-NON",
            gloss: "so that we may know him who is true",
            note: "Purpose. γινώσκωμεν is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does this ἵνα mean in order that?", answer: "Yes. He gave understanding in order that we may know him who is true." },
      { prompt: "Which verb is the main verb?", answer: "οἴδαμεν. γινώσκωμεν is inside ἵνα." },
      { prompt: "Where do ἥκει and δέδωκεν sit?", answer: "Inside ὅτι. They are not the main verb." },
    ],
  },
  {
    slug: "syn-because-i-have-you-in-my-heart",
    title: "Because I have you in my heart",
    aim: "Hear τὸ ἔχειν as an articular infinitive, with με as its accusative subject.",
    practices: ["ἐστιν is the main verb", "ἔχειν is not a finite verb"],
    passage: { reference: "Philippians 1:7", href: read("Philippians", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The article on the infinitive",
        body: "ἐστιν is the main verb: it is right. φρονεῖν is an infinitive, to think this, the thing that is right for me. It is not the main verb. διά with τὸ ἔχειν gives the reason: because of my holding you in my heart. The article makes the infinitive a noun. με is accusative, the subject of ἔχειν. ὑμᾶς is the object. ὄντας at the end of the verse is a participle, you being sharers, not a finite verb.",
      },
    ],
    steps: [
      {
        title: "It is right for me to think this",
        body: "The being-right is the finite verb. The thinking is an infinitive.",
        lines: [
          {
            form: "καθώς ἐστιν δίκαιον ἐμοὶ τοῦτο φρονεῖν",
            sound: "ka-THOCE es-TIN DEE-kahee-on e-MOY TOO-to fro-NIN",
            gloss: "It is right for me to feel this way",
            note: "ἐστιν is the main verb. φρονεῖν is an infinitive.",
            href: "/lexicon/G1510",
          },
        ],
      },
      {
        title: "Because of my holding you",
        body: "The article and the accusative subject show an infinitive used as a noun.",
        lines: [
          {
            form: "διὰ τὸ ἔχειν με ἐν τῇ καρδίᾳ ὑμᾶς",
            sound: "dee-A to E-khin me en tay kar-DEE-a hoo-MAS",
            gloss: "because I hold you in my heart",
            note: "τὸ ἔχειν is an articular infinitive. με is its subject.",
            href: "/lexicon/G2192",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Which verb is the main verb?", answer: "ἐστιν, it is right." },
      { prompt: "What is τὸ ἔχειν, and what is με?", answer: "An articular infinitive, the holding. με is its accusative subject." },
      { prompt: "What is φρονεῖν?", answer: "An infinitive, to think this. It is not the main verb." },
    ],
  },
  {
    slug: "syn-to-live-is-christ",
    title: "To live is Christ",
    aim: "Hear a sentence with no finite verb, and the articular infinitives as the subjects.",
    practices: ["τὸ ζῆν and τὸ ἀποθανεῖν are subjects", "Χριστός and κέρδος are predicates"],
    passage: { reference: "Philippians 1:21", href: read("Philippians", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "No finite verb",
        body: "There is no finite verb. ἐμοί is dative: for me. τὸ ζῆν is an articular infinitive, the subject: to live. Χριστός is the predicate. τὸ ἀποθανεῖν is the second subject: to die. κέρδος is its predicate: gain. The article makes each infinitive a noun. Abbott-Smith treats the articular infinitive as a noun of action. γάρ is postpositive.",
      },
    ],
    steps: [
      {
        title: "To live is Christ",
        body: "Read the infinitive with the article as the subject. Christ is what it is.",
        lines: [
          {
            form: "Ἐμοὶ γὰρ τὸ ζῆν Χριστὸς",
            sound: "e-MOY gar to DZAYN khris-TOS",
            gloss: "For to me to live is Christ",
            note: "No finite verb. τὸ ζῆν is the subject.",
            href: "/lexicon/G2198",
          },
        ],
      },
      {
        title: "To die is gain",
        body: "The same shape, with a second articular infinitive.",
        lines: [
          {
            form: "καὶ τὸ ἀποθανεῖν κέρδος",
            sound: "kahee to a-po-tha-NIN KER-dos",
            gloss: "and to die is gain",
            note: "τὸ ἀποθανεῖν is the subject. κέρδος is the predicate.",
            href: "/lexicon/G599",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is the finite verb of Philippians 1:21?", answer: "None is written." },
      { prompt: "What is τὸ ζῆν?", answer: "An articular infinitive, the subject: to live. Χριστός is the predicate." },
      { prompt: "What case is ἐμοί?", answer: "Dative: for me." },
    ],
  },
  {
    slug: "syn-so-that-i-may-hear-of-you",
    title: "So that I may hear of you",
    aim: "Hear ἵνα ἀκούω as purpose, and keep στήκετε inside ὅτι.",
    practices: ["πολιτεύεσθε is the command", "The purpose verb is ἀκούω, not στήκετε"],
    passage: { reference: "Philippians 1:27", href: read("Philippians", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "In order that I may hear",
        body: "πολιτεύεσθε is present imperative, the main verb: let your manner of life be worthy. ἵνα ἀκούω means in order that I may hear. This ἵνα is purpose. ἀκούω is the purpose verb. ἐλθών, ἰδών, and ἀπών are participles inside the ἵνα: whether coming and seeing or being absent. They are not main verbs. στήκετε sits inside ὅτι, the content of what he hopes to hear: that you are standing firm. It is not the purpose verb.",
      },
    ],
    steps: [
      {
        title: "Live worthy of the gospel",
        body: "The imperative is the command.",
        lines: [
          {
            form: "μόνον ἀξίως τοῦ εὐαγγελίου τοῦ Χριστοῦ πολιτεύεσθε",
            sound: "MO-non ax-EE-oce too yoo-ang-ghe-LEE-oo too khris-TOO po-lee-TYOO-es-the",
            gloss: "Only let your manner of life be worthy of the gospel of Christ",
            note: "πολιτεύεσθε is the main verb.",
            href: "/lexicon/G4176",
          },
        ],
      },
      {
        title: "So that I may hear",
        body: "The purpose is the hearing. The standing is what he would hear.",
        lines: [
          {
            form: "ἵνα εἴτε ἐλθὼν καὶ ἰδὼν ὑμᾶς εἴτε ἀπὼν ἀκούω",
            sound: "HEE-na EE-te el-THON kahee ee-DON hoo-MAS EE-te a-PON a-KOO-o",
            gloss: "so that whether I come and see you or am absent, I may hear",
            note: "Purpose. ἀκούω is the verb inside ἵνα. The -ων words are participles.",
            href: "/lexicon/G2443",
          },
          {
            form: "ὅτι στήκετε ἐν ἑνὶ πνεύματι",
            sound: "HO-tee STAY-ke-te en he-NEE PNYOO-ma-tee",
            gloss: "that you are standing firm in one spirit",
            note: "στήκετε is inside ὅτι, the content of the hearing.",
            href: "/lexicon/G3754",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does this ἵνα mean in order that?", answer: "Yes. Live worthily in order that I may hear of you." },
      { prompt: "Which verb is the purpose verb?", answer: "ἀκούω. στήκετε is inside ὅτι, not the purpose." },
      { prompt: "Which word is the main verb of the command?", answer: "πολιτεύεσθε. ἐλθών, ἰδών, and ἀπών are participles." },
    ],
  },
  {
    slug: "syn-it-has-been-granted-to-you",
    title: "It has been granted to you",
    aim: "Hear the gift named by articular infinitives, not by ἵνα.",
    practices: ["ἐχαρίσθη sits inside ὅτι", "τὸ πιστεύειν and τὸ πάσχειν are not finite verbs"],
    passage: { reference: "Philippians 1:29", href: read("Philippians", 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "The grant, named by infinitives",
        body: "The verse opens with ὅτι, for, because. ἐχαρίσθη is the finite verb inside that ὅτι: it has been granted to you. It is aorist passive. The English is it has been granted. The two articular infinitives name what was granted: τὸ πιστεύειν, the believing, and τὸ πάσχειν, the suffering. They are not main verbs, and the verse does not use ἵνα to say it. ὑμῖν is dative, to you.",
      },
    ],
    steps: [
      {
        title: "For it was granted to you",
        body: "The granting is inside because. It is the finite verb of this verse.",
        lines: [
          {
            form: "ὅτι ὑμῖν ἐχαρίσθη",
            sound: "HO-tee hoo-MIN e-kha-RIS-thay",
            gloss: "For it has been granted to you",
            note: "ἐχαρίσθη is aorist passive, inside ὅτι.",
            href: "/lexicon/G5483",
          },
        ],
      },
      {
        title: "To believe and to suffer",
        body: "The article makes each infinitive the thing that was granted.",
        lines: [
          {
            form: "οὐ μόνον τὸ εἰς αὐτὸν πιστεύειν ἀλλὰ καὶ τὸ ὑπὲρ αὐτοῦ πάσχειν",
            sound: "oo MO-non to ice ow-TON pis-TYOO-in al-LA kahee to hoo-PER ow-TOO PAS-khin",
            gloss: "not only to believe in him but also to suffer for his sake",
            note: "Articular infinitives. Not ἵνα, and not finite verbs.",
            href: "/lexicon/G4100",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does ἐχαρίσθη sit?", answer: "Inside ὅτι. It is the finite verb of this because-clause." },
      { prompt: "What names the thing granted?", answer: "The articular infinitives τὸ πιστεύειν and τὸ πάσχειν. Not ἵνα." },
      { prompt: "What tense is ἐχαρίσθη?", answer: "Aorist passive. The English is it has been granted." },
    ],
  },
  {
    slug: "syn-that-you-may-be-blameless",
    title: "That you may be blameless",
    aim: "Hear ἵνα γένησθε as purpose after the command to do all things.",
    practices: ["ποιεῖτε is the main verb", "γένησθε sits inside purpose ἵνα"],
    passage: { reference: "Philippians 2:14–15", href: read("Philippians", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Do this, in order that",
        body: "ποιεῖτε is present imperative, the main verb: do all things. χωρὶς with the genitive means without. ἵνα γένησθε means in order that you may become blameless. This ἵνα is purpose. γένησθε sits inside it, so it is not the main verb. φαίνεσθε sits inside the relative ἐν οἷς, among whom you shine, so it is not the main verb either.",
      },
    ],
    steps: [
      {
        title: "Do all things",
        body: "The imperative is the command. The without-phrase is not a verb.",
        lines: [
          {
            form: "πάντα ποιεῖτε χωρὶς γογγυσμῶν καὶ διαλογισμῶν",
            sound: "PAN-ta poy-EE-te kho-RIS gong-goos-MON kahee dee-a-lo-ghis-MON",
            gloss: "Do all things without grumbling or disputing",
            note: "ποιεῖτε is the main verb.",
            href: "/lexicon/G4160",
          },
        ],
      },
      {
        title: "In order that you may be",
        body: "The ἵνα tells the purpose of the doing.",
        lines: [
          {
            form: "ἵνα γένησθε ἄμεμπτοι καὶ ἀκέραιοι τέκνα θεοῦ",
            sound: "HEE-na GHE-nays-the A-memp-toy kahee a-KE-rahee-oy TEK-na the-OO",
            gloss: "that you may be blameless and innocent",
            note: "Purpose. γένησθε is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does this ἵνα mean in order that?", answer: "Yes. Do all things in order that you may be blameless." },
      { prompt: "Which verb is the main verb?", answer: "ποιεῖτε. γένησθε is inside ἵνα." },
      { prompt: "What is γένησθε?", answer: "The verb inside ἵνα, in order that you may become. ποιεῖτε is the main verb." },
    ],
  },
  {
    slug: "syn-lest-i-have-sorrow",
    title: "Lest I should have sorrow upon sorrow",
    aim: "Hear ἵνα μή as negative purpose, lest, and σχῶ as the verb inside it.",
    practices: ["ἠλέησεν is the main verb of the mercy", "σχῶ sits inside ἵνα μή"],
    passage: { reference: "Philippians 2:27", href: read("Philippians", 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "In order that I might not",
        body: "ἠσθένησεν is the verb of the first clause: he was ill. ἠλέησεν is the main verb of the mercy: but God had mercy on him, and on me. ἵνα μὴ σχῶ means in order that I might not have, lest I should have sorrow upon sorrow. This ἵνα is purpose. σχῶ is aorist subjunctive inside ἵνα, so it is not the main verb.",
      },
    ],
    steps: [
      {
        title: "God had mercy",
        body: "The mercy is the finite verb of this clause.",
        lines: [
          {
            form: "ἀλλ᾽ ὁ θεὸς ἠλέησεν αὐτόν οὐκ αὐτὸν δὲ μόνον ἀλλὰ καὶ ἐμέ",
            sound: "all ho the-OS ay-LE-ay-sen ow-TON ook ow-TON de MO-non al-LA kahee e-ME",
            gloss: "But God had mercy on him, and not only on him but on me also",
            note: "ἠλέησεν is the main verb.",
            href: "/lexicon/G1653",
          },
        ],
      },
      {
        title: "Lest I should have sorrow",
        body: "The ἵνα μή is the purpose of the mercy, the thing it was meant to prevent.",
        lines: [
          {
            form: "ἵνα μὴ λύπην ἐπὶ λύπην σχῶ",
            sound: "HEE-na may LOO-payn e-PEE LOO-payn skho",
            gloss: "lest I should have sorrow upon sorrow",
            note: "Negative purpose. σχῶ is inside ἵνα.",
            href: "/lexicon/G2443",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Does ἵνα μὴ σχῶ mean in order that?", answer: "Yes, negative purpose: lest I should have sorrow upon sorrow." },
      { prompt: "Which verb is the main verb of the mercy?", answer: "ἠλέησεν. σχῶ is inside ἵνα." },
      { prompt: "What mood is σχῶ?", answer: "Aorist subjunctive, inside ἵνα μή." },
    ],
  },
  {
    slug: "syn-these-i-have-counted-loss",
    title: "These I have counted loss",
    aim: "Keep ἦν inside the relative, and hear ἥγημαι as the main verb.",
    practices: ["ἅτινα ἦν is not the main clause", "ταῦτα ἥγημαι picks the relative up"],
    passage: { reference: "Philippians 3:7", href: read("Philippians", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Whatever things, these",
        body: "ἅτινα ἦν μοι κέρδη is a relative clause: whatever things were gains to me. ἦν sits inside the relative, so it is not the main verb. μοι is dative, to me. ταῦτα picks those things up. ἥγημαι is the main verb, perfect: I have counted them loss. The English is I counted. Keep that sense, and name the Greek perfect. ζημίαν is the predicate of the counting.",
      },
    ],
    steps: [
      {
        title: "Whatever things were gains",
        body: "The were stays inside the relative.",
        lines: [
          {
            form: "ἅτινα ἦν μοι κέρδη",
            sound: "HA-tee-na ayn moy KER-day",
            gloss: "whatever gain I had",
            note: "ἦν is inside ἅτινα.",
            href: "/lexicon/G3748",
          },
        ],
      },
      {
        title: "These I have counted loss",
        body: "ταῦτα resumes the relative. The perfect is the main verb.",
        lines: [
          {
            form: "ταῦτα ἥγημαι διὰ τὸν Χριστὸν ζημίαν",
            sound: "TOW-ta HAY-ghay-mahee dee-A ton khris-TON dzay-MEE-an",
            gloss: "I counted as loss for the sake of Christ",
            note: "ἥγημαι is perfect, the main verb.",
            href: "/lexicon/G2233",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does ἦν sit?", answer: "Inside the relative ἅτινα. It is not the main verb." },
      { prompt: "What does ταῦτα do?", answer: "It picks up the relative: these things." },
      { prompt: "What tense is ἥγημαι?", answer: "Perfect. The English is I counted. It is the main verb." },
    ],
  },
  {
    slug: "syn-not-that-i-have-already",
    title: "Not that I have already obtained",
    aim: "Hear οὐχ ὅτι as not that, and διώκω as the main verb.",
    practices: ["ἔλαβον and τετελείωμαι sit inside οὐχ ὅτι", "καταλάβω sits inside εἰ"],
    passage: { reference: "Philippians 3:12", href: read("Philippians", 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Not that, but I press on",
        body: "οὐχ ὅτι means not that. ἔλαβον and τετελείωμαι sit inside it, so they are not the claim of the sentence. τετελείωμαι is perfect: I have been made perfect. διώκω is the main verb: but I press on. καταλάβω is aorist subjunctive inside εἰ καί, if I may also lay hold. It is not the main verb. κατελήμφθην sits inside the relative ἐφ᾽ ᾧ, because of which I was laid hold of. It is not the main verb.",
      },
    ],
    steps: [
      {
        title: "Not that I already obtained",
        body: "The not-that withdraws the claim. Those verbs stay inside it.",
        lines: [
          {
            form: "οὐχ ὅτι ἤδη ἔλαβον ἢ ἤδη τετελείωμαι",
            sound: "ookh HO-tee AY-day E-la-bon ay AY-day te-te-LEE-o-mahee",
            gloss: "Not that I have already obtained this or am already perfect",
            note: "Both verbs sit inside οὐχ ὅτι.",
            href: "/lexicon/G3754",
          },
        ],
      },
      {
        title: "I press on",
        body: "This present is the claim. The laying-hold stays inside if, and inside the relative.",
        lines: [
          {
            form: "διώκω δὲ εἰ καὶ καταλάβω ἐφ᾽ ᾧ καὶ κατελήμφθην",
            sound: "dee-O-ko de ee kahee ka-ta-LA-bo ef ho kahee ka-te-LAYMF-thayn",
            gloss: "but I press on to make it my own, because I was made his own",
            note: "διώκω is the main verb. καταλάβω is inside εἰ. κατελήμφθην is inside ᾧ.",
            href: "/lexicon/G1377",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does οὐχ ὅτι do to ἔλαβον?", answer: "It makes it not that I obtained. ἔλαβον is not the main verb." },
      { prompt: "Which verb is the main verb?", answer: "διώκω, I press on." },
      { prompt: "Where do καταλάβω and κατελήμφθην sit?", answer: "καταλάβω is inside εἰ. κατελήμφθην is inside the relative ἐφ᾽ ᾧ." },
    ],
  },
  {
    slug: "syn-so-stand-firm",
    title: "So stand firm in the Lord",
    aim: "Hear ὥστε with an imperative as a command, and στήκετε as the main verb.",
    practices: ["This ὥστε does not take an infinitive", "στήκετε is the main verb"],
    passage: { reference: "Philippians 4:1", href: read("Philippians", 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Therefore, stand",
        body: "ὥστε here introduces a command, not an infinitive of result. στήκετε is present imperative, the main verb: stand firm. There is no other finite verb. ἀδελφοί, ἀγαπητοί, and ἐπιπόθητοι are vocatives. χαρὰ καὶ στέφανός names them further, my joy and crown, with no verb of its own. οὕτως means thus, in this way.",
      },
    ],
    steps: [
      {
        title: "Therefore, my brothers",
        body: "ὥστε turns the appeal into the next command. The names are vocative.",
        lines: [
          {
            form: "Ὥστε ἀδελφοί μου ἀγαπητοὶ καὶ ἐπιπόθητοι χαρὰ καὶ στέφανός μου",
            sound: "HOS-te a-del-FOY moo a-ga-pay-TOY kahee e-pee-PO-thay-toy kha-RA kahee STE-fa-nos moo",
            gloss: "Therefore, my brothers, whom I love and long for, my joy and crown",
            note: "ὥστε with a command, not with an infinitive. The nouns are vocative.",
            href: "/lexicon/G5620",
          },
        ],
      },
      {
        title: "Stand firm",
        body: "This imperative is the main verb. Nothing else in the verse is finite.",
        lines: [
          {
            form: "οὕτως στήκετε ἐν κυρίῳ",
            sound: "HOO-toce STAY-ke-te en koo-REE-o",
            gloss: "stand firm thus in the Lord",
            note: "στήκετε is the main verb.",
            href: "/lexicon/G4739",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is στήκετε?", answer: "Present imperative. It is the main verb." },
      { prompt: "How is this ὥστε different from a result infinitive?", answer: "It introduces a command. There is no infinitive." },
      { prompt: "Is there another finite verb in the verse?", answer: "No." },
    ],
  },
  {
    slug: "syn-think-about-these-things",
    title: "Think about these things",
    aim: "Keep ἐστίν inside the first ὅσα, and hear λογίζεσθε as the main verb.",
    practices: ["The later ὅσα clauses do not write a new verb", "ταῦτα λογίζεσθε is the command"],
    passage: { reference: "Philippians 4:8", href: read("Philippians", 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Whatever is true, these things",
        body: "Only the first ὅσα writes ἐστίν: whatever is true. That verb sits inside ὅσα, so it is not the main verb. The later ὅσα clauses, honorable, just, pure, lovely, commendable, do not write a new verb. εἴ τις ἀρετή and εἴ τις ἔπαινος are if there is any virtue, if any praise, again with the verb unwritten. ταῦτα gathers all of them. λογίζεσθε is present imperative, the main verb: think about these things.",
      },
    ],
    steps: [
      {
        title: "Whatever is true",
        body: "The is belongs to the first whatever. The other whatever-lines borrow it.",
        lines: [
          {
            form: "ὅσα ἐστὶν ἀληθῆ ὅσα σεμνά ὅσα δίκαια ὅσα ἁγνά ὅσα προσφιλῆ ὅσα εὔφημα",
            sound: "HO-sa es-TIN a-lay-THAY HO-sa sem-NA HO-sa DEE-kahee-a HO-sa hag-NA HO-sa pros-fee-LAY HO-sa YOO-fay-ma",
            gloss: "whatever is true, whatever is honorable, whatever is just, whatever is pure, whatever is lovely, whatever is commendable",
            note: "ἐστίν is inside the first ὅσα. The later clauses do not write it again.",
            href: "/lexicon/G3745",
          },
        ],
      },
      {
        title: "Think about these things",
        body: "ταῦτα points back to every ὅσα and every εἰ. The imperative is the command.",
        lines: [
          {
            form: "εἴ τις ἀρετὴ καὶ εἴ τις ἔπαινος ταῦτα λογίζεσθε",
            sound: "ee tis a-re-TAY kahee ee tis E-pahee-nos TOW-ta lo-GHEE-dzes-the",
            gloss: "if there is any excellence, if there is anything worthy of praise, think about these things",
            note: "λογίζεσθε is the main verb. The εἰ clauses write no finite verb.",
            href: "/lexicon/G3049",
          },
        ],
      },
    ],
    checks: [
      { prompt: "Where does ἐστίν sit?", answer: "Inside the first ὅσα. It is not the main verb." },
      { prompt: "Why do the later ὅσα clauses have no verb?", answer: "They continue the first ὅσα ἐστίν. The verb is not written again." },
      { prompt: "Which word is the main verb?", answer: "λογίζεσθε, think. ταῦτα gathers the list." },
    ],
  },
  {
    slug: "syn-not-that-i-seek-the-gift",
    title: "Not that I seek the gift",
    aim: "Hear the first ἐπιζητῶ inside οὐχ ὅτι, and the second as the claim.",
    practices: ["οὐχ ὅτι means not that", "The ἀλλά clause is the assertion"],
    passage: { reference: "Philippians 4:17", href: read("Philippians", 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: "Not that, but I seek",
        body: "οὐχ ὅτι ἐπιζητῶ τὸ δόμα means not that I seek the gift. That ἐπιζητῶ sits inside οὐχ ὅτι, so it is not the claim. ἀλλ᾽ ἐπιζητῶ is the claim: but I seek the fruit. The second ἐπιζητῶ is the main verb. τὸν πλεονάζοντα is a participle, increasing, not a finite verb. εἰς λόγον ὑμῶν is to your account.",
      },
    ],
    steps: [
      {
        title: "Not that I seek the gift",
        body: "The not-that takes the seeking off the table.",
        lines: [
          {
            form: "οὐχ ὅτι ἐπιζητῶ τὸ δόμα",
            sound: "ookh HO-tee e-pee-dzay-TO to DO-ma",
            gloss: "Not that I seek the gift",
            note: "This ἐπιζητῶ is inside οὐχ ὅτι.",
            href: "/lexicon/G3754",
          },
        ],
      },
      {
        title: "But I seek the fruit",
        body: "The same verb, now the real claim. The increasing is a participle.",
        lines: [
          {
            form: "ἀλλ᾽ ἐπιζητῶ τὸν καρπὸν τὸν πλεονάζοντα εἰς λόγον ὑμῶν",
            sound: "all e-pee-dzay-TO ton kar-PON ton ple-o-NA-dzon-ta ice LO-gon hoo-MON",
            gloss: "but I seek the fruit that increases to your credit",
            note: "This ἐπιζητῶ is the main verb. πλεονάζοντα is a participle.",
            href: "/lexicon/G1934",
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the first ἐπιζητῶ express?", answer: "Not that I seek the gift. It sits inside οὐχ ὅτι." },
      { prompt: "Which ἐπιζητῶ is the main verb?", answer: "The second, after ἀλλά: I seek the fruit." },
      { prompt: "What is τὸν πλεονάζοντα?", answer: "A participle, the fruit that increases. It is not a finite verb." },
    ],
  },
]
