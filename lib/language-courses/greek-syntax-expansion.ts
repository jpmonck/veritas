import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

// Expansion round: Mark, 1 John, and Philippians.
export const greekSyntaxExpansionLessons: CourseLesson[] = [
  {
    slug: "syn-mark-1-11-voice",
    title: "The voice from the heavens",
    aim: "Hear ἐγένετο as a coming-to-be, then εἰ as the verb that names the Son.",
    practices: ["ἐγένετο is not ἦν", "σὺ εἶ carries the identification"],
    passage: { reference: "Mark 1:11", href: read("Mark", 1) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Two verbs, two jobs",
        body: "The sentence opens with ἐγένετο, came to be: the voice came. The words from heaven then use εἰ, present indicative of εἰμί: you are. Mark could have written ἦν, was, but he writes ἐγένετο for the arrival of the voice and εἰ for the identity of the Son. The aorist εὐδόκησα closes the line: I was well pleased.",
      },
    ],
    steps: [
      {
        title: "The voice arrives",
        body: "ἐγένετο is second aorist middle, third singular. It reports an event, not a state.",
        lines: [
          {
            form: "καὶ φωνὴ ἐγένετο ἐκ τῶν οὐρανῶν",
            sound: "kahee fo-NAY e-GHE-ne-to ek ton oo-ra-NON",
            gloss: "and a voice came out of the heavens", note: "ἐγένετο second aorist middle indicative, third singular.", href: '/lexicon/G1096',
          },
        ],
      },
      {
        title: "The identification",
        body: "σύ is emphatic. εἶ is present indicative, second singular.",
        lines: [
          {
            form: "σὺ εἶ ὁ υἱός μου ὁ ἀγαπητός",
            sound: "SOO ee ho hwee-OS moo ho a-ga-pay-TOS",
            gloss: "you are my beloved Son", note: "εἶ present active indicative of εἰμί; ὁ ἀγαπητός attributive.", href: '/lexicon/G1510',
          },
          {
            form: "ἐν σοὶ εὐδόκησα",
            sound: "en soy yoo-DO-kay-sa",
            gloss: "in you I was well pleased", note: "Aorist active indicative, first singular.", href: '/lexicon/G2106',
          },
        ],
      },
    ],
    checks: [
      { prompt: "Why does Mark use ἐγένετο for the voice?", answer: "It reports the arrival of the voice as an event: a voice came." },
      { prompt: "What does εἶ mean, and what verb is it from?", answer: "You are, present indicative second singular of εἰμί." },
      { prompt: "What tense is εὐδόκησα?", answer: "Aorist active: I was well pleased." },
    ],
  },
  {
    slug: "syn-mark-2-5-forgiven",
    title: "Forgiven, present tense",
    aim: "Hear ἀφίενταί as a present passive, and τέκνον as a vocative.",
    practices: ["ἀφίενταί is present, not aorist", "The sins are the subject"],
    passage: { reference: "Mark 2:5", href: read("Mark", 2) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Present passive",
        body: "Jesus says τέκνον, child, in the vocative. The statement about sins is ἀφίενταί σου αἱ ἁμαρτίαι. The verb is present passive indicative, third plural, and the subject is αἱ ἁμαρτίαι, sins. The present does not mean the forgiveness is repeated; it presents it as happening in the saying. The dative σου is the possessor: your sins.",
      },
    ],
    steps: [
      {
        title: "The address",
        body: "τέκνον is vocative singular neuter. It is not the subject of the sentence.",
        lines: [
          {
            form: "τῷ παραλυτικῷ· τέκνον",
            sound: "to pa-ra-loo-tee-KO TEK-non",
            gloss: "to the paralytic: child", note: "παραλυτικῷ dative; τέκνον vocative.", href: '/lexicon/G5043',
          },
        ],
      },
      {
        title: "The forgiveness",
        body: "The verb is passive, and the sins are its subject.",
        lines: [
          {
            form: "ἀφίενταί σου αἱ ἁμαρτίαι",
            sound: "a-fee-en-TAHEE soo hahee ha-mar-TEE-ahee",
            gloss: "your sins are forgiven", note: "Present passive indicative, third plural; ἁμαρτίαι subject.", href: '/lexicon/G0863',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense and voice is ἀφίενταί?", answer: "Present passive indicative, third plural: are being forgiven." },
      { prompt: "What is the subject of ἀφίενταί?", answer: "αἱ ἁμαρτίαι, the sins." },
      { prompt: "What case is τέκνον?", answer: "Vocative singular: the one addressed." },
    ],
  },
  {
    slug: "syn-mark-4-39-silence",
    title: "Silence, and be still",
    aim: "Hear σιώπα as a present imperative and πεφίμωσο as a perfect imperative.",
    practices: ["Two different imperative tenses", "πεφίμωσο is passive in form"],
    passage: { reference: "Mark 4:39", href: read("Mark", 4) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Two commands to the sea",
        body: "Jesus rebukes the wind and speaks to the sea. σιώπα is present active imperative, second singular: be silent. πεφίμωσο is perfect passive imperative: be muzzled, and stay that way. The perfect imperative is rare; it commands a state that is to continue. εἶπεν introduces both commands, and ἐγένετο then reports the calm.",
      },
    ],
    steps: [
      {
        title: "The two imperatives",
        body: "Both verbs are commands. The first is present, the second perfect.",
        lines: [
          {
            form: "σιώπα, πεφίμωσο",
            sound: "see-O-pa pe-FEE-mo-so",
            gloss: "be silent, be muzzled", note: "σιώπα present active imperative; πεφίμωσο perfect passive imperative.", href: '/lexicon/G5392',
          },
        ],
      },
      {
        title: "The calm",
        body: "ἐγένετο here means there was, and it introduces the result.",
        lines: [
          {
            form: "καὶ ἐγένετο γαλήνη μεγάλη",
            sound: "kahee e-GHE-ne-to ga-LAY-nay me-GA-lay",
            gloss: "and there was a great calm", note: "ἐγένετο second aorist middle indicative; γαλήνη nominative subject.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is σιώπα?", answer: "Present active imperative: be silent, and keep silent." },
      { prompt: "What does the perfect imperative πεφίμωσο add?", answer: "It commands a state that is to continue: be muzzled, and stay so." },
      { prompt: "What does ἐγένετο mean in the last clause?", answer: "There was: and there was a great calm." },
    ],
  },
  {
    slug: "syn-mark-5-34-saved",
    title: "Your faith has saved you",
    aim: "Hear the perfect σέσωκέν σε and the present imperative ἴσθι.",
    practices: ["σέσωκέν is perfect", "ἴσθι is a form of εἰμί"],
    passage: { reference: "Mark 5:34", href: read("Mark", 5) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "A standing result",
        body: "σέσωκέν σε is perfect active indicative, third singular: has healed you, with the result standing. The aorist would report the healing as an event; the perfect presents the woman as healed. ἴσθι is present active imperative of εἰμί: be. ὑγιής is the predicate adjective: healthy. The command is to continue in the state the healing has produced.",
      },
    ],
    steps: [
      {
        title: "The healing",
        body: "The subject is ἡ πίστις σου. The verb is perfect, and σε is the object.",
        lines: [
          {
            form: "ἡ πίστις σου σέσωκέν σε",
            sound: "hay PEE-stis soo se-so-KEN se",
            gloss: "your faith has healed you", note: "Perfect active indicative, third singular.", href: '/lexicon/G4982',
          },
        ],
      },
      {
        title: "The command",
        body: "ἴσθι is the imperative of εἰμί. The adjective is predicate.",
        lines: [
          {
            form: "ὕπαγε εἰς εἰρήνην καὶ ἴσθι ὑγιὴς",
            sound: "HOO-pa-ghe ice ee-RAY-nayn kahee EE-sthee hoo-ghee-ACE",
            gloss: "go in peace and be healthy", note: "ὕπαγε present imperative; ἴσθι present imperative of εἰμί.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is σέσωκέν?", answer: "Perfect active: has healed, with the result standing." },
      { prompt: "What verb does ἴσθι belong to?", answer: "εἰμί. It is the present imperative: be." },
      { prompt: "What is ὑγιής?", answer: "Nominative singular predicate adjective: healthy." },
    ],
  },
  {
    slug: "syn-mark-6-50-i-am",
    title: "I am; do not fear",
    aim: "Hear ἐγώ εἰμι without a predicate, and μή with the present imperative.",
    practices: ["ἐγώ εἰμι stands alone", "μὴ φοβεῖσθε is a prohibition"],
    passage: { reference: "Mark 6:50", href: read("Mark", 6) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The absolute εἰμι",
        body: "The disciples see him on the sea and are troubled. He says θαρσεῖτε, take courage, then ἐγώ εἰμι, I am, with no predicate supplied, then μὴ φοβεῖσθε, do not fear. The pronoun ἐγώ is expressed though the verb already marks first person; that makes the statement emphatic. The prohibition uses μή with the present imperative, which normally forbids an ongoing action.",
      },
    ],
    steps: [
      {
        title: "The command to take courage",
        body: "θαρσεῖτε is present imperative, second plural.",
        lines: [
          {
            form: "θαρσεῖτε, ἐγώ εἰμι, μὴ φοβεῖσθε",
            sound: "thar-SEE-te e-GO ee-MEE may fo-BEE-sthe",
            gloss: "take courage, I am; do not fear", note: "θαρσεῖτε and φοβεῖσθε present imperatives; εἰμι present indicative.", href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: "The prohibition",
        body: "μή with the present imperative forbids continuing to do what is already happening.",
        lines: [
          {
            form: "μὴ φοβεῖσθε",
            sound: "may fo-BEE-sthe",
            gloss: "do not be afraid", note: "μή with present middle/passive imperative, second plural.", href: '/lexicon/G5399',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What predicate follows ἐγώ εἰμι?", answer: "None. The statement stands without a predicate." },
      { prompt: "Why is ἐγώ expressed?", answer: "For emphasis: I myself am." },
      { prompt: "What does μή with the present imperative normally forbid?", answer: "An ongoing action: stop being afraid." },
    ],
  },
  {
    slug: "syn-mark-8-29-you-are",
    title: "You are the Christ",
    aim: "Hear σύ as an emphatic pronoun and εἶ as the verb of the confession.",
    practices: ["σύ is expressed for contrast", "εἶ is present indicative"],
    passage: { reference: "Mark 8:29", href: read("Mark", 8) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The confession",
        body: "Jesus asks τίνα με λέγετε εἶναι, whom do you say me to be. The infinitive εἶναι depends on λέγετε. Peter answers σὺ εἶ ὁ χριστός. The pronoun σύ is unnecessary, since εἶ already marks second person, but it sets Peter’s answer over against what others say. ὁ χριστός has the article and is the predicate nominative.",
      },
    ],
    steps: [
      {
        title: "The question",
        body: "The infinitive εἶναι completes the statement about what is said.",
        lines: [
          {
            form: "ὑμεῖς δὲ τίνα με λέγετε εἶναι",
            sound: "hoo-MICE de TEE-na me LE-ghe-te EE-nahee",
            gloss: "but you, whom do you say me to be", note: "λέγετε present indicative; εἶναι present infinitive of εἰμί.", href: '/lexicon/G1511',
          },
        ],
      },
      {
        title: "The answer",
        body: "σύ is emphatic. εἶ is the finite verb.",
        lines: [
          {
            form: "σὺ εἶ ὁ χριστός",
            sound: "SOO ee ho khree-STOS",
            gloss: "you are the Christ", note: "εἶ present active indicative, second singular.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the infinitive εἶναι depend on?", answer: "λέγετε: whom do you say me to be." },
      { prompt: "Why is σύ expressed in the answer?", answer: "For emphasis and contrast with what others say." },
      { prompt: "What is ὁ χριστός in the clause?", answer: "Predicate nominative with the article." },
    ],
  },
  {
    slug: "syn-mark-9-35-first-last",
    title: "First and last",
    aim: "Hear the conditional εἴ τις θέλει and the future ἔσται.",
    practices: ["εἴ with the indicative", "πρῶτος and ἔσχατος are predicate"],
    passage: { reference: "Mark 9:35", href: read("Mark", 9) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The condition and the reversal",
        body: "The sentence is εἴ τις θέλει πρῶτος εἶναι, ἔσται πάντων ἔσχατος. εἴ takes the indicative θέλει, so the condition is open: if anyone wants. εἶναι is the infinitive after θέλει, and πρῶτος is its predicate. The apodosis has ἔσται, future middle of εἰμί: he will be. πάντων is genitive plural after ἔσχατος.",
      },
    ],
    steps: [
      {
        title: "The condition",
        body: "The protasis names the desire. πρῶτος is predicate with εἶναι.",
        lines: [
          {
            form: "εἴ τις θέλει πρῶτος εἶναι",
            sound: "ee tis THE-lee PRO-tos EE-nahee",
            gloss: "if anyone wants to be first", note: "θέλει present indicative; εἶναι present infinitive; πρῶτος predicate.", href: '/lexicon/G2309',
          },
        ],
      },
      {
        title: "The reversal",
        body: "ἔσται is future. The predicates are ἔσχατος and διάκονος.",
        lines: [
          {
            form: "ἔσται πάντων ἔσχατος καὶ πάντων διάκονος",
            sound: "E-stahee PAN-ton E-skha-tos kahee PAN-ton dee-A-ko-nos",
            gloss: "he will be last of all and servant of all", note: "ἔσται future middle indicative of εἰμί; πάντων genitive plural.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is θέλει in the condition?", answer: "Indicative, present active: if anyone wants." },
      { prompt: "What tense is ἔσται?", answer: "Future middle indicative of εἰμί: he will be." },
      { prompt: "What case is πάντων?", answer: "Genitive plural after ἔσχατος and διάκονος." },
    ],
  },
  {
    slug: "syn-mark-10-21-one-thing",
    title: "One thing you lack",
    aim: "Hear ἕν σε ὑστερεῖ and the string of imperatives that follow.",
    practices: ["ὑστερεῖ takes an accusative person", "Count the imperatives"],
    passage: { reference: "Mark 10:21", href: read("Mark", 10) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The lack and the commands",
        body: "ἕν σε ὑστερεῖ is a small clause: one thing is lacking to you. The verb is present active, third singular, and σε is its accusative object. The commands that follow are all imperatives: ὕπαγε is present, πώλησον and δός are aorist, and δεῦρο and ἀκολούθει are present. ἕξεις is future, not imperative. The aorist participle ἄρας is textually uncertain and sits at the end in the corpus.",
      },
    ],
    steps: [
      {
        title: "The lack",
        body: "ἕν is the subject, and σε is the object of ὑστερεῖ.",
        lines: [
          {
            form: "ἕν σε ὑστερεῖ",
            sound: "hen se hoo-ste-REE",
            gloss: "one thing you lack", note: "ὑστερεῖ present active indicative, third singular; σε accusative.", href: '/lexicon/G5302',
          },
        ],
      },
      {
        title: "The commands",
        body: "Each imperative is a distinct act. ἕξεις breaks the series as a future promise.",
        lines: [
          {
            form: "ὕπαγε, ὅσα ἔχεις πώλησον καὶ δὸς τοῖς πτωχοῖς",
            sound: "HOO-pa-ghe HO-sa E-khice PO-lay-son kahee DOS toice pto-KHOICE",
            gloss: "go, sell whatever you have and give to the poor", note: "ὕπαγε present imperative; πώλησον and δός aorist imperatives.", href: '/lexicon/G4453',
          },
          {
            form: "καὶ ἕξεις θησαυρὸν ἐν οὐρανῷ",
            sound: "kahee HE-xice thay-sow-RON en oo-ra-NO",
            gloss: "and you will have treasure in heaven", note: "ἕξεις future active indicative, second singular.", href: '/lexicon/G2192',
          },
          {
            form: "καὶ δεῦρο, ἀκολούθει μοι",
            sound: "kahee DYOO-ro a-ko-LOO-thee moy",
            gloss: "and come, follow me", note: "δεῦρο and ἀκολούθει are imperatives.", href: '/lexicon/G0190',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What case is σε with ὑστερεῖ?", answer: "Accusative: one thing is lacking to you." },
      { prompt: "Which verb in the sentence is not an imperative?", answer: "ἕξεις, future indicative: you will have." },
      { prompt: "What tense are ὕπαγε, πώλησον, and δός?", answer: "ὕπαγε is present; πώλησον and δός are aorist." },
    ],
  },
  {
    slug: "syn-mark-12-31-love-command",
    title: "A future that commands",
    aim: "Hear ἀγαπήσεις as a future indicative doing the work of a command.",
    practices: ["Future indicative as imperative", "ὡς σεαυτόν is comparison"],
    passage: { reference: "Mark 12:31", href: read("Mark", 12) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The second commandment",
        body: "ἀγαπήσεις is future active indicative, second singular: you shall love. Greek can use the future to state a command, especially in citing law. The object is τὸν πλησίον σου, and ὡς σεαυτόν sets the measure. μείζων is a comparative predicate adjective, and ἔστιν is present. The verse closes the pair of commandments.",
      },
    ],
    steps: [
      {
        title: "The command",
        body: "The future form is the command. The object is the neighbour.",
        lines: [
          {
            form: "ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν",
            sound: "a-ga-PAY-sice ton play-SEE-on soo hos se-ow-TON",
            gloss: "you shall love your neighbour as yourself", note: "ἀγαπήσεις future active indicative, second singular.", href: '/lexicon/G0025',
          },
        ],
      },
      {
        title: "The comparison",
        body: "μείζων is comparative. The genitive τούτων depends on it.",
        lines: [
          {
            form: "μείζων τούτων ἄλλη ἐντολὴ οὐκ ἔστιν",
            sound: "MEE-dzon TOO-ton AL-lay en-to-LAY ook E-stin",
            gloss: "there is no other commandment greater than these", note: "μείζων comparative predicate; ἔστιν present indicative.", href: '/lexicon/G3173',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What form is ἀγαπήσεις?", answer: "Future active indicative, second singular, used as a command: you shall love." },
      { prompt: "What case is τούτων, and what does it depend on?", answer: "Genitive plural of comparison after μείζων." },
      { prompt: "What is the verb in the last clause?", answer: "ἔστιν, present indicative: there is." },
    ],
  },
  {
    slug: "syn-mark-14-36-abba",
    title: "Abba, Father",
    aim: "Hear the indeclinable αββα beside the vocative ὁ πατήρ.",
    practices: ["αββα has no case ending", "πάντα δυνατά is verbless"],
    passage: { reference: "Mark 14:36", href: read("Mark", 14) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Two addresses",
        body: "αββα is Aramaic and is left indeclinable; Mark glosses it with ὁ πατήρ, Father, in the vocative. πάντα δυνατά σοι is verbless: all things are possible to you, with the dative of the person. παρένεγκε is second aorist imperative: take away. The last clause uses ἀλλά twice, first to reject his own will, then to affirm the Father’s.",
      },
    ],
    steps: [
      {
        title: "The address",
        body: "The Aramaic word is not declined. The Greek gloss is a vocative.",
        lines: [
          {
            form: "αββα, ὁ πατήρ",
            sound: "ab-BA ho pa-TAYR",
            gloss: "Abba, Father", note: "αββα indeclinable; ὁ πατήρ vocative singular.", href: '/lexicon/G3962',
          },
        ],
      },
      {
        title: "The petition",
        body: "The first clause has no verb. The imperative follows.",
        lines: [
          {
            form: "πάντα δυνατά σοι",
            sound: "PAN-ta doo-na-TA soy",
            gloss: "all things are possible to you", note: "Verbless clause; δυνατά predicate adjective; σοι dative.", href: '/lexicon/G1415',
          },
          {
            form: "παρένεγκε τὸ ποτήριον τοῦτο ἀπ᾽ ἐμοῦ",
            sound: "pa-RE-neng-ke to po-TAY-ree-on TOO-to ap e-MOO",
            gloss: "take this cup away from me", note: "Second aorist active imperative, second singular.", href: '/lexicon/G3911',
          },
        ],
      },
      {
        title: "The submission",
        body: "The two ἀλλά clauses set the human will against the divine one.",
        lines: [
          {
            form: "οὐ τί ἐγὼ θέλω ἀλλὰ τί σύ",
            sound: "oo TEE e-GO THE-lo al-LA TEE SOO",
            gloss: "not what I want, but what you want", note: "θέλω present active indicative; the second clause is verbless.", href: '/lexicon/G2309',
          },
        ],
      },
    ],
    checks: [
      { prompt: "Why does αββα have no case ending?", answer: "It is an indeclinable Aramaic word, glossed by the Greek vocative ὁ πατήρ." },
      { prompt: "What is the verb in πάντα δυνατά σοι?", answer: "There is none. The clause is verbless: all things are possible to you." },
      { prompt: "What tense is παρένεγκε?", answer: "Second aorist active imperative: take away." },
    ],
  },
  {
    slug: "syn-mark-15-34-forsaken",
    title: "Why have you forsaken me",
    aim: "Hear the vocative repeated and the aorist question εἰς τί ἐγκατέλιπές με.",
    practices: ["ὁ θεός μου is vocative", "εἰς τί asks why"],
    passage: { reference: "Mark 15:34", href: read("Mark", 15) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The cry",
        body: "The cry is introduced by ἐβόησεν and then given in Aramaic, followed by a Greek translation with ὅ ἐστιν. The address ὁ θεός μου ὁ θεός μου is vocative both times. εἰς τί means for what, that is, why. ἐγκατέλιπές is aorist active, second singular, with με as object. The verse is citation and translation at once.",
      },
    ],
    steps: [
      {
        title: "The address",
        body: "The vocative is repeated. ἐστιν introduces the translation.",
        lines: [
          {
            form: "ὁ θεός μου ὁ θεός μου",
            sound: "ho the-OS moo ho the-OS moo",
            gloss: "my God, my God", note: "Vocative, repeated; μου is genitive of possession.", href: '/lexicon/G2316',
          },
        ],
      },
      {
        title: "The question",
        body: "εἰς τί is the Greek idiom for why. The verb is aorist.",
        lines: [
          {
            form: "εἰς τί ἐγκατέλιπές με",
            sound: "ice TEE eng-ka-te-lee-PES me",
            gloss: "why have you forsaken me", note: "Aorist active indicative, second singular; με accusative.", href: '/lexicon/G1459',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What case is ὁ θεός μου?", answer: "Vocative: my God, addressed." },
      { prompt: "What does εἰς τί mean?", answer: "For what, that is, why." },
      { prompt: "What tense is ἐγκατέλιπές?", answer: "Aorist active, second singular: you forsake/have forsaken." },
    ],
  },
  {
    slug: "syn-1jn-1-9-confess",
    title: "If we confess",
    aim: "Hear ἐάν with the present subjunctive, then ἵνα with two aorist subjunctives.",
    practices: ["ἐάν takes the subjunctive", "The two ἵνα verbs are aorist"],
    passage: { reference: "1 John 1:9", href: read("1 John", 1) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Condition and result",
        body: "ἐὰν ὁμολογῶμεν is an open condition with the present subjunctive: if we confess, and go on confessing. The main clause is πιστός ἐστιν καὶ δίκαιος. The ἵνα clause then names what his faithfulness and justice lead him to do: ἀφῇ, he may forgive, and καθαρίσῃ, he may cleanse. Both are aorist subjunctives.",
      },
    ],
    steps: [
      {
        title: "The condition",
        body: "ἐάν takes the subjunctive, not the indicative.",
        lines: [
          {
            form: "ἐὰν ὁμολογῶμεν τὰς ἁμαρτίας ἡμῶν",
            sound: "e-AN ho-mo-lo-GO-men tas ha-mar-TEE-as hay-MON",
            gloss: "if we confess our sins", note: "ἐάν with present active subjunctive, first plural.", href: '/lexicon/G3670',
          },
        ],
      },
      {
        title: "The two results",
        body: "The adjectives are predicate. The ἵνα verbs are aorist subjunctive.",
        lines: [
          {
            form: "πιστός ἐστιν καὶ δίκαιος",
            sound: "pee-STOS e-STIN kahee DEE-kahee-os",
            gloss: "he is faithful and just", note: "Two predicate adjectives; ἐστιν present indicative.", href: '/lexicon/G4103',
          },
          {
            form: "ἵνα ἀφῇ ἡμῖν τὰς ἁμαρτίας",
            sound: "HEE-na a-FAY hay-MIN tas ha-mar-TEE-as",
            gloss: "so that he may forgive us our sins", note: "Aorist active subjunctive, third singular; ἡμῖν dative.", href: '/lexicon/G0863',
          },
          {
            form: "καὶ καθαρίσῃ ἡμᾶς ἀπὸ πάσης ἀδικίας",
            sound: "kahee ka-tha-REE-say hay-MAS a-PO PA-sace a-dee-KEE-as",
            gloss: "and cleanse us from all unrighteousness", note: "Aorist active subjunctive, third singular.", href: '/lexicon/G2511',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood follows ἐάν?", answer: "The subjunctive: ὁμολογῶμεν, if we confess." },
      { prompt: "What are the two verbs after ἵνα?", answer: "ἀφῇ and καθαρίσῃ, both aorist subjunctives." },
      { prompt: "What case is ἀδικίας?", answer: "Genitive singular after ἀπό." },
    ],
  },
  {
    slug: "syn-1jn-2-1-advocate",
    title: "An advocate with the Father",
    aim: "Hear ἵνα μὴ ἁμάρτητε and παράκλητον as the object of ἔχομεν.",
    practices: ["The purpose clause is aorist", "παράκλητον is accusative"],
    passage: { reference: "1 John 2:1", href: read("1 John", 2) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Purpose and provision",
        body: "The purpose clause is ἵνα μὴ ἁμάρτητε, with aorist subjunctive: so that you may not sin. The main clause that follows is καὶ ἐάν τις ἁμάρτῃ, παράκλητον ἔχομεν. παράκλητον is accusative singular, the object of ἔχομεν, and it is modified by Ἰησοῦν Χριστὸν δίκαιον. The conditional uses ἐάν with the aorist subjunctive ἁμάρτῃ.",
      },
    ],
    steps: [
      {
        title: "The purpose",
        body: "ἵνα with μή and the aorist subjunctive states the aim of the writing.",
        lines: [
          {
            form: "ταῦτα γράφω ὑμῖν ἵνα μὴ ἁμάρτητε",
            sound: "TOW-ta GRA-fo hoo-MIN HEE-na may ha-MAR-tay-te",
            gloss: "I am writing these things to you so that you may not sin", note: "γράφω present indicative; ἁμάρτητε aorist active subjunctive.", href: '/lexicon/G1125',
          },
        ],
      },
      {
        title: "The advocate",
        body: "The conditional is open. The object is παράκλητον.",
        lines: [
          {
            form: "καὶ ἐάν τις ἁμάρτῃ, παράκλητον ἔχομεν",
            sound: "kahee e-AN tis ha-MAR-tay pa-RA-klay-ton E-kho-men",
            gloss: "and if anyone sins, we have an advocate", note: "ἁμάρτῃ aorist subjunctive; ἔχομεν present indicative.", href: '/lexicon/G3875',
          },
          {
            form: "πρὸς τὸν πατέρα, Ἰησοῦν Χριστὸν δίκαιον",
            sound: "pros ton pa-TE-ra ee-ay-SOON khree-STON DEE-kahee-on",
            gloss: "with the Father, Jesus Christ the righteous", note: "πρός with the accusative; the names stand in apposition to παράκλητον.", href: '/lexicon/G3962',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood is ἁμάρτητε after ἵνα μή?", answer: "Aorist active subjunctive: so that you may not sin." },
      { prompt: "What case is παράκλητον, and what governs it?", answer: "Accusative, the object of ἔχομεν." },
      { prompt: "What does πρός take here?", answer: "The accusative: πρὸς τὸν πατέρα, with the Father." },
    ],
  },
  {
    slug: "syn-1jn-3-1-children",
    title: "Called children of God",
    aim: "Hear κληθῶμεν as an aorist passive subjunctive and ἐσμέν as the plain statement.",
    practices: ["κληθῶμεν is passive", "ἐσμέν adds the fact"],
    passage: { reference: "1 John 3:1", href: read("1 John", 3) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Name and fact",
        body: "The clause ἵνα τέκνα θεοῦ κληθῶμεν is a purpose or result clause with the aorist passive subjunctive: that we should be called children of God. Then καὶ ἐσμέν follows: and we are. The second verb is present indicative, and it is not governed by ἵνα. The writer adds it to say that the naming corresponds to the fact.",
      },
    ],
    steps: [
      {
        title: "The naming",
        body: "κληθῶμεν is aorist passive subjunctive, first plural. τέκνα is predicate.",
        lines: [
          {
            form: "ἵνα τέκνα θεοῦ κληθῶμεν",
            sound: "HEE-na TEK-na the-OO klay-THO-men",
            gloss: "that we should be called children of God", note: "Aorist passive subjunctive, first plural; τέκνα predicate nominative.", href: '/lexicon/G2564',
          },
        ],
      },
      {
        title: "The fact",
        body: "ἐσμέν is present indicative, and it stands outside the ἵνα clause.",
        lines: [
          {
            form: "καὶ ἐσμέν",
            sound: "kahee e-SMEN",
            gloss: "and we are", note: "Present active indicative, first plural of εἰμί.", href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What voice and mood is κληθῶμεν?", answer: "Aorist passive subjunctive, first plural: we should be called." },
      { prompt: "Is ἐσμέν governed by ἵνα?", answer: "No. It is a separate present indicative statement: and we are." },
      { prompt: "What case is τέκνα?", answer: "Nominative plural neuter, predicate of κληθῶμεν." },
    ],
  },
  {
    slug: "syn-1jn-3-16-lay-down",
    title: "Lay down your life",
    aim: "Hear the perfect ἐγνώκαμεν and the aorist infinitive θεῖναι.",
    practices: ["Perfect of γινώσκω", "θεῖναι is aorist infinitive"],
    passage: { reference: "1 John 3:16", href: read("1 John", 3) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Known, and owed",
        body: "ἐγνώκαμεν is perfect active, first plural: we have come to know, and we know. The content is given with ὅτι. The example is ἐκεῖνος ... τὴν ψυχὴν αὐτοῦ ἔθηκεν, aorist: he laid down his life. The application is ὀφείλομεν ... θεῖναι, present indicative with the aorist infinitive: we ought to lay down. The infinitive is not a second finite verb.",
      },
    ],
    steps: [
      {
        title: "What we know",
        body: "The perfect verb governs the ὅτι clause. The example verb is aorist.",
        lines: [
          {
            form: "ἐν τούτῳ ἐγνώκαμεν τὴν ἀγάπην",
            sound: "en TOO-to e-GNO-ka-men tayn a-GA-payn",
            gloss: "by this we have known love", note: "Perfect active indicative, first plural.", href: '/lexicon/G1097',
          },
          {
            form: "ὅτι ἐκεῖνος ὑπὲρ ἡμῶν τὴν ψυχὴν αὐτοῦ ἔθηκεν",
            sound: "HO-tee e-KEE-nos hoo-PER hay-MON tayn psoo-KHAYN ow-TOO E-thay-ken",
            gloss: "that he laid down his life for us", note: "Aorist active indicative, third singular.", href: '/lexicon/G5087',
          },
        ],
      },
      {
        title: "What we owe",
        body: "ὀφείλομεν is present. θεῖναι completes it.",
        lines: [
          {
            form: "καὶ ἡμεῖς ὀφείλομεν ὑπὲρ τῶν ἀδελφῶν τὰς ψυχὰς θεῖναι",
            sound: "kahee hay-MICE o-FEE-lo-men hoo-PER ton a-del-FON tas psoo-KHAS THEE-nahee",
            gloss: "and we ought to lay down our lives for the brothers", note: "ὀφείλομεν present indicative; θεῖναι second aorist active infinitive.", href: '/lexicon/G3784',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is ἐγνώκαμεν?", answer: "Perfect active: we have known, with the knowledge standing." },
      { prompt: "What form is θεῖναι?", answer: "Second aorist active infinitive: to lay down." },
      { prompt: "What is the main verb of the last clause?", answer: "ὀφείλομεν, we ought." },
    ],
  },
  {
    slug: "syn-1jn-4-1-test",
    title: "Test the spirits",
    aim: "Hear the two present imperatives and the indirect question εἰ ... ἐστιν.",
    practices: ["μὴ πιστεύετε and δοκιμάζετε are present", "εἰ introduces the question"],
    passage: { reference: "1 John 4:1", href: read("1 John", 4) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Two imperatives",
        body: "The verse has a prohibition and a command, both present imperatives: μὴ παντὶ πνεύματι πιστεύετε, do not believe every spirit, and δοκιμάζετε τὰ πνεύματα, test the spirits. The second is qualified by εἰ ἐκ τοῦ θεοῦ ἐστιν, whether they are from God. εἰ here introduces an indirect question, not a condition. ὅτι gives the reason for testing.",
      },
    ],
    steps: [
      {
        title: "The prohibition and the command",
        body: "Both verbs are present imperatives. The dative πνεύματι is the object of belief.",
        lines: [
          {
            form: "μὴ παντὶ πνεύματι πιστεύετε",
            sound: "may pan-TEE PNYOO-ma-tee pee-STYOO-e-te",
            gloss: "do not believe every spirit", note: "Present active imperative with μή, second plural.", href: '/lexicon/G4100',
          },
          {
            form: "ἀλλὰ δοκιμάζετε τὰ πνεύματα",
            sound: "al-LA do-kee-MA-dze-te ta PNYOO-ma-ta",
            gloss: "but test the spirits", note: "Present active imperative, second plural.", href: '/lexicon/G1381',
          },
        ],
      },
      {
        title: "The test",
        body: "εἰ introduces the question, and ἐστιν is present indicative.",
        lines: [
          {
            form: "εἰ ἐκ τοῦ θεοῦ ἐστιν",
            sound: "ee ek too the-OO e-STIN",
            gloss: "whether they are from God", note: "εἰ introduces an indirect question; ἐστιν present indicative.", href: '/lexicon/G1510',
          },
          {
            form: "ὅτι πολλοὶ ψευδοπροφῆται ἐξεληλύθασιν εἰς τὸν κόσμον",
            sound: "HO-tee pol-LOY psyoo-do-pro-FAY-tahee e-xe-lay-LOO-tha-sin ice ton KO-smon",
            gloss: "because many false prophets have gone out into the world", note: "ἐξεληλύθασιν second perfect active indicative, third plural.", href: '/lexicon/G5578',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What mood and tense are πιστεύετε and δοκιμάζετε?", answer: "Present imperatives, second plural." },
      { prompt: "What does εἰ introduce here?", answer: "An indirect question: whether they are from God." },
      { prompt: "What tense is ἐξεληλύθασιν?", answer: "Second perfect active: they have gone out." },
    ],
  },
  {
    slug: "syn-1jn-5-4-overcomes",
    title: "The victory that overcomes",
    aim: "Hear the perfect participle γεγεννημένον and the aorist participle νικήσασα.",
    practices: ["Two participles, two tenses", "νικᾷ is the finite verb"],
    passage: { reference: "1 John 5:4", href: read("1 John", 5) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Born and overcoming",
        body: "πᾶν τὸ γεγεννημένον ἐκ τοῦ θεοῦ is the subject: everyone who has been born of God. γεγεννημένον is perfect passive, and the perfect marks the standing state of having been born. The finite verb is νικᾷ, present: overcomes. The second half repeats the thought with the aorist participle νικήσασα, having overcome, modifying ἡ νίκη, the victory.",
      },
    ],
    steps: [
      {
        title: "The one born of God",
        body: "The perfect participle is attributive. The finite verb follows.",
        lines: [
          {
            form: "πᾶν τὸ γεγεννημένον ἐκ τοῦ θεοῦ νικᾷ τὸν κόσμον",
            sound: "PAN to ghe-ghen-nay-ME-non ek too the-OO nee-KA ton KO-smon",
            gloss: "everyone born of God overcomes the world", note: "γεγεννημένον perfect passive participle; νικᾷ present indicative.", href: '/lexicon/G1080',
          },
        ],
      },
      {
        title: "The victory",
        body: "The aorist participle agrees with νίκη. The last phrase names the means.",
        lines: [
          {
            form: "αὕτη ἐστὶν ἡ νίκη ἡ νικήσασα τὸν κόσμον",
            sound: "HOW-tay e-STIN hay NEE-kay hay nee-KAY-sa-sa ton KO-smon",
            gloss: "this is the victory that has overcome the world", note: "νικήσασα aorist active participle, nominative singular feminine.", href: '/lexicon/G3528',
          },
          {
            form: "ἡ πίστις ἡμῶν",
            sound: "hay PEE-stis hay-MON",
            gloss: "our faith", note: "Nominative, predicate nominative after ἐστίν.", href: '/lexicon/G4102',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense and voice is γεγεννημένον?", answer: "Perfect passive participle: having been born, and standing born." },
      { prompt: "What is the finite verb of the first clause?", answer: "νικᾷ, present indicative: overcomes." },
      { prompt: "What does νικήσασα modify?", answer: "ἡ νίκη, the victory." },
    ],
  },
  {
    slug: "syn-php-1-6-confident",
    title: "Confident of this",
    aim: "Hear the perfect participle πεποιθώς and the future ἐπιτελέσει.",
    practices: ["πεποιθώς is perfect", "The future completes the confidence"],
    passage: { reference: "Philippians 1:6", href: read("Philippians", 1) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Confidence and completion",
        body: "πεποιθὼς αὐτόν is a participle with an object clause: having become convinced of this. The participle is second perfect active, and it describes Paul’s settled state. The content is ὅτι ὁ ἐναρξάμενος ... ἐπιτελέσει: the one who began will complete. ἐναρξάμενος is aorist middle participle, and ἐπιτελέσει is future active. The future is the ground of the confidence.",
      },
    ],
    steps: [
      {
        title: "The confidence",
        body: "The perfect participle is nominative, agreeing with Paul.",
        lines: [
          {
            form: "πεποιθὼς αὐτὸ τοῦτο",
            sound: "pe-poy-THOCE ow-TO TOO-to",
            gloss: "being confident of this very thing", note: "Second perfect active participle, nominative singular.", href: '/lexicon/G3982',
          },
        ],
      },
      {
        title: "The completion",
        body: "The aorist participle names the beginning, the future verb the end.",
        lines: [
          {
            form: "ὁ ἐναρξάμενος ἐν ὑμῖν ἔργον ἀγαθὸν",
            sound: "ho e-nar-XA-me-nos en hoo-MIN ER-gon a-ga-THON",
            gloss: "the one who began a good work in you", note: "Aorist middle participle, nominative singular.", href: '/lexicon/G1728',
          },
          {
            form: "ἐπιτελέσει ἄχρι ἡμέρας Χριστοῦ Ἰησοῦ",
            sound: "e-pee-te-LE-see A-khree hay-ME-ras khree-STOO ee-ay-SOO",
            gloss: "will complete it until the day of Christ Jesus", note: "Future active indicative, third singular.", href: '/lexicon/G2005',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is πεποιθώς?", answer: "Second perfect active participle: having become convinced, and remaining so." },
      { prompt: "What tense is ἐπιτελέσει?", answer: "Future active indicative: he will complete." },
      { prompt: "What does ἄχρι take here?", answer: "The genitive: until the day of Christ Jesus." },
    ],
  },
  {
    slug: "syn-php-2-6-form-of-god",
    title: "In the form of God",
    aim: "Hear ὑπάρχων as a present participle and ἡγήσατο as an aorist middle.",
    practices: ["ὑπάρχων describes a continuing state", "ἡγήσατο is aorist middle"],
    passage: { reference: "Philippians 2:6", href: read("Philippians", 2) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The participle and the verb",
        body: "The relative clause begins ὃς ἐν μορφῇ θεοῦ ὑπάρχων: who, being in the form of God. ὑπάρχων is present active, and it describes a state that was already his. The finite verb is ἡγήσατο, aorist middle: he considered. Its object is τὸ εἶναι ἴσα θεῷ, with the infinitive εἶναι and the neuter plural ἴσα. οὐχ ἁρπαγμόν is the predicate accusative: not something to be grasped.",
      },
    ],
    steps: [
      {
        title: "The state",
        body: "The present participle names what was already true.",
        lines: [
          {
            form: "ὃς ἐν μορφῇ θεοῦ ὑπάρχων",
            sound: "HOS en mor-FAY the-OO hoo-PAR-khon",
            gloss: "who, being in the form of God", note: "Present active participle, nominative singular.", href: '/lexicon/G5225',
          },
        ],
      },
      {
        title: "The judgment",
        body: "The aorist middle verb takes a predicate accusative and an infinitive phrase.",
        lines: [
          {
            form: "οὐχ ἁρπαγμὸν ἡγήσατο τὸ εἶναι ἴσα θεῷ",
            sound: "ookh har-pag-MON hay-GHAY-sa-to to EE-nahee EE-sa the-O",
            gloss: "did not consider equality with God something to be grasped", note: "ἡγήσατο aorist middle indicative; ἁρπαγμόν predicate accusative.", href: '/lexicon/G2233',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What does the present participle ὑπάρχων add?", answer: "It names a state that was already his: being in the form of God." },
      { prompt: "What tense and voice is ἡγήσατο?", answer: "Aorist middle indicative: he considered." },
      { prompt: "What case is ἁρπαγμόν?", answer: "Accusative singular, predicate accusative after ἡγήσατο." },
    ],
  },
  {
    slug: "syn-php-2-7-emptied",
    title: "He emptied himself",
    aim: "Hear ἐκένωσεν and the two aorist participles that follow it.",
    practices: ["ἑαυτόν is the object", "λαβών and γενόμενος are aorist"],
    passage: { reference: "Philippians 2:7", href: read("Philippians", 2) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The verb and its participles",
        body: "ἀλλὰ ἑαυτὸν ἐκένωσεν is the main clause: but he emptied himself. The reflexive ἑαυτόν is the object. Two aorist participles follow: λαβών, having taken, and γενόμενος, having been made. Both agree with the subject and describe the manner of the emptying. The accusative μορφὴν δούλου is the object of λαβών.",
      },
    ],
    steps: [
      {
        title: "The emptying",
        body: "The reflexive pronoun is the object. The verb is aorist.",
        lines: [
          {
            form: "ἀλλ᾽ ἑαυτὸν ἐκένωσεν",
            sound: "all he-ow-TON e-KE-no-sen",
            gloss: "but he emptied himself", note: "Aorist active indicative, third singular; ἑαυτόν accusative.", href: '/lexicon/G2758',
          },
        ],
      },
      {
        title: "The two participles",
        body: "Both are aorist and both agree with the subject.",
        lines: [
          {
            form: "μορφὴν δούλου λαβών",
            sound: "mor-FAYN DOO-loo la-BON",
            gloss: "having taken the form of a servant", note: "Second aorist active participle, nominative singular.", href: '/lexicon/G2983',
          },
          {
            form: "ἐν ὁμοιώματι ἀνθρώπων γενόμενος",
            sound: "en ho-moy-O-ma-tee an-THRO-pon ghe-NO-me-nos",
            gloss: "having been made in the likeness of men", note: "Second aorist middle participle, nominative singular.", href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What is the object of ἐκένωσεν?", answer: "ἑαυτόν, himself." },
      { prompt: "What tense are λαβών and γενόμενος?", answer: "Both aorist participles." },
      { prompt: "What case is μορφήν?", answer: "Accusative singular, the object of λαβών." },
    ],
  },
  {
    slug: "syn-php-2-9-name-above",
    title: "The name above every name",
    aim: "Hear ὑπερύψωσεν and ἐχαρίσατο, and the comparative force of ὑπέρ.",
    practices: ["Two aorist verbs", "ὑπὲρ πᾶν ὄνομα is comparison"],
    passage: { reference: "Philippians 2:9", href: read("Philippians", 2) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "Exalted and granted",
        body: "διὸ καί draws the inference from the preceding verses. Two aorist verbs carry the statement: ὑπερύψωσεν, highly exalted, and ἐχαρίσατο, freely granted. The first has αὐτόν as object; the second has αὐτῷ as indirect object and τὸ ὄνομα as direct object. ὑπὲρ πᾶν ὄνομα is comparative: above every name.",
      },
    ],
    steps: [
      {
        title: "The exaltation",
        body: "The verb is aorist. God is the subject.",
        lines: [
          {
            form: "ὁ θεὸς αὐτὸν ὑπερύψωσεν",
            sound: "ho the-OS ow-TON hoo-pe-ROO-pso-sen",
            gloss: "God highly exalted him", note: "Aorist active indicative, third singular.", href: '/lexicon/G5251',
          },
        ],
      },
      {
        title: "The gift of the name",
        body: "The verb takes a dative of the person and an accusative object.",
        lines: [
          {
            form: "καὶ ἐχαρίσατο αὐτῷ τὸ ὄνομα τὸ ὑπὲρ πᾶν ὄνομα",
            sound: "kahee e-kha-REE-sa-to ow-TO to O-no-ma to hoo-PER PAN O-no-ma",
            gloss: "and granted him the name that is above every name", note: "Aorist middle indicative, third singular; αὐτῷ dative.", href: '/lexicon/G5483',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What two verbs carry the sentence?", answer: "ὑπερύψωσεν, he highly exalted, and ἐχαρίσατο, he granted." },
      { prompt: "What case is αὐτῷ?", answer: "Dative singular, the indirect object of ἐχαρίσατο." },
      { prompt: "What does ὑπέρ express here?", answer: "Comparison: above every name." },
    ],
  },
  {
    slug: "syn-php-4-13-strength",
    title: "I have strength",
    aim: "Hear ἰσχύω as present indicative and the participle ἐνδυναμοῦντί as its ground.",
    practices: ["πάντα is the object", "The participle is dative"],
    passage: { reference: "Philippians 4:13", href: read("Philippians", 4) },
    status: 'ready',
    stageId: "syntax",
    notes: [
      {
        title: "The verb and its ground",
        body: "πάντα ἰσχύω is the main clause: I have strength for all things. ἰσχύω is present active indicative, first singular, and πάντα is accusative. ἐν τῷ ἐνδυναμοῦντί με is a dative phrase with the article: in the one who strengthens me. The participle is present active, dative singular, and με is its object. The verse names the ground of the strength, not a separate action.",
      },
    ],
    steps: [
      {
        title: "The claim",
        body: "The verb is present, and πάντα is its object.",
        lines: [
          {
            form: "πάντα ἰσχύω",
            sound: "PAN-ta ee-SKHOO-o",
            gloss: "I have strength for all things", note: "Present active indicative, first singular.", href: '/lexicon/G2480',
          },
        ],
      },
      {
        title: "The ground",
        body: "The article with the participle makes it a substantive. Christ is the dative.",
        lines: [
          {
            form: "ἐν τῷ ἐνδυναμοῦντί με",
            sound: "en to en-doo-na-moon-TEE me",
            gloss: "in the one who strengthens me", note: "Present active participle, dative singular; με accusative.", href: '/lexicon/G1743',
          },
          {
            form: "Χριστῷ",
            sound: "khree-STO",
            gloss: "Christ", note: "Dative, in apposition to the participle.", href: '/lexicon/G5547',
          },
        ],
      },
    ],
    checks: [
      { prompt: "What tense is ἰσχύω?", answer: "Present active indicative: I have strength." },
      { prompt: "What case is τῷ ἐνδυναμοῦντί?", answer: "Dative singular, after ἐν." },
      { prompt: "What is the object of the participle?", answer: "με, me." },
    ],
  },
]
