import type { CourseLesson } from './types'

export const latinExpansionCorpusLessons: CourseLesson[] = [
  {
    slug: "cor-mat-ut-videant",
    title: "Purpose ut after an imperative",
    aim: "Follow a purpose ut from Matthew into Romans and 1 Peter.",
    practices: [
      "Follow a purpose ut from Matthew into Romans and 1 Peter.",
      "What mood follows ut in all three passages?"
    ],
    passage: {
      reference: "Matthew 5:16; Romans 12:2; 1 Peter 1:7",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "ut with the subjunctive",
        body: "In these three lines ut introduces the aim of what precedes. In Matthew the imperative luceat is followed by ut videant and ut glorificent, both present subjunctive. In Romans the imperative reformamini is followed by ut probetis, present subjunctive. In 1 Peter the ut clause contains inveniatur, present subjunctive passive, whose subject is probatio; the purpose is stated from the standpoint of the testing. Notice that the governing forms differ: an imperative in the first two; in 1 Peter the ut clause follows the main verb of the sentence, with probatio as the subject of inveniatur. The ut clause keeps the subjunctive throughout."
      }
    ],
    steps: [
      {
        title: "Matthew: imperative and purpose",
        body: "Two ut clauses follow one imperative.",
        lines: [
          {
            form: "Sic luceat lux vestra",
            sound: "seek loo-CHEH-aht looks VES-trah",
            gloss: "So let your light shine",
            note: "Present imperative luceat governs the purpose clauses."
          },
          {
            form: "ut videant opera vestra bona",
            sound: "oot VEE-deh-ahnt OH-peh-rah VES-trah BOH-nah",
            gloss: "that they may see your good works",
            note: "Present subjunctive after ut."
          },
          {
            form: "et glorificent Patrem vestrum",
            sound: "et gloh-ree-FEE-chehnt PAH-trem VES-troom",
            gloss: "and glorify your Father",
            note: "Second purpose clause, same construction."
          }
        ]
      },
      {
        title: "Romans and 1 Peter",
        body: "Compare the governing verb in each line.",
        lines: [
          {
            form: "sed reformamini in novitate sensus vestri",
            sound: "sed reh-for-MAH-mee-nee een noh-VEE-tah-teh SEN-soos VES-tree",
            gloss: "but be reformed in the newness of your mind",
            note: "Present imperative passive."
          },
          {
            form: "ut probetis quæ sit voluntas Dei",
            sound: "oot proh-BEH-tees kweh seet voh-LOON-tahs DEH-ee",
            gloss: "that you may prove what is the will of God",
            note: "Present subjunctive after ut."
          },
          {
            form: "ut probatio vestræ fidei",
            sound: "oot proh-BAH-tsee-oh VES-treh FEE-deh-ee",
            gloss: "that the trial of your faith",
            note: "Subject of the following subjunctive."
          },
          {
            form: "inveniatur in laudem",
            sound: "een-veh-nee-AH-toor een LOW-dem",
            gloss: "may be found to praise",
            note: "Present subjunctive passive closing the purpose clause."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood follows ut in all three passages?",
        answer: "The present subjunctive: videant, glorificent, probetis, inveniatur."
      },
      {
        prompt: "What does the ut clause depend on in Matthew and in Romans?",
        answer: "An imperative: luceat in Matthew, reformamini in Romans."
      },
      {
        prompt: "In 1 Peter, what is the subject of inveniatur?",
        answer: "probatio, the trial of faith, described as more precious than gold."
      }
    ]
  },
  {
    slug: "cor-rom-ut-abundaret",
    title: "Grace abounded",
    aim: "Follow a purpose ut after a verb of entering, in Romans and John.",
    practices: [
      "Follow a purpose ut after a verb of entering, in Romans and John.",
      "What are the governing verbs in Romans and John, and in what tense and mood?"
    ],
    passage: {
      reference: "Romans 5:20; John 1:7",
      href: "/word/read?book=Romans&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Purpose after a perfect verb",
        body: "In Romans the perfect subintravit is followed by ut abundaret, imperfect subjunctive, stating the aim of the Law's entering. The next sentence answers it: superabundavit gratia. In John the perfect venit is followed by ut testimonium perhiberet, imperfect subjunctive, and then by a second ut clause, ut omnes crederent. Both governing verbs are perfect indicative, and both purpose clauses take the subjunctive. The subjects differ: lex enters, hic comes. The imperfect subjunctive follows the secondary sequence after a past main verb."
      }
    ],
    steps: [
      {
        title: "Romans: the Law enters",
        body: "One perfect verb, one purpose clause, one answer.",
        lines: [
          {
            form: "Lex autem subintravit",
            sound: "leks OW-tem soob-een-TRAH-veet",
            gloss: "But the law entered in",
            note: "Perfect indicative, subject lex."
          },
          {
            form: "ut abundaret delictum",
            sound: "oot ah-boon-DAH-ret deh-LEEK-toom",
            gloss: "that sin might abound",
            note: "Imperfect subjunctive after ut."
          },
          {
            form: "superabundavit gratia",
            sound: "soo-peh-rah-boon-DAH-veet GRAH-tsee-ah",
            gloss: "grace did more abound",
            note: "Perfect indicative, the counterpart to the purpose."
          }
        ]
      },
      {
        title: "John: the witness comes",
        body: "Two ut clauses follow venit.",
        lines: [
          {
            form: "Hic venit in testimonium",
            sound: "eek VEH-neet een tehs-tee-MOH-nee-oom",
            gloss: "This man came for a witness",
            note: "Perfect indicative."
          },
          {
            form: "ut testimonium perhiberet de lumine",
            sound: "oot tehs-tee-MOH-nee-oom pehr-HEE-beh-ret deh LOO-mee-neh",
            gloss: "to give testimony of the light",
            note: "Imperfect subjunctive after ut."
          },
          {
            form: "ut omnes crederent per illum",
            sound: "oot OHM-nehs kreh-DEH-rent pehr EEL-loom",
            gloss: "that all might believe through him",
            note: "Second purpose clause, same mood."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What are the governing verbs in Romans and John, and in what tense and mood?",
        answer: "subintravit and venit, both perfect indicative."
      },
      {
        prompt: "What mood are abundaret, perhiberet, and crederent, and why?",
        answer: "Imperfect subjunctive, in purpose clauses introduced by ut."
      },
      {
        prompt: "What two subjects are said to enter and to come?",
        answer: "lex, the law, enters in Romans; hic, this man, comes in John."
      }
    ]
  },
  {
    slug: "cor-rom-ut-ambulemus",
    title: "That we may walk",
    aim: "Follow a purpose ut after a perfect passive in Romans and Matthew.",
    practices: [
      "Follow a purpose ut after a perfect passive in Romans and Matthew.",
      "What mood is ambulemus, and what does the ut clause express?"
    ],
    passage: {
      reference: "Romans 6:4; Matthew 5:16",
      href: "/word/read?book=Romans&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Purpose clauses with ut",
        body: "In Romans 6:4 the main clause is passive: consepulti enim sumus cum illo per baptismum in mortem, 'we are buried together with him by baptism into death.' The ut clause states the aim of that burial: ut quomodo Christus surrexit a mortuis per gloriam Patris, ita et nos in novitate vitæ ambulemus. Ambulemus is present subjunctive, first person plural, agreeing with nos. In Matthew 5:16 the main verb luceat is jussive subjunctive, 'let your light shine,' and ut videant ... et glorificent gives the purpose: that they may see and glorify. Videant and glorificent are present subjunctive, third person plural. In both lines ut introduces what is intended, not what merely happens."
      }
    ],
    steps: [
      {
        title: "Read the governing clause",
        body: "Find the verb that the ut clause depends on in each verse.",
        lines: [
          {
            form: "Consepulti enim sumus",
            sound: "kon-seh-POOL-tee EH-neem SOO-moos",
            gloss: "For we are buried together",
            note: "Perfect passive indicative, first person plural, with enim in second position."
          },
          {
            form: "Sic luceat lux vestra",
            sound: "seek LOO-cheh-aht looks VES-trah",
            gloss: "So let your light shine",
            note: "Luceat is present subjunctive used as a jussive, 'let it shine.'"
          }
        ]
      },
      {
        title: "Read the purpose clause",
        body: "Note the subjunctive verb that ut introduces.",
        lines: [
          {
            form: "ut quomodo Christus surrexit a mortuis per gloriam Patris, ita et nos in novitate vitæ ambulemus",
            sound: "oot KWOH-moh-doh KREE-stoos soor-REK-seet ah MOR-too-ees per GLOH-ree-ahm PAH-trees, EE-tah et nohs in noh-VEE-tah-teh VEE-teh ahm-boo-LEH-moos",
            gloss: "that, as Christ rose from the dead by the glory of the Father, so we also may walk in newness of life",
            note: "ut opens the purpose clause; quomodo ... ita frames the comparison. ambulemus is present subjunctive, first person plural."
          },
          {
            form: "ut videant",
            sound: "oot VEE-deh-ahnt",
            gloss: "that they may see",
            note: "Present subjunctive, third person plural."
          },
          {
            form: "et glorificent",
            sound: "et gloh-ree-FEE-chehnt",
            gloss: "and may glorify",
            note: "Second verb of the same purpose clause, still subjunctive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is ambulemus, and what does the ut clause express?",
        answer: "Ambulemus is present subjunctive, first person plural. The ut clause expresses the aim or purpose of the burial with Christ: that we may walk in newness of life."
      },
      {
        prompt: "In Matthew 5:16, what is the mood of luceat, and how does it differ from videant?",
        answer: "Luceat is present subjunctive used as a jussive command, 'let your light shine.' Videant is present subjunctive in a purpose clause after ut, 'that they may see.'"
      }
    ]
  },
  {
    slug: "cor-quoniam-matthew",
    title: "Quoniam and quia in Matthew",
    aim: "Compare the conjunctions that introduce the Beatitudes and the promise to Peter.",
    practices: [
      "Compare the conjunctions that introduce the Beatitudes and the promise to Peter.",
      "Which conjunction do the Beatitudes use for their reason clause?"
    ],
    passage: {
      reference: "Matthew 5:3–10; Matthew 16:18",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Two conjunctions of reason",
        body: "The Beatitudes in the Clementine Matthew use quoniam to give the reason for the blessing: Beati pauperes spiritu: quoniam ipsorum est regnum cælorum. The same conjunction recurs throughout 5:4–10. At 16:18, however, after dico tibi the conjunction is quia: Et ego dico tibi, quia tu es Petrus. Both words introduce a clause stating a fact, and in these lines the verb of the clause is indicative: est, possidebunt, consolabuntur, saturabuntur, vocabuntur, es. The Vulgate does not use one conjunction everywhere; read each line as it stands."
      }
    ],
    steps: [
      {
        title: "Collect the Beatitude conjunctions",
        body: "Read the reason clause in each Beatitude.",
        lines: [
          {
            form: "quoniam ipsorum est regnum cælorum",
            sound: "KWOH-nee-ahm eep-SOH-room est REH-nyoom CHEH-loh-room",
            gloss: "for theirs is the kingdom of heaven",
            note: "Quoniam introduces the reason; est is indicative."
          },
          {
            form: "quoniam ipsi possidebunt terram",
            sound: "KWOH-nee-ahm EEP-see pos-see-DEH-boon TEHR-ram",
            gloss: "for they shall possess the earth",
            note: "Future indicative after quoniam."
          },
          {
            form: "quoniam filii Dei vocabuntur",
            sound: "KWOH-nee-ahm FEE-lee-ee DEH-ee voh-kah-BOON-toor",
            gloss: "for they shall be called sons of God",
            note: "Future passive indicative."
          }
        ]
      },
      {
        title: "Compare the promise to Peter",
        body: "Note the different conjunction after dico tibi.",
        lines: [
          {
            form: "Et ego dico tibi, quia tu es Petrus",
            sound: "et EH-goh DEE-koh TEE-bee, KWEE-ah too es PEH-troos",
            gloss: "And I say to you, that you are Peter",
            note: "Quia introduces the content of what is said; es is indicative."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which conjunction do the Beatitudes use for their reason clause?",
        answer: "Quoniam, as in quoniam ipsorum est regnum cælorum and quoniam ipsi possidebunt terram."
      },
      {
        prompt: "What conjunction follows dico tibi at Matthew 16:18?",
        answer: "Quia: Et ego dico tibi, quia tu es Petrus. The clause it introduces has the indicative es."
      }
    ]
  },
  {
    slug: "cor-quia-romans",
    title: "Quoniam and quia in Romans",
    aim: "Compare two clauses of knowing in Romans 8, and a quia in Romans 6.",
    practices: [
      "Compare two clauses of knowing in Romans 8, and a quia in Romans 6.",
      "Which conjunction follows Scimus at Romans 8:28, and which follows Certus sum at 8:38?"
    ],
    passage: {
      reference: "Romans 8:28, 38; Romans 6:3",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Knowing with quoniam and quia",
        body: "Romans 8:28 reads Scimus autem quoniam diligentibus Deum omnia cooperantur in bonum; the verb of knowing is followed by quoniam. At 8:38 the same letter has Certus sum enim quia neque mors, neque vita ...; here the conjunction is quia. At 6:3 the question an ignoratis introduces its clause with quia: an ignoratis quia quicumque baptizati sumus in Christo Jesu. The conjunction varies within one letter, so the reader should not assume a fixed rule. The verbs that do appear are indicative: cooperantur and baptizati sumus; the list in 8:38 has no expressed verb."
      }
    ],
    steps: [
      {
        title: "Read the clauses of knowing",
        body: "Compare the conjunction after each verb of knowing or certainty.",
        lines: [
          {
            form: "Scimus autem quoniam",
            sound: "SHEE-moos OW-tem KWOH-nee-ahm",
            gloss: "But we know that",
            note: "Scimus is present indicative; quoniam introduces the object clause."
          },
          {
            form: "Certus sum enim quia",
            sound: "CHER-toos soom EH-neem KWEE-ah",
            gloss: "For I am certain that",
            note: "Same kind of clause, but with quia."
          }
        ]
      },
      {
        title: "Read the question at Romans 6:3",
        body: "Note the conjunction inside the rhetorical question.",
        lines: [
          {
            form: "an ignoratis quia",
            sound: "ahn een-nyoh-RAH-tees KWEE-ah",
            gloss: "do you not know that",
            note: "An introduces a question expecting assent; quia introduces its clause."
          },
          {
            form: "baptizati sumus",
            sound: "bahp-tee-DZAH-tee SOO-moos",
            gloss: "we were baptized",
            note: "Perfect passive indicative, first person plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which conjunction follows Scimus at Romans 8:28, and which follows Certus sum at 8:38?",
        answer: "Scimus is followed by quoniam; Certus sum is followed by quia. The two conjunctions vary within the same letter."
      },
      {
        prompt: "What does an ignoratis introduce at Romans 6:3?",
        answer: "A rhetorical question expecting agreement, with its clause introduced by quia: an ignoratis quia quicumque baptizati sumus in Christo Jesu."
      }
    ]
  },
  {
    slug: "cor-ablative-absolute-matthew",
    title: "Ablative absolute in the Supper",
    aim: "Compare Matthew’s Cœnantibus autem eis with Luke’s accepto pane.",
    practices: [
      "Compare Matthew’s Cœnantibus autem eis with Luke’s accepto pane.",
      "What case are Cœnantibus and eis, and is a preposition used?"
    ],
    passage: {
      reference: "Matthew 26:26; Luke 22:19",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Two ablative absolutes",
        body: "An ablative absolute sets the circumstance of the main clause and takes no preposition. Matthew writes Cœnantibus autem eis, a present participle with its noun in the ablative, while they were dining; the main verbs follow: accepit, benedixit, fregit, dedit. Luke writes accepto pane, a perfect passive participle with its noun in the ablative, the bread having been received; then gratias egit, fregit, dedit. In both the participle and its noun stand apart from the main clause, and neither uses a preposition. Note that the ablative absolute does not state who performs the main action; the subject of accepit and egit is Jesus."
      }
    ],
    steps: [
      {
        title: "Identify the absolute",
        body: "Find the participle and noun that stand outside the main clause.",
        lines: [
          {
            form: "Cœnantibus autem eis",
            sound: "CHEH-nahn-tee-boos OW-tem EH-ees",
            gloss: "but while they were dining",
            note: "Present participle cœnantibus with pronoun eis, both ablative, no preposition."
          },
          {
            form: "accepto pane",
            sound: "ahk-CHEP-toh PAH-neh",
            gloss: "the bread having been received",
            note: "Perfect passive participle accepto with pane, both ablative, no preposition."
          }
        ]
      },
      {
        title: "Find the main verbs",
        body: "The absolute clause yields to the finite verbs that carry the narrative.",
        lines: [
          {
            form: "accepit Jesus panem",
            sound: "ahk-CHEH-peet YEH-soos PAH-nem",
            gloss: "Jesus took bread",
            note: "Main verb accepit, perfect active, with its subject and object."
          },
          {
            form: "gratias egit",
            sound: "GRAH-tsee-ahs EH-jeet",
            gloss: "he gave thanks",
            note: "Main verb egit with gratias; the subject is understood from the context."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case are Cœnantibus and eis, and is a preposition used?",
        answer: "Both are ablative, and no preposition is used; the phrase is an ablative absolute."
      },
      {
        prompt: "What kind of participle is accepto in Luke?",
        answer: "A perfect passive participle in the ablative, agreeing with pane; the bread has been received before the thanks and the breaking."
      },
      {
        prompt: "Does the ablative absolute name the subject of accepit?",
        answer: "No. It gives the circumstance only; the subject of accepit is Jesus, stated in Matthew’s clause."
      }
    ]
  },
  {
    slug: "cor-cum-vidissem",
    title: "When I saw him",
    aim: "Follow cum with the subjunctive from Revelation into John.",
    practices: [
      "Follow cum with the subjunctive from Revelation into John.",
      "What mood follows cum in both passages, and why?"
    ],
    passage: {
      reference: "Revelation 1:17; John 21:7",
      href: "/word/read?book=Revelation&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Cum with the subjunctive",
        body: "When cum means when and introduces a circumstance rather than a bare point of time, Latin uses the subjunctive. Revelation has cum vidissem eum, pluperfect subjunctive, followed by the perfect cecidi. John has cum audisset quia Dominus est, pluperfect subjunctive, followed by the perfect succinxit se and misit se. In both the cum clause names the situation that occasions the main action. The quia clause inside John’s cum clause is indicative because it states the fact heard, not a circumstance."
      }
    ],
    steps: [
      {
        title: "Mark the cum clauses",
        body: "Locate each cum and the verb it governs.",
        lines: [
          {
            form: "cum vidissem eum",
            sound: "koom vee-DEES-sem EH-oom",
            gloss: "when I had seen him",
            note: "Pluperfect subjunctive vidissem with cum; the object is eum."
          },
          {
            form: "cum audisset",
            sound: "koom ow-DEES-set",
            gloss: "when he had heard",
            note: "Pluperfect subjunctive audisset with cum; subject is Simon Petrus."
          }
        ]
      },
      {
        title: "Note the main verbs",
        body: "Each cum clause is followed by a perfect indicative.",
        lines: [
          {
            form: "cecidi ad pedes ejus",
            sound: "CHEH-chee-dee ahd PEH-des EH-yoos",
            gloss: "I fell at his feet",
            note: "Perfect indicative cecidi, main clause after cum vidissem."
          },
          {
            form: "tunica succinxit se",
            sound: "TOO-nee-kah sook-CHEENK-seet seh",
            gloss: "he girded himself with his tunic",
            note: "Perfect indicative succinxit, main clause after cum audisset."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood follows cum in both passages, and why?",
        answer: "The subjunctive: vidissem and audisset. Cum here marks circumstance, not a bare time sequence."
      },
      {
        prompt: "What tense are the main verbs cecidi and succinxit?",
        answer: "Both are perfect indicative, stating the action that the cum clause occasions."
      },
      {
        prompt: "Why is est in John’s quia clause indicative?",
        answer: "It states the fact Peter heard, not a circumstance; the subjunctive belongs to the cum clause."
      }
    ]
  },
  {
    slug: "cor-deponent-php",
    title: "Deponent verbs in Paul",
    aim: "Compare arbitratus est in Philippians with æmulatur in 1 Corinthians.",
    practices: [
      "Compare arbitratus est in Philippians with æmulatur in 1 Corinthians.",
      "What does arbitratus est mean, despite its passive form?"
    ],
    passage: {
      reference: "Philippians 2:6; 1 Corinthians 13:4",
      href: "/word/read?book=Philippians&chapter=2&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Passive form, active sense",
        body: "Deponent verbs have passive endings but active meaning. In Philippians, arbitratus est is a perfect deponent: it looks like a passive perfect but means he thought or he reckoned, and its object is the infinitive esse. In 1 Corinthians, æmulatur is a present deponent: it looks passive but means she envies, and it stands in a list of verbs describing caritas. The ending alone does not make a verb passive in sense; the dictionary entry must be checked. Here both deponents carry active force in Paul’s argument."
      }
    ],
    steps: [
      {
        title: "Read the deponent forms",
        body: "Note the passive-looking endings and the active meanings.",
        lines: [
          {
            form: "arbitratus est",
            sound: "ar-bee-TRAH-toos est",
            gloss: "he thought",
            note: "Perfect deponent; passive in form, active in sense, with esse as object."
          },
          {
            form: "non æmulatur",
            sound: "nohn eh-moo-LAH-toor",
            gloss: "she does not envy",
            note: "Present deponent; passive in form, active in sense, subject caritas."
          }
        ]
      },
      {
        title: "See the surrounding syntax",
        body: "Each deponent sits in a clause that shows its active force.",
        lines: [
          {
            form: "non rapinam arbitratus est",
            sound: "nohn rah-PEE-nahm ar-bee-TRAH-toos est",
            gloss: "he did not think it robbery",
            note: "arbitratus est takes rapinam as predicate accusative with esse."
          },
          {
            form: "Caritas non æmulatur",
            sound: "KAH-ree-tahs nohn eh-moo-LAH-toor",
            gloss: "Charity does not envy",
            note: "Caritas is the subject of the deponent æmulatur."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does arbitratus est mean, despite its passive form?",
        answer: "He thought or reckoned; it is a deponent perfect with active meaning, taking esse as its object."
      },
      {
        prompt: "What is the subject of æmulatur, and what does the verb mean?",
        answer: "The subject is caritas; æmulatur means she envies, a deponent present with active sense."
      },
      {
        prompt: "How do you know these verbs are deponent rather than passive?",
        answer: "Their meaning is active although the endings are passive; the dictionary entry confirms the deponent."
      }
    ]
  },
  {
    slug: "cor-future-passive-matthew",
    title: "Future and future passive",
    aim: "Compare salietur, erit ligatum, and absterget.",
    practices: [
      "Compare salietur, erit ligatum, and absterget.",
      "What voice and tense is salietur?"
    ],
    passage: {
      reference: "Matthew 5:13; Matthew 16:19; Revelation 21:4",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Three futures, two voices",
        body: "Latin forms the future differently across conjugations. The first two conjugations use -bi-/-bo- (amabit, monebitur), while the third and fourth use -e- in the passive: salietur, from the fourth-conjugation salio, is future passive, 'shall be salted.' The perfect passive participle with a future of sum makes a periphrastic future perfect passive: erit ligatum, 'shall have been bound.' absterget is simply future active, 'shall wipe away,' with an object. So the ending and the auxiliary, not word order, tell you whether the subject acts or is acted upon. Watch the participle's gender and number agree with the subject."
      }
    ],
    steps: [
      {
        title: "Identify the voice",
        body: "Read each clause and decide whether the subject acts or is acted upon.",
        lines: [
          {
            form: "salietur",
            sound: "sah-lee-EH-toor",
            gloss: "shall it be salted",
            note: "future passive, third person singular, from salio"
          },
          {
            form: "erit ligatum",
            sound: "EH-reet lee-GAH-toom",
            gloss: "it shall have been bound",
            note: "future of sum with perfect passive participle"
          },
          {
            form: "absterget",
            sound: "ahb-STEHR-jet",
            gloss: "shall wipe away",
            note: "future active, third person singular"
          }
        ]
      },
      {
        title: "Compare the constructions",
        body: "Set the periphrastic form beside the simple futures.",
        lines: [
          {
            form: "erit solutum",
            sound: "EH-reet soh-LOO-toom",
            gloss: "it shall have been loosed",
            note: "same periphrastic pattern as erit ligatum"
          },
          {
            form: "mittatur",
            sound: "meet-TAH-toor",
            gloss: "it be cast",
            note: "present subjunctive passive in a purpose clause"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What voice and tense is salietur?",
        answer: "Future passive, third person singular: 'shall it be salted.' The -e- future marker with the passive ending -tur shows it."
      },
      {
        prompt: "Why is erit ligatum passive in sense though erit is active in form?",
        answer: "The perfect passive participle ligatum carries the passive meaning; sum supplies only time. Together they make a periphrastic future perfect passive."
      },
      {
        prompt: "Which of the three forms is future active?",
        answer: "absterget, 'shall wipe away.' It takes a direct object, omnem lacrimam, and has no passive participle."
      }
    ]
  },
  {
    slug: "cor-genitive-matthew",
    title: "Genitives of relation",
    aim: "Compare sal terræ, portæ inferi, and gloria Dei.",
    practices: [
      "Compare sal terræ, portæ inferi, and gloria Dei.",
      "What case is terræ in sal terræ?"
    ],
    passage: {
      reference: "Matthew 5:13; Matthew 16:18; Romans 3:23",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "One case, several senses",
        body: "The genitive limits a noun, but the relation it names varies. In sal terræ the genitive names the sphere or relation: the salt that belongs to the earth, the earth's salt. In portæ inferi the genitive inferi is itself a noun, 'of the underworld,' naming the place from which the gates take their name. In gloria Dei the genitive marks possession or source: the glory that belongs to God. Case alone does not fix meaning; context and the head noun do. Note that terræ here is genitive singular, not nominative plural."
      }
    ],
    steps: [
      {
        title: "Find the head nouns",
        body: "Locate each genitive and the noun it depends on.",
        lines: [
          {
            form: "sal terræ",
            sound: "sahl TEHR-reh",
            gloss: "salt of the earth",
            note: "terræ genitive singular limiting sal"
          },
          {
            form: "portæ inferi",
            sound: "POHR-tay een-FEH-ree",
            gloss: "the gates of the underworld",
            note: "inferi is a noun in the genitive"
          },
          {
            form: "gloria Dei",
            sound: "GLOH-ree-ah DEH-ee",
            gloss: "the glory of God",
            note: "Dei genitive of possession or source"
          }
        ]
      },
      {
        title: "Test the relation",
        body: "Ask what question each genitive answers.",
        lines: [
          {
            form: "in quo salietur",
            sound: "een kwoh sah-lee-EH-toor",
            gloss: "wherewith shall it be salted",
            note: "the ablative quo names the means, a different relation from the genitive terræ"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is terræ in sal terræ?",
        answer: "Genitive singular, 'of the earth,' depending on sal. It is not nominative plural."
      },
      {
        prompt: "What kind of word is inferi in portæ inferi?",
        answer: "A noun in the genitive, 'of the underworld,' naming the place the gates belong to."
      },
      {
        prompt: "What relation does Dei express in gloria Dei?",
        answer: "Possession or source: the glory that is God's. The genitive limits gloria."
      }
    ]
  },
  {
    slug: "cor-imperative-matthew",
    title: "Imperatives and prohibitions",
    aim: "Compare da, docete, and nolite conformari.",
    practices: [
      "Compare da, docete, and nolite conformari.",
      "Why is da singular but docete plural?"
    ],
    passage: {
      reference: "Matthew 6:11; Matthew 28:19; Romans 12:2",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Number and prohibition",
        body: "The imperative changes with the number of those addressed. da is singular: 'give,' spoken to one. docete is plural: 'teach,' spoken to many, here the disciples sent to all nations. A negative command is not usually made with the bare imperative; Latin uses noli or nolite with an infinitive. nolite conformari is plural, 'do not be conformed,' addressed to the Roman Christians as a body. The positive counterpart, reformamini, is a plural passive imperative. So person and number, not just mood, shape the form."
      }
    ],
    steps: [
      {
        title: "Note the addressee",
        body: "Decide whether each command addresses one person or many.",
        lines: [
          {
            form: "da",
            sound: "dah",
            gloss: "give",
            note: "singular imperative of do"
          },
          {
            form: "docete",
            sound: "doh-CHEH-teh",
            gloss: "teach",
            note: "plural imperative of doceo"
          },
          {
            form: "nolite conformari",
            sound: "NOH-lee-teh kon-for-MAH-ree",
            gloss: "do not be conformed",
            note: "plural prohibition with nolite and infinitive"
          }
        ]
      },
      {
        title: "Pair with the positive form",
        body: "Set the prohibition beside its positive command.",
        lines: [
          {
            form: "reformamini",
            sound: "reh-for-MAH-mee-nee",
            gloss: "be reformed",
            note: "plural passive imperative, the positive counterpart"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why is da singular but docete plural?",
        answer: "da addresses one person, 'give'; docete addresses many, the disciples sent to the nations, 'teach.' The imperative ending shows the number."
      },
      {
        prompt: "How is the prohibition formed in nolite conformari?",
        answer: "With nolite, the plural imperative of nolo, plus the infinitive conformari: 'do not be conformed.' Latin avoids the bare negative imperative here."
      },
      {
        prompt: "What mood and voice is reformamini?",
        answer: "Imperative, plural, passive: 'be reformed.' It balances the prohibition as a positive command."
      }
    ]
  },
  {
    slug: "cor-jussive-subjunctive",
    title: "Fiat and the jussive",
    aim: "Compare Fiat lux with fiat voluntas tua.",
    practices: [
      "Compare Fiat lux with fiat voluntas tua.",
      "What mood and person is Fiat in Genesis 1:3?"
    ],
    passage: {
      reference: "Genesis 1:3; Matthew 6:10",
      href: "/word/read?book=Genesis&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "The same form, two settings",
        body: "Fiat is the third person singular present subjunctive of fio, fieri, factus sum, the passive of facio used intransitively: it means let it be made, let it come to be. In Genesis 1:3, Fiat lux is a jussive subjunctive, a command issued by God, and the narrative answers it at once with Et facta est lux. In Matthew 6:10 the identical form fiat voluntas tua stands inside the Lord's Prayer, a petition addressed to the Father. The morphology is the same; the speaker and the setting differ. Note also that the Latin subjunctive, not an imperative, carries the command."
      }
    ],
    steps: [
      {
        title: "Identify the form",
        body: "Find the verb that carries the command in each verse.",
        lines: [
          {
            form: "Fiat",
            sound: "FEE-aht",
            gloss: "Let there be",
            note: "Third person singular present subjunctive of fio, used as a jussive."
          },
          {
            form: "fiat",
            sound: "FEE-aht",
            gloss: "let ... be done",
            note: "The same form, here inside a petition."
          }
        ]
      },
      {
        title: "Watch the response",
        body: "See how the narrative answers the command.",
        lines: [
          {
            form: "Et facta est lux",
            sound: "et FAHK-tah est looks",
            gloss: "And light was made",
            note: "The fulfilment follows the jussive immediately."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood and person is Fiat in Genesis 1:3?",
        answer: "Third person singular present subjunctive of fio, used as a jussive: let there be."
      },
      {
        prompt: "How does fiat in Matthew 6:10 differ from Fiat in Genesis 1:3?",
        answer: "The form is identical; the setting differs. In Genesis God commands, in the Lord's Prayer the disciples petition the Father."
      }
    ]
  },
  {
    slug: "cor-psalm-numbering",
    title: "Vulgate Psalm numbering",
    aim: "Read three psalms whose Vulgate numbers differ from the English numbers.",
    practices: [
      "Read three psalms whose Vulgate numbers differ from the English numbers.",
      "Which English psalm corresponds to Vulgate Psalm 50?"
    ],
    passage: {
      reference: "Psalms 22, 50, 129 (Vulgate)",
      href: "/word/read?book=Psalms&chapter=22&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Why the numbers differ",
        body: "The Vulgate follows the Greek Septuagint numbering, which the Latin tradition kept; most English Bibles follow the Hebrew numbering. So Vulgate Psalm 22 is English Psalm 23, Vulgate 50 is English 51, and Vulgate 129 is English 130. The difference begins at Psalm 10 and recurs at several points, so a citation must say which numbering it uses. This course cites the Vulgate numbers throughout. The titles in the supplied verses, Psalmus David and Canticum graduum, are part of the Vulgate text and are read with the psalm."
      }
    ],
    steps: [
      {
        title: "Read the titles",
        body: "Note the heading that opens each psalm.",
        lines: [
          {
            form: "Psalmus David",
            sound: "PSAHL-moos DAH-veed",
            gloss: "A psalm of David",
            note: "The heading of Vulgate Psalm 22."
          },
          {
            form: "Canticum graduum",
            sound: "kahn-TEE-koom grah-DOO-oom",
            gloss: "A song of degrees",
            note: "The heading of Vulgate Psalm 129."
          }
        ]
      },
      {
        title: "Hear the openings",
        body: "Compare the first words of the three psalms.",
        lines: [
          {
            form: "Dominus regit me",
            sound: "DOH-mee-noos REH-jeet meh",
            gloss: "The Lord rules me",
            note: "Vulgate Psalm 22:1, English Psalm 23."
          },
          {
            form: "De profundis clamavi ad te, Domine",
            sound: "deh pro-FOON-dees klah-MAH-vee ahd teh DOH-mee-neh",
            gloss: "Out of the depths I have cried to you, O Lord",
            note: "Vulgate Psalm 129:1, English Psalm 130."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which English psalm corresponds to Vulgate Psalm 50?",
        answer: "English Psalm 51."
      },
      {
        prompt: "Which numbering does the Vulgate follow?",
        answer: "The Greek numbering, kept in the Latin tradition."
      },
      {
        prompt: "What is the Vulgate heading of Psalm 129?",
        answer: "Canticum graduum."
      }
    ]
  },
  {
    slug: "cor-coram",
    title: "Coram and in conspectu",
    aim: "Compare coram with the ablative and in conspectu with the genitive.",
    practices: [
      "Compare coram with the ablative and in conspectu with the genitive.",
      "What case does coram govern?"
    ],
    passage: {
      reference: "Matthew 5:16; Exodus 20:3; Psalm 50:6; Psalm 22:5",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Two ways to say before",
        body: "Coram is a preposition governing the ablative: coram hominibus, before men; coram me, before me; coram te, before you. The pronoun forms me and te are ablatives here, not accusatives. The idiom in conspectu takes a genitive instead: in conspectu meo, in my sight. Both expressions may be glossed before, but the case governed differs, so the construction must be learned with each phrase. Note that Psalm 50 is Psalm 51, and Psalm 22 is Psalm 23, in the English numbering."
      }
    ],
    steps: [
      {
        title: "Mark the case after coram",
        body: "Identify the case of each word governed by coram.",
        lines: [
          {
            form: "coram hominibus",
            sound: "KOH-rahm hoh-MEE-nee-boos",
            gloss: "before men",
            note: "Ablative plural of homo after coram."
          },
          {
            form: "coram me",
            sound: "KOH-rahm meh",
            gloss: "before me",
            note: "Ablative of the first person pronoun."
          },
          {
            form: "coram te",
            sound: "KOH-rahm teh",
            gloss: "before you",
            note: "Ablative of the second person pronoun."
          }
        ]
      },
      {
        title: "Contrast the other idiom",
        body: "See the genitive construction in the psalm.",
        lines: [
          {
            form: "in conspectu meo",
            sound: "een kohn-SPEK-too MEH-oh",
            gloss: "in my sight",
            note: "in conspectu with a genitive, a different construction from coram."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case does coram govern?",
        answer: "The ablative, as in coram hominibus and coram me."
      },
      {
        prompt: "What case follows in conspectu?",
        answer: "The genitive, as in in conspectu meo."
      },
      {
        prompt: "In Psalm 50:6, what is the case of te in coram te?",
        answer: "Ablative, governed by coram."
      }
    ]
  },
  {
    slug: "cor-ego-sum",
    title: "Ego sum across the Testaments",
    aim: "Compare Exodus 3:14, Revelation 1:8, and John 8:58.",
    practices: [
      "Compare Exodus 3:14, Revelation 1:8, and John 8:58.",
      "In Exodus 3:14, what follows sum in the phrase Ego sum qui sum?"
    ],
    passage: {
      reference: "Exodus 3:14; Revelation 1:8; John 8:58",
      href: "/word/read?book=Exodus&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "The same two words, three settings",
        body: "In all three verses the Vulgate keeps the phrase ego sum, yet the grammar around it differs. In Exodus, sum is followed by the relative clause qui sum, so the phrase stands alone as a name. In Revelation, ego sum takes a predicate, alpha et omega, and the titles principium et finis follow in apposition. In John, ego sum closes a clause introduced by antequam, after the subjunctive fieret; the present sum is retained rather than changed to a past tense. The Latin does not smooth these differences away, and the reader should notice that the same words carry different syntax in each place."
      }
    ],
    steps: [
      {
        title: "Read the syntax",
        body: "Look at what surrounds ego sum in each verse.",
        lines: [
          {
            form: "Ego sum qui sum",
            sound: "EH-goh soom kwee soom",
            gloss: "I am who am",
            note: "sum is followed by the relative clause qui sum; the phrase functions as a name."
          },
          {
            form: "Ego sum alpha et omega",
            sound: "EH-goh soom AL-fah et OH-meh-gah",
            gloss: "I am Alpha and Omega",
            note: "Here sum takes a predicate, the two Greek letters joined by et."
          },
          {
            form: "antequam Abraham fieret, ego sum",
            sound: "AHN-teh-kwahm ah-brah-AHM fee-EH-ret EH-goh soom",
            gloss: "before Abraham was made, I am",
            note: "antequam introduces fieret, a subjunctive; the main clause keeps the present sum."
          }
        ]
      },
      {
        title: "Compare the clauses",
        body: "Set the three verses side by side and note what each adds to ego sum.",
        lines: [
          {
            form: "Qui est, misit me ad vos",
            sound: "kwee est MEE-seet meh ahd vohs",
            gloss: "He who is has sent me to you",
            note: "Exodus turns the name into a title with a relative clause and a perfect verb."
          },
          {
            form: "principium et finis",
            sound: "preen-CHEE-pee-oom et FEE-nees",
            gloss: "the beginning and the end",
            note: "Revelation adds two more titles in apposition to alpha et omega."
          },
          {
            form: "Amen, amen dico vobis",
            sound: "AH-men, AH-men DEE-koh VOH-bees",
            gloss: "Amen, amen I say to you",
            note: "John opens with the doubled amen before the antequam clause."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "In Exodus 3:14, what follows sum in the phrase Ego sum qui sum?",
        answer: "The relative clause qui sum. The whole phrase stands as a name, and the next sentence turns it into a title: Qui est, misit me ad vos."
      },
      {
        prompt: "What predicate does ego sum take in Revelation 1:8?",
        answer: "alpha et omega, with principium et finis added in apposition. The verse then continues with qui est, et qui erat, et qui venturus est, omnipotens."
      },
      {
        prompt: "What mood is fieret in John 8:58, and what tense is sum?",
        answer: "fieret is imperfect subjunctive after antequam; sum remains present. The Vulgate does not shift the main verb to a past tense."
      }
    ]
  },
  {
    slug: "cor-verbum-manet",
    title: "The word remains",
    aim: "Compare Isaiah 40:8 with 1 Peter 1:25.",
    practices: [
      "Compare Isaiah 40:8 with 1 Peter 1:25.",
      "What single word does 1 Peter 1:25 omit from Isaiah 40:8?"
    ],
    passage: {
      reference: "Isaiah 40:8; 1 Peter 1:25",
      href: "/word/read?book=Isaiah&chapter=40&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "One clause, two lengths",
        body: "Both verses contain the clause verbum autem Domini manet in æternum; Isaiah adds the possessive nostri: verbum autem Domini nostri manet in æternum. Peter's line is shorter and drops nostri. In both, verbum is the subject, Domini (or Domini nostri) is a genitive depending on it, and manet is the present verb. The adverb autem marks a contrast with the preceding clause about grass and flower. Peter then adds a relative clause identifying the word with what was preached. The difference between the two Latin texts is small but visible, and the reader should be able to point to it."
      }
    ],
    steps: [
      {
        title: "Read the clause",
        body: "Identify subject, genitive, and verb in each verse.",
        lines: [
          {
            form: "verbum autem Domini nostri manet in æternum",
            sound: "VER-boom OW-tem DOH-mee-nee NOHS-tree MAH-net een eh-TER-noom",
            gloss: "but the word of our Lord remains for ever",
            note: "verbum is the subject; Domini nostri is a genitive phrase; manet is present."
          },
          {
            form: "Verbum autem Domini manet in æternum",
            sound: "VER-boom OW-tem DOH-mee-nee MAH-net een eh-TER-noom",
            gloss: "but the word of the Lord remains for ever",
            note: "Peter's line lacks nostri; the rest of the clause is the same."
          }
        ]
      },
      {
        title: "Compare the contexts",
        body: "Note what each verse adds before and after the shared clause.",
        lines: [
          {
            form: "exsiccatum est fœnum, et cecidit flos",
            sound: "ek-see-KAH-toom est FOH-noom et KEH-chee-deet flohs",
            gloss: "the grass is dried up, and the flower is fallen",
            note: "Isaiah sets the clause against the fading grass and flower."
          },
          {
            form: "hoc est autem verbum, quod evangelizatum est in vos",
            sound: "hohk est OW-tem VER-boom kwod eh-vahn-jeh-lee-DZAH-toom est een vohs",
            gloss: "but this is the word which was preached to you",
            note: "Peter adds a relative clause identifying the word with the preaching."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What single word does 1 Peter 1:25 omit from Isaiah 40:8?",
        answer: "nostri. Isaiah reads Domini nostri; Peter reads Domini. The rest of the clause, manet in æternum, is identical."
      },
      {
        prompt: "What is the subject and what is the verb in the shared clause?",
        answer: "verbum is the subject and manet is the present verb. Domini (or Domini nostri) is a genitive depending on verbum."
      },
      {
        prompt: "What does Peter add after the clause?",
        answer: "hoc est autem verbum, quod evangelizatum est in vos, a relative clause identifying the word with what was preached."
      }
    ]
  },
  {
    slug: "cor-ecce",
    title: "Ecce in Matthew and Revelation",
    aim: "Follow ecce through a quotation, a promise, and a vision.",
    practices: [
      "Follow ecce through a quotation, a promise, and a vision.",
      "Does ecce agree with the word that follows it?"
    ],
    passage: {
      reference: "Matthew 1:23; Matthew 28:20; Revelation 21:3",
      href: "/word/read?book=Matthew&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "A pointer, not a verb",
        body: "Ecce appears in all three verses, and in each it points forward to what follows. It is not a verb and does not agree with anything; it is an interjection that draws attention. In Matthew 1:23 it introduces the quotation from Isaiah: Ecce virgo in utero habebit. In Matthew 28:20 it introduces the promise ecce ego vobiscum sum. In Revelation 21:3 it introduces the vision Ecce tabernaculum Dei cum hominibus. The word after ecce may be a noun, a pronoun, or a whole clause; the reader should notice that the grammar of what follows changes, while ecce itself stays the same."
      }
    ],
    steps: [
      {
        title: "Read each ecce",
        body: "Note what follows ecce in each verse.",
        lines: [
          {
            form: "Ecce virgo in utero habebit",
            sound: "EK-cheh VEER-goh een OO-teh-roh hah-BEH-beet",
            gloss: "Behold a virgin shall have in the womb",
            note: "ecce introduces a noun phrase with its verb habebit."
          },
          {
            form: "ecce ego vobiscum sum",
            sound: "EK-cheh EH-goh voh-BEES-koom soom",
            gloss: "behold I am with you",
            note: "ecce introduces a whole clause, ego vobiscum sum."
          },
          {
            form: "Ecce tabernaculum Dei cum hominibus",
            sound: "EK-cheh tah-ber-NAH-koo-loom DEH-ee koom HOH-mee-nee-boos",
            gloss: "Behold the tabernacle of God with men",
            note: "ecce introduces a noun phrase with a genitive and a prepositional phrase."
          }
        ]
      },
      {
        title: "Compare the three settings",
        body: "Set the verses side by side and note the different contexts.",
        lines: [
          {
            form: "et vocabunt nomen ejus Emmanuel",
            sound: "et voh-KAH-boont NOH-men EH-yoos eh-mah-NOO-el",
            gloss: "and they shall call his name Emmanuel",
            note: "Matthew 1:23 continues the quotation and explains the name."
          },
          {
            form: "omnibus diebus, usque ad consummationem sæculi",
            sound: "OHM-nee-boos DEE-eh-boos OOS-kweh ahd kon-soo-mah-tsee-OH-nem SEH-koo-lee",
            gloss: "all days, even to the consummation of the world",
            note: "Matthew 28:20 extends the promise with a time phrase."
          },
          {
            form: "Et ipsi populus ejus erunt",
            sound: "et EEP-see POH-poo-loos EH-yoos eh-ROONT",
            gloss: "and they shall be his people",
            note: "Revelation 21:3 continues the vision with a promise about the people."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Does ecce agree with the word that follows it?",
        answer: "No. Ecce is an interjection, not a verb or adjective, and does not agree with anything. It simply points forward to what follows."
      },
      {
        prompt: "What kind of element follows ecce in Matthew 28:20?",
        answer: "A whole clause: ego vobiscum sum. In Matthew 1:23 and Revelation 21:3 a noun phrase follows instead."
      },
      {
        prompt: "What does Matthew 1:23 say the name Emmanuel means?",
        answer: "quod est interpretatum Nobiscum Deus, that is, interpreted, God with us. The verse gives the interpretation after the quotation."
      }
    ]
  },
  {
    slug: "cor-quoniam-1jn",
    title: "Quoniam in 1 John",
    aim: "Compare the quoniam of 1 John 1:5 with the bare clause of 4:8.",
    practices: [
      "Compare the quoniam of 1 John 1:5 with the bare clause of 4:8.",
      "What mood is est in both clauses, and why does that matter for reading quoniam?"
    ],
    passage: {
      reference: "1 John 1:5; 1 John 4:8",
      href: "/word/read?book=1 John&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "corpus",
    notes: [
      {
        title: "Quoniam introducing announced content",
        body: "In 1 John 1:5 the announcement is introduced by quoniam: quoniam Deus lux est. The conjunction marks the content of what was heard and is now announced, not a reason for the announcing. In 4:8 the same clause follows non novit Deum: quoniam Deus caritas est, giving the reason: because God is love. Both clauses are indicative, with est in each. The lesson asks you to notice that quoniam here does the work an English colon or that-clause does, and to compare the two verses side by side."
      }
    ],
    steps: [
      {
        title: "Read the two clauses",
        body: "Compare the conjunction and the verb in each verse.",
        lines: [
          {
            form: "quoniam Deus lux est",
            sound: "KWOH-nee-ahm DEH-oos looks est",
            gloss: "that God is light",
            note: "quoniam introduces the content of the annuntiatio; est is indicative."
          },
          {
            form: "quoniam Deus caritas est",
            sound: "KWOH-nee-ahm DEH-oos KAH-ree-tahs est",
            gloss: "that God is love",
            note: "Same conjunction, same indicative est, after non novit Deum."
          }
        ]
      },
      {
        title: "Name the function",
        body: "State what quoniam introduces in each place.",
        lines: [
          {
            form: "annuntiatio",
            sound: "ahn-noon-tsee-AH-tsee-oh",
            gloss: "announcement",
            note: "The noun whose content the quoniam clause supplies in 1:5."
          },
          {
            form: "non novit Deum",
            sound: "non NOH-veet DEH-oom",
            gloss: "does not know God",
            note: "The statement that the quoniam clause in 4:8 supports."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is est in both clauses, and why does that matter for reading quoniam?",
        answer: "Est is indicative in both. Quoniam introduces content stated as fact, not a purpose or a command, so the indicative fits the announcement."
      },
      {
        prompt: "Does 1 John 4:8 give a reason for not knowing God, or the content of what love requires?",
        answer: "The clause quoniam Deus caritas est states the ground: the one who does not love has not known God, because God is love. The Vulgate uses quoniam for this stated ground."
      }
    ]
  }
]
