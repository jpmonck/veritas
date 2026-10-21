import type { CourseLesson } from './types'

export const latinExpansionResearchLessons: CourseLesson[] = [
  {
    slug: "res-mat-quoniam",
    title: "Does Matthew use quoniam everywhere?",
    aim: "Answer whether the Clementine Matthew uses one conjunction for the clauses in the Beatitudes and the promise to Peter.",
    practices: [
      "Answer whether the Clementine Matthew uses one conjunction for the clauses in the Beatitudes and the promise to Peter.",
      "Is quoniam the only conjunction used for these clauses in the supplied Matthew lines?"
    ],
    passage: {
      reference: "Matthew 5:3–10; Matthew 16:18",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Two conjunctions, one Gospel",
        body: "The Beatitudes in Clementine Matthew 5:3–10 introduce their promises with quoniam: quoniam ipsorum est regnum cælorum, quoniam ipsi possidebunt terram, and so on. The verbs that follow are indicative futures or present est. At 16:18 the promise to Peter uses a different conjunction: quia tu es Petrus. So the answer to the research question is no: quoniam is not the only conjunction. Both quoniam and quia introduce clauses in this Gospel, and in these lines the mood stays indicative after each. Collect the evidence before drawing a rule."
      }
    ],
    steps: [
      {
        title: "Collect the conjunctions",
        body: "List each conjunction with the clause it introduces.",
        lines: [
          {
            form: "quoniam ipsorum est regnum cælorum",
            sound: "KWOH-nee-ahm eep-SOH-room est REH-nyoom CHEH-loh-room",
            gloss: "for theirs is the kingdom of heaven",
            note: "5:3 and 5:10; est is indicative."
          },
          {
            form: "quoniam ipsi possidebunt terram",
            sound: "KWOH-nee-ahm EEP-see pos-see-DEH-boont TEHR-ram",
            gloss: "for they shall possess the earth",
            note: "5:4; future indicative after quoniam."
          },
          {
            form: "quia tu es Petrus",
            sound: "KWEE-ah too es PEH-troos",
            gloss: "that you are Peter",
            note: "16:18; quia, not quoniam, with indicative es."
          }
        ]
      },
      {
        title: "Compare and conclude",
        body: "Weigh the two conjunctions against the question.",
        lines: [
          {
            form: "Beati pauperes spiritu",
            sound: "beh-AH-tsee POW-peh-rehs SPEE-ree-too",
            gloss: "blessed are the poor in spirit",
            note: "The Beatitude form that quoniam follows."
          },
          {
            form: "Et ego dico tibi",
            sound: "et EH-goh DEE-koh TEE-bee",
            gloss: "and I say to you",
            note: "The introduction to the quia clause at 16:18."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Is quoniam the only conjunction used for these clauses in the supplied Matthew lines?",
        answer: "No. The Beatitudes use quoniam, but 16:18 uses quia: quia tu es Petrus. Both introduce clauses with indicative verbs."
      },
      {
        prompt: "What mood follows each conjunction in the supplied lines?",
        answer: "Indicative throughout: est, possidebunt, consolabuntur, saturabuntur, vocabuntur, and es. Neither conjunction takes a subjunctive in these verses."
      },
      {
        prompt: "What evidence would you need before claiming Matthew always uses quoniam?",
        answer: "You would need to check every content clause in the Gospel, not just the Beatitudes. The single quia at 16:18 already disproves an absolute claim."
      }
    ]
  },
  {
    slug: "res-mat-supersubstantialem",
    title: "Which word for daily bread?",
    aim: "Answer which adjective the Clementine uses in the fourth petition.",
    practices: [
      "Answer which adjective the Clementine uses in the fourth petition.",
      "What adjective modifies panem in Matthew 6:11, and in what case?"
    ],
    passage: {
      reference: "Matthew 6:11",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Supersubstantialem, not daily",
        body: "In Clementine Matthew 6:11 the adjective modifying panem is supersubstantialem, an accusative singular agreeing with panem. The Vulgate here does not use a Latin word meaning daily; supersubstantialem renders a Greek compound and has been read as referring to bread beyond mere substance. The noun panem is accusative, object of da, and da is imperative. So the English word daily in this petition does not come from the Clementine Latin text; it reflects another rendering. Read the Latin first, then compare translations."
      }
    ],
    steps: [
      {
        title: "Parse the petition",
        body: "Identify the case of the noun and the mood of the verb.",
        lines: [
          {
            form: "Panem nostrum supersubstantialem",
            sound: "PAH-nem NOHS-troom soo-per-soob-stahn-tsee-AH-lem",
            gloss: "our supersubstantial bread",
            note: "panem accusative; supersubstantialem agrees with it."
          },
          {
            form: "da nobis hodie",
            sound: "dah NOH-bees HOH-dee-eh",
            gloss: "give us today",
            note: "da is imperative; nobis dative; hodie adverb."
          }
        ]
      },
      {
        title: "Answer the question",
        body: "State what the adjective shows about the English word.",
        lines: [
          {
            form: "supersubstantialem",
            sound: "soo-per-soob-stahn-tsee-AH-lem",
            gloss: "supersubstantial",
            note: "The Clementine adjective; it does not mean daily."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What adjective modifies panem in Matthew 6:11, and in what case?",
        answer: "Supersubstantialem, accusative singular, agreeing with panem, the object of da."
      },
      {
        prompt: "What does this show about the English word daily in this petition?",
        answer: "The Clementine Latin does not say daily; it says supersubstantialem. The English daily reflects a different rendering, not this Latin text."
      },
      {
        prompt: "What mood is da, and what does it govern?",
        answer: "Da is imperative, governing the accusative panem nostrum supersubstantialem, with nobis as dative recipient."
      }
    ]
  },
  {
    slug: "res-mat-debita",
    title: "Debts or trespasses?",
    aim: "Answer which noun family the Clementine uses in the fifth petition.",
    practices: [
      "Answer which noun family the Clementine uses in the fifth petition.",
      "Does Clementine Matthew 6:12 use a word for trespasses, or the debita/debitoribus family?"
    ],
    passage: {
      reference: "Matthew 6:12",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "The vocabulary of the fifth petition",
        body: "The Clementine petition uses the noun family of debt, not a word for trespass or sin. Debita is neuter plural accusative, the direct object of the imperative dimitte, and debitoribus is masculine plural dative, the indirect object of dimittimus. The pairing is deliberate: we ask God to remit our debts just as we remit to our debtors. Note that dimitte is singular imperative, addressed to God, while dimittimus is first person plural, describing us. The Latin therefore keeps the metaphor of owing and forgiving rather than substituting a moral term for sin."
      }
    ],
    steps: [
      {
        title: "Parse the petition",
        body: "Read the clause in order and identify the two noun forms that carry the debt metaphor.",
        lines: [
          {
            form: "et dimitte nobis debita nostra",
            sound: "et dee-MEET-teh NOH-bees DEH-bee-tah NOHS-trah",
            gloss: "and forgive us our debts",
            note: "dimitte is singular imperative; nobis is dative of the person; debita nostra is neuter plural accusative."
          },
          {
            form: "debitoribus nostris",
            sound: "deh-bee-TOH-ree-boos NOHS-trees",
            gloss: "to our debtors",
            note: "masculine plural dative, indirect object of dimittimus."
          }
        ]
      },
      {
        title: "Compare the two verbs",
        body: "Notice how the Latin shifts person between the two halves of the comparison.",
        lines: [
          {
            form: "dimittimus",
            sound: "dee-MEET-tee-moos",
            gloss: "we forgive",
            note: "first person plural present active indicative."
          },
          {
            form: "sicut et nos",
            sound: "SEE-koot et nohs",
            gloss: "as we also",
            note: "introduces the comparison clause."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Does Clementine Matthew 6:12 use a word for trespasses, or the debita/debitoribus family?",
        answer: "It uses the debita/debitoribus family: debita nostra and debitoribus nostris. No word meaning trespass appears in the verse."
      },
      {
        prompt: "What are the cases of debita and debitoribus?",
        answer: "Debita is neuter plural accusative, object of dimitte. Debitoribus is masculine plural dative, indirect object of dimittimus."
      }
    ]
  },
  {
    slug: "res-mat-pro-multis",
    title: "For many or for all?",
    aim: "Answer what the Clementine says over the cup in Matthew 26:28.",
    practices: [
      "Answer what the Clementine says over the cup in Matthew 26:28.",
      "In Clementine Matthew 26:28, is the blood poured out pro multis or pro omnibus?"
    ],
    passage: {
      reference: "Matthew 26:28",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Pro multis and the genitive of the testament",
        body: "The Clementine reads pro multis, not pro omnibus: the blood is poured out for many. The phrase novi testamenti is genitive singular, modifying sanguis, so the blood is the blood of the new testament. Effundetur is future passive indicative, third person singular, with sanguis as its subject. The preposition pro with the ablative multis expresses the beneficiaries of the pouring out. In remissionem peccatorum is a purpose phrase with the accusative. Students should note that the Latin here is precise: multis is plural and is not omnibus, and testamenti is genitive, not nominative."
      }
    ],
    steps: [
      {
        title: "Locate the key phrases",
        body: "Find the words that answer the question of extent and the words that name the covenant.",
        lines: [
          {
            form: "sanguis meus novi testamenti",
            sound: "SAHN-gwees MEH-oos NOH-vee tehs-tah-MEHN-tee",
            gloss: "my blood of the new testament",
            note: "novi testamenti is genitive singular, depending on sanguis."
          },
          {
            form: "pro multis",
            sound: "proh MOOL-tees",
            gloss: "for many",
            note: "pro with the ablative; multis is masculine plural."
          }
        ]
      },
      {
        title: "Parse the verb",
        body: "Identify the tense and voice of the pouring out.",
        lines: [
          {
            form: "effundetur",
            sound: "ef-foon-DEH-toor",
            gloss: "shall be poured out",
            note: "future passive indicative, third person singular."
          },
          {
            form: "in remissionem peccatorum",
            sound: "in reh-mees-see-OH-nem peh-kah-TOH-room",
            gloss: "to remission of sins",
            note: "purpose phrase with the accusative."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "In Clementine Matthew 26:28, is the blood poured out pro multis or pro omnibus?",
        answer: "Pro multis. The Clementine reads pro multis, not pro omnibus."
      },
      {
        prompt: "What case is novi testamenti, and what does it modify?",
        answer: "Genitive singular, modifying sanguis: the blood of the new testament."
      }
    ]
  },
  {
    slug: "res-mat-in-nomine",
    title: "One name or three names?",
    aim: "Answer whether Matthew 28:19 has a singular or plural form for name.",
    practices: [
      "Answer whether Matthew 28:19 has a singular or plural form for name.",
      "Is nomine in Clementine Matthew 28:19 singular or plural?"
    ],
    passage: {
      reference: "Matthew 28:19",
      href: "/word/read?book=Matthew&chapter=28&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "In nomine and the three genitives",
        body: "The Clementine has in nomine, ablative singular of nomen, governed by the preposition in. It is singular, not plural; a plural would read in nominibus. Three genitives depend on nomine: Patris, Filii, and Spiritus Sancti. Patris and Filii are genitive singular of pater and filius; Spiritus is genitive singular of spiritus, a fourth declension noun, and Sancti agrees with it. The singular name with three genitives is the point of the verse. The participle euntes and the imperative docete frame the command, and baptizantes continues it."
      }
    ],
    steps: [
      {
        title: "Identify the governing phrase",
        body: "Find the prepositional phrase and the noun it governs.",
        lines: [
          {
            form: "in nomine",
            sound: "een NOH-mee-neh",
            gloss: "in the name",
            note: "ablative singular of nomen, object of in."
          },
          {
            form: "baptizantes eos",
            sound: "bahp-tee-DZAHN-tehs EH-ohs",
            gloss: "baptizing them",
            note: "present participle with accusative object."
          }
        ]
      },
      {
        title: "List the genitives",
        body: "Name the three genitives that depend on nomine.",
        lines: [
          {
            form: "Patris, et Filii, et Spiritus Sancti",
            sound: "PAH-trees et FEE-lee-ee et SPEE-ree-toos SAHNK-tee",
            gloss: "of the Father, and of the Son, and of the Holy Spirit",
            note: "three genitive singulars depending on nomine."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Is nomine in Clementine Matthew 28:19 singular or plural?",
        answer: "Singular: ablative singular of nomen, governed by in. A plural would be nominibus."
      },
      {
        prompt: "Which three genitives depend on nomine?",
        answer: "Patris, Filii, and Spiritus Sancti: of the Father, of the Son, and of the Holy Spirit."
      }
    ]
  },
  {
    slug: "res-rom-in-quo",
    title: "What does in quo refer to?",
    aim: "Answer what the Latin form in quo can and cannot decide in Romans 5:12.",
    practices: [
      "Answer what the Latin form in quo can and cannot decide in Romans 5:12.",
      "Can in quo refer to mors? Why or why not?"
    ],
    passage: {
      reference: "Romans 5:12, 15–19",
      href: "/word/read?book=Romans&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "The ambiguity of in quo",
        body: "The form in quo is masculine or neuter ablative singular; it cannot be feminine, so it cannot agree with mors (feminine). It could take peccatum (neuter) or the masculine unum hominem, Adam, as its antecedent. The form alone therefore does not settle the antecedent. The paragraph repeats per unum and unius delicto, tying sin and death to one man, and verse 15 names unius hominis Jesu Christi as the counterpart. That repetition supports a reading but does not prove the syntax of in quo; the reader must weigh the context."
      }
    ],
    steps: [
      {
        title: "Survey the form",
        body: "Read the clause and list the candidates.",
        lines: [
          {
            form: "in quo omnes peccaverunt",
            sound: "een kwoh OHM-nehs peh-kah-VEH-roont",
            gloss: "in whom all have sinned",
            note: "quo is ablative singular; it can be masculine or neuter, not feminine."
          },
          {
            form: "per unum hominem",
            sound: "pehr OO-noom OH-mee-nem",
            gloss: "through one man",
            note: "unum hominem is masculine; a possible antecedent for quo."
          },
          {
            form: "per peccatum mors",
            sound: "pehr peh-KAH-toom mohrs",
            gloss: "through sin, death",
            note: "peccatum is neuter; mors is feminine and so cannot be the antecedent of quo."
          }
        ]
      },
      {
        title: "Weigh the paragraph",
        body: "Compare the repeated phrases in the following verses.",
        lines: [
          {
            form: "unius delicto multi mortui sunt",
            sound: "oo-NEE-oos deh-LEEK-toh MOOL-tee MOHR-too-ee soont",
            gloss: "by the offence of one many are dead",
            note: "delictum recurs, linking sin to the one man."
          },
          {
            form: "per unum Jesum Christum",
            sound: "pehr OO-noom YEH-soom KREES-toom",
            gloss: "through one Jesus Christ",
            note: "the parallel per unum sets Adam and Christ against each other."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Can in quo refer to mors? Why or why not?",
        answer: "No. mors is feminine, and quo cannot be feminine; it is masculine or neuter ablative singular."
      },
      {
        prompt: "What does the paragraph repeat, and what does that repetition show?",
        answer: "It repeats per unum and unius delicto, linking sin and death to one man and setting Christ as the counterpart. This supports a reading but does not by itself prove the antecedent of quo."
      }
    ]
  },
  {
    slug: "res-rom-non-erubesco",
    title: "I am not ashamed",
    aim: "Answer how the Clementine orders the negated verb and its object in Romans 1:16.",
    practices: [
      "Answer how the Clementine orders the negated verb and its object in Romans 1:16.",
      "What case is Evangelium, and what is its function?"
    ],
    passage: {
      reference: "Romans 1:16–17",
      href: "/word/read?book=Romans&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Negated verb and object",
        body: "The clause Non enim erubesco Evangelium places the negated verb first and its object after it. Evangelium is accusative singular, the direct object of erubesco. The particle enim is postpositive, so it stands second in its clause, and it marks a reason: Paul is not ashamed because the gospel is God's power. The same particle opens the next clause, Virtus enim Dei est, giving the ground for the first statement. In verse 17 Justitia enim Dei repeats the pattern. Virtus Dei is the subject of est, and justitia Dei is the subject of revelatur; both are nominative phrases, not predicate nominatives."
      }
    ],
    steps: [
      {
        title: "Parse the clause",
        body: "Identify the verb, its negation, and its object.",
        lines: [
          {
            form: "Non enim erubesco Evangelium",
            sound: "nohn EH-neem eh-roo-BEHS-koh eh-vahn-JEH-lee-oom",
            gloss: "For I am not ashamed of the gospel",
            note: "Evangelium is accusative singular, object of erubesco; enim is postpositive."
          },
          {
            form: "Virtus enim Dei est",
            sound: "VEER-toos EH-neem DEH-ee est",
            gloss: "for it is the power of God",
            note: "enim again in second position; virtus is the subject, and Dei is genitive."
          }
        ]
      },
      {
        title: "Trace the reason",
        body: "See how enim links the two statements.",
        lines: [
          {
            form: "in salutem omni credenti",
            sound: "een sah-LOO-tem OHM-nee kreh-DEHN-tee",
            gloss: "to salvation to everyone who believes",
            note: "credenti is dative singular, agreeing with omni."
          },
          {
            form: "Justitia enim Dei in eo revelatur",
            sound: "yoo-STEE-tsee-ah EH-neem DEH-ee een EH-oh reh-veh-LAH-toor",
            gloss: "for the justice of God is revealed in it",
            note: "justitia Dei is the subject; revelatur is passive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is Evangelium, and what is its function?",
        answer: "Accusative singular, the direct object of erubesco."
      },
      {
        prompt: "What does enim do, and where does it stand?",
        answer: "It marks a reason or ground. It is postpositive, standing second in its clause, as in Non enim and Virtus enim."
      }
    ]
  },
  {
    slug: "res-rom-justificati-gratis",
    title: "Justified freely",
    aim: "Answer how the Clementine states the means and the basis of justification in Romans 3.",
    practices: [
      "Answer how the Clementine states the means and the basis of justification in Romans 3.",
      "What is the case and voice of justificati?"
    ],
    passage: {
      reference: "Romans 3:23–24, 28",
      href: "/word/read?book=Romans&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Means and basis",
        body: "Justificati is a perfect passive participle, nominative plural masculine, agreeing with the implied subject of the sentence, all who believe. Gratis is an adverb meaning freely, not a noun; it modifies justificati. The means is stated twice with per: per gratiam ipsius and per redemptionem quæ est in Christo Jesu. In verse 28 justificari is the present passive infinitive, the object of Arbitramur, and per fidem sine operibus legis states the means. The passive voice throughout keeps God as the implied agent of justification."
      }
    ],
    steps: [
      {
        title: "Parse the participle",
        body: "Identify the form and its agreement.",
        lines: [
          {
            form: "Justificati gratis",
            sound: "yoo-stee-fee-KAH-tee GRAH-tees",
            gloss: "justified freely",
            note: "perfect passive participle, nominative plural masculine; gratis is an adverb."
          },
          {
            form: "per gratiam ipsius",
            sound: "pehr GRAH-tsee-ahm EEP-see-oos",
            gloss: "by his grace",
            note: "per with accusative states the means."
          }
        ]
      },
      {
        title: "Compare the infinitive",
        body: "See the same verb in verse 28.",
        lines: [
          {
            form: "justificari hominem per fidem",
            sound: "yoo-stee-fee-KAH-ree OH-mee-nem pehr FEE-dem",
            gloss: "a man to be justified by faith",
            note: "present passive infinitive, object of Arbitramur."
          },
          {
            form: "sine operibus legis",
            sound: "SEE-neh oh-PEH-ree-boos LEH-jees",
            gloss: "without the works of the law",
            note: "sine with ablative; legis is genitive singular."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What is the case and voice of justificati?",
        answer: "Nominative plural masculine, passive voice, perfect participle."
      },
      {
        prompt: "Is gratis a noun or an adverb, and what does it modify?",
        answer: "It is an adverb meaning freely, modifying justificati."
      },
      {
        prompt: "How is the means of justification stated in verse 24?",
        answer: "Twice with per and the accusative: per gratiam ipsius and per redemptionem quæ est in Christo Jesu."
      }
    ]
  },
  {
    slug: "res-rom-stipendia",
    title: "The wages of sin",
    aim: "Answer why Romans 6:23 has no verb in its first clause.",
    practices: [
      "Answer why Romans 6:23 has no verb in its first clause.",
      "Does the first clause of Romans 6:23 contain a finite verb?"
    ],
    passage: {
      reference: "Romans 6:23",
      href: "/word/read?book=Romans&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Verbless clauses and cases",
        body: "The verse falls into two parallel clauses, each built without a finite verb: Stipendia enim peccati, mors, and Gratia autem Dei, vita æterna. Stipendia is neuter plural nominative, the subject; peccati is genitive singular, the wages that belong to sin. Mors is feminine singular nominative, the predicate, and the copula is simply omitted, as Latin often does in maxims. In the second clause gratia is nominative, Dei genitive, and vita æterna nominative predicate, with in Christo Jesu Domino nostro closing the sentence. English must supply a form of to be in both halves: the wages of sin is death, the grace of God is life eternal."
      }
    ],
    steps: [
      {
        title: "Parse the two clauses",
        body: "Read each half as subject plus predicate noun, with the copula left out.",
        lines: [
          {
            form: "Stipendia enim peccati, mors.",
            sound: "stee-PEHN-dee-ah EH-neem peh-KAH-tee, mors",
            gloss: "For the wages of sin, death.",
            note: "Stipendia is neuter plural nominative; peccati genitive; mors nominative predicate."
          },
          {
            form: "Gratia autem Dei, vita æterna",
            sound: "GRAH-tsee-ah OW-tem DEH-ee, VEE-tah eh-TEHR-nah",
            gloss: "But the grace of God, life eternal",
            note: "Gratia and vita are nominative; Dei is genitive; autem marks the contrast."
          }
        ]
      },
      {
        title: "Supply the English verb",
        body: "Notice what the Latin leaves unsaid and what English cannot.",
        lines: [
          {
            form: "in Christo Jesu Domino nostro",
            sound: "een KREES-toh YEH-soo DOH-mee-noh NOS-troh",
            gloss: "in Christ Jesus our Lord",
            note: "Ablative after in, closing the sentence."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Does the first clause of Romans 6:23 contain a finite verb?",
        answer: "No. Stipendia enim peccati, mors has no finite verb; the copula is omitted and English must supply is."
      },
      {
        prompt: "What cases are stipendia and mors?",
        answer: "Stipendia is neuter plural nominative, the subject; mors is feminine singular nominative, the predicate noun."
      }
    ]
  },
  {
    slug: "res-rom-abba",
    title: "Abba and Pater",
    aim: "Answer how the Clementine prints the cry in Romans 8:15.",
    practices: [
      "Answer how the Clementine prints the cry in Romans 8:15.",
      "Is Abba translated in the Clementine text of Romans 8:15?"
    ],
    passage: {
      reference: "Romans 8:15",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "A retained Semitic word",
        body: "The verse contrasts two spirits: spiritum servitutis, a spirit of bondage leading again into fear, and spiritum adoptionis filiorum, the spirit of adoption of sons. The relative clause in quo clamamus introduces the cry that follows. The Clementine text keeps the Aramaic Abba untranslated and places the Latin rendering in parentheses: Abba (Pater). So the reader sees the original word and its gloss side by side. Note that clamamus is first person plural, we cry, and the whole phrase depends on the spirit as the sphere in which the cry is made."
      }
    ],
    steps: [
      {
        title: "Read the contrast",
        body: "Track the two accusative objects of accepistis and the clause that follows.",
        lines: [
          {
            form: "spiritum servitutis iterum in timore",
            sound: "SPEE-ree-toom sehr-vee-TOO-tees EE-teh-room een tee-MOH-reh",
            gloss: "the spirit of bondage again in fear",
            note: "Accusative object of accepistis; servitutis is genitive."
          },
          {
            form: "spiritum adoptionis filiorum",
            sound: "SPEE-ree-toom ah-dop-tsee-OH-nees fee-lee-OH-room",
            gloss: "the spirit of adoption of sons",
            note: "Two genitives depending on spiritum."
          }
        ]
      },
      {
        title: "Examine the cry",
        body: "See how the Vulgate handles the Aramaic word.",
        lines: [
          {
            form: "in quo clamamus: Abba (Pater)",
            sound: "een kwoh klah-MAH-moos: AB-bah (PAH-tehr)",
            gloss: "in whom we cry: Abba (Father)",
            note: "Abba is retained; Pater stands in parentheses as its rendering."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Is Abba translated in the Clementine text of Romans 8:15?",
        answer: "No. Abba is retained untranslated, and the Latin Pater is supplied in parentheses after it."
      },
      {
        prompt: "What stands in parentheses after Abba?",
        answer: "Pater, the Latin word for Father, given as a gloss on the Aramaic."
      }
    ]
  },
  {
    slug: "res-rom-quoniam-quia",
    title: "Two conjunctions in Romans 8",
    aim: "Answer whether Romans 8 uses quoniam and quia for the same kind of clause.",
    practices: [
      "Answer whether Romans 8 uses quoniam and quia for the same kind of clause.",
      "Which conjunction introduces the clause in Romans 8:28, and which in 8:38?"
    ],
    passage: {
      reference: "Romans 8:28, 38; Romans 6:3",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Quoniam and quia",
        body: "Three clauses show the two conjunctions side by side. Scimus autem quoniam diligentibus Deum omnia cooperantur in bonum uses quoniam after a verb of knowing. Certus sum enim quia neque mors, neque vita ... uses quia after certus sum. The question in Romans 6:3, an ignoratis quia quicumque baptizati sumus, uses quia after a verb of ignorance. In all three the clause is stated as fact: cooperantur and sumus are indicative, and the list in 8:38 has no expressed verb. The choice between quoniam and quia does not track the speaker or the certainty of the content; both introduce a plain statement of fact."
      }
    ],
    steps: [
      {
        title: "Two conjunctions",
        body: "Compare the conjunction after Scimus with the conjunction after Certus sum.",
        lines: [
          {
            form: "Scimus autem quoniam diligentibus Deum omnia cooperantur in bonum",
            sound: "SHEE-moos OW-tem KWOH-nee-ahm dee-lee-JEN-tee-boos DEH-oom OHM-nee-ah koh-oh-peh-RAHN-toor een BOH-noom",
            gloss: "And we know that to them that love God all things work together to good",
            note: "Quoniam introduces an indicative clause: cooperantur."
          },
          {
            form: "Certus sum enim quia neque mors, neque vita",
            sound: "CHEHR-toos soom EH-neem KWEE-ah NEH-kweh mors, NEH-kweh VEE-tah",
            gloss: "For I am sure that neither death, nor life",
            note: "Quia introduces a list of nominatives with no expressed verb."
          }
        ]
      },
      {
        title: "A third clause, the same quia",
        body: "Check the conjunction after a verb of ignorance, and the mood of its verb.",
        lines: [
          {
            form: "an ignoratis quia quicumque baptizati sumus",
            sound: "ahn een-nyoh-RAH-tees KWEE-ah kwee-KOOM-kweh bap-tee-DZAH-tee SOO-moos",
            gloss: "Or do you not know that all we who are baptized",
            note: "Quia after a verb of ignorance, with indicative sumus."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which conjunction introduces the clause in Romans 8:28, and which in 8:38?",
        answer: "8:28 uses quoniam after Scimus; 8:38 uses quia after Certus sum."
      },
      {
        prompt: "Are the verbs in these clauses indicative or subjunctive?",
        answer: "Indicative: cooperantur in 8:28 and sumus in 6:3; the list in 8:38 has no expressed verb."
      }
    ]
  },
  {
    slug: "res-psa-numbering",
    title: "Why the Psalm numbers differ",
    aim: "Answer how the Vulgate numbers Psalms 22, 50, and 129 against the English numbering.",
    practices: [
      "Answer how the Vulgate numbers Psalms 22, 50, and 129 against the English numbering.",
      "Which English psalm corresponds to Vulgate Psalm 22, and what are its opening Latin words?"
    ],
    passage: {
      reference: "Psalms 22, 50, 129 (Vulgate)",
      href: "/word/read?book=Psalms&chapter=22&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Two numberings, one psalter",
        body: "The Clementine Vulgate follows the Septuagint's numbering, which runs one behind the Hebrew and English psalters from Psalm 10 to Psalm 148. So Vulgate Psalm 22 is English Psalm 23, Vulgate 50 is English 51, and Vulgate 129 is English 130. The opening words make each psalm easy to recognize: Dominus regit me for the shepherd psalm, the Miserere heading with Nathan and Bethsabee for the penitential psalm, and De profundis for the gradual song. This course cites the Vulgate number because every Latin form is copied from the Clementine text, and the chapter number must match the text being read."
      }
    ],
    steps: [
      {
        title: "Match each psalm to its English number",
        body: "Read the opening of each supplied psalm and give the English number.",
        lines: [
          {
            form: "Dominus regit me",
            sound: "DOH-mee-noos REH-jeet meh",
            gloss: "the Lord rules me",
            note: "Vulgate Psalm 22:1; English Psalm 23."
          },
          {
            form: "In finem. Psalmus David",
            sound: "een FEE-nem psal-MOOS dah-VEED",
            gloss: "to the end. A psalm of David",
            note: "Vulgate Psalm 50:1; English Psalm 51."
          },
          {
            form: "De profundis clamavi ad te, Domine",
            sound: "deh pro-FOON-dees klah-MAH-vee ahd teh DOH-mee-neh",
            gloss: "Out of the depths I have cried to you, O Lord",
            note: "Vulgate Psalm 129:1; English Psalm 130."
          }
        ]
      },
      {
        title: "Name the recognizable openings",
        body: "The first words of each psalm serve as its traditional title in the liturgy.",
        lines: [
          {
            form: "in loco pascuæ",
            sound: "een LOH-koh pah-SKOO-eh",
            gloss: "in a place of pasture",
            note: "Continues the shepherd opening of Psalm 22."
          },
          {
            form: "cum venit ad eum Nathan propheta",
            sound: "koom VEH-neet ahd EH-oom NAH-tahn pro-FEH-tah",
            gloss: "when Nathan the prophet came to him",
            note: "The historical heading of Psalm 50."
          },
          {
            form: "Canticum graduum",
            sound: "kahn-TEE-koom grah-DOO-oom",
            gloss: "A canticle of degrees",
            note: "The heading of Psalm 129."
          }
        ]
      },
      {
        title: "State why the course cites the Vulgate number",
        body: "The Latin text is the Clementine, so its chapter numbers govern every citation.",
        lines: [
          {
            form: "Psalmus David",
            sound: "psal-MOOS dah-VEED",
            gloss: "A psalm of David",
            note: "The heading shared by Psalms 22 and 50 in the Vulgate."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which English psalm corresponds to Vulgate Psalm 22, and what are its opening Latin words?",
        answer: "English Psalm 23. It opens Psalmus David. Dominus regit me, et nihil mihi deerit."
      },
      {
        prompt: "Which English psalm corresponds to Vulgate Psalm 50, and what opening marks it?",
        answer: "English Psalm 51. It opens In finem. Psalmus David, with the heading naming Nathan and Bethsabee."
      },
      {
        prompt: "Which English psalm corresponds to Vulgate Psalm 129, and what are its opening words?",
        answer: "English Psalm 130. It opens Canticum graduum. De profundis clamavi ad te, Domine."
      }
    ]
  },
  {
    slug: "res-psa-ipsa",
    title: "What does ipsa agree with?",
    aim: "Answer what ipsa agrees with in Psalm 22:4.",
    practices: [
      "Answer what ipsa agrees with in Psalm 22:4.",
      "What gender and number is ipsa in this verse?"
    ],
    passage: {
      reference: "Psalm 22:4 (Vulgate)",
      href: "/word/read?book=Psalms&chapter=22&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "A feminine pronoun with two nouns",
        body: "The Vulgate numbers this psalm 22 where the English Bible numbers it 23. In this verse the psalmist names two things that comfort him: virga tua, a feminine first-declension noun, and baculus tuus, a masculine second-declension noun. The pronoun ipsa is not feminine singular here. It is the neuter plural of ipse, and the verb consolata sunt is neuter plural, agreeing with the two implements taken together. A feminine singular ipsa would require consolata est. The Vulgate therefore treats rod and staff as a pair, and the plural verb, not the noun nearest the pronoun, fixes the reading."
      }
    ],
    steps: [
      {
        title: "Identify the two nouns",
        body: "Find the nouns the pronoun could agree with and give their gender and number.",
        lines: [
          {
            form: "Virga tua",
            sound: "VEER-gah TOO-ah",
            gloss: "your rod",
            note: "Feminine singular, first declension."
          },
          {
            form: "baculus tuus",
            sound: "BAH-koo-loos TOO-oos",
            gloss: "and your staff",
            note: "Masculine singular, second declension."
          }
        ]
      },
      {
        title: "Place the pronoun",
        body: "See where ipsa stands and what it points back to.",
        lines: [
          {
            form: "ipsa me consolata sunt",
            sound: "EEP-sah meh kon-soh-LAH-tah soont",
            gloss: "they have comforted me",
            note: "ipsa is neuter plural; consolata sunt is plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What gender and number is ipsa in this verse?",
        answer: "Neuter plural, not feminine singular. The form ipsa can be feminine singular or neuter plural; the verb decides."
      },
      {
        prompt: "What does ipsa agree with, and what shows it?",
        answer: "It agrees with virga and baculus taken together as a pair. consolata sunt is neuter plural; a feminine singular ipsa would take consolata est."
      },
      {
        prompt: "Why is the verb plural?",
        answer: "Because the subject is the two implements, rod and staff, summed up by the neuter plural ipsa."
      }
    ]
  },
  {
    slug: "res-isa-virgo",
    title: "Two annunciations of Emmanuel",
    aim: "Answer how Isaiah 7:14 and Matthew 1:23 differ in the Clementine.",
    practices: [
      "Answer how Isaiah 7:14 and Matthew 1:23 differ in the Clementine.",
      "How does Matthew 1:23 word the conception differently from Isaiah 7:14?"
    ],
    passage: {
      reference: "Isaiah 7:14; Matthew 1:23",
      href: "/word/read?book=Isaiah&chapter=7&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "One prophecy, two wordings",
        body: "Isaiah 7:14 has ecce virgo concipiet, et pariet filium: the virgin shall conceive and bear a son. Matthew 1:23 has Ecce virgo in utero habebit, et pariet filium: the virgin shall have in the womb and bear a son. Both lines share pariet filium and the name Emmanuel, and Matthew adds the interpretation Nobiscum Deus. The difference is in the conception clause: Isaiah uses the simple future concipiet, Matthew the phrase in utero habebit. The Clementine preserves both readings as they stand; the course does not harmonize them but reads each in its own book."
      }
    ],
    steps: [
      {
        title: "Compare the conception clauses",
        body: "Set the two clauses side by side and note the verb each uses.",
        lines: [
          {
            form: "ecce virgo concipiet",
            sound: "EK-cheh VEER-goh kon-CHEE-pee-et",
            gloss: "behold a virgin shall conceive",
            note: "Isaiah 7:14, simple future."
          },
          {
            form: "Ecce virgo in utero habebit",
            sound: "EK-cheh VEER-goh een OO-teh-roh hah-BEH-beet",
            gloss: "Behold a virgin shall have in the womb",
            note: "Matthew 1:23, a different phrasing of the conception."
          }
        ]
      },
      {
        title: "Note what both lines share",
        body: "Find the common words that bind the two verses.",
        lines: [
          {
            form: "et pariet filium",
            sound: "et PAH-ree-et FEE-lee-oom",
            gloss: "and shall bring forth a son",
            note: "Identical in both verses."
          },
          {
            form: "nomen ejus Emmanuel",
            sound: "NOH-men EH-yoos em-mah-NOO-el",
            gloss: "his name Emmanuel",
            note: "Shared name; Matthew adds the interpretation."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "How does Matthew 1:23 word the conception differently from Isaiah 7:14?",
        answer: "Isaiah has ecce virgo concipiet; Matthew has Ecce virgo in utero habebit."
      },
      {
        prompt: "What do both lines share?",
        answer: "Both have et pariet filium and the name Emmanuel."
      },
      {
        prompt: "What does Matthew add after the name?",
        answer: "The interpretation quod est interpretatum Nobiscum Deus."
      }
    ]
  },
  {
    slug: "res-isa-parvulus",
    title: "A child is born",
    aim: "Answer what the Clementine calls the child in Isaiah 9:6.",
    practices: [
      "Answer what the Clementine calls the child in Isaiah 9:6.",
      "What case is Parvulus, and what is its function?"
    ],
    passage: {
      reference: "Isaiah 9:6",
      href: "/word/read?book=Isaiah&chapter=9&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "The child and his titles",
        body: "Parvulus is a masculine nominative singular, the subject of natus est, and filius, also nominative, is the subject of datus est. natus est is the perfect of the deponent nascor, active in sense; datus est is the perfect passive of do. The future passive vocabitur introduces the naming formula nomen ejus, and the titles follow as predicate nominatives: Admirabilis, Consiliarius, Deus, Fortis, Pater futuri sæculi, Princeps pacis. Note that the Vulgate numbering here agrees with the English; the Hebrew verse division differs, but the Clementine prints this as verse 6. Read the titles as a list of names given to the child, not as separate sentences."
      }
    ],
    steps: [
      {
        title: "Find the naming formula",
        body: "Locate the clause that introduces the titles.",
        lines: [
          {
            form: "et vocabitur nomen ejus",
            sound: "et vo-KAH-bee-toor NOH-men EH-yoos",
            gloss: "and his name shall be called",
            note: "Future passive of voco with nomen as subject."
          }
        ]
      },
      {
        title: "List the titles",
        body: "Read the predicate nominatives that follow the formula.",
        lines: [
          {
            form: "Admirabilis, Consiliarius, Deus, Fortis",
            sound: "ahd-mee-RAH-bee-lees, kon-see-lee-AH-ree-oos, DEH-oos, FOR-tees",
            gloss: "Wonderful, Counsellor, God, Mighty",
            note: "Nominatives, predicate complements of vocabitur."
          },
          {
            form: "Pater futuri sæculi, Princeps pacis",
            sound: "PAH-ter foo-TOO-ree SEH-koo-lee, PREEN-cheps PAH-chees",
            gloss: "Father of the world to come, Prince of peace",
            note: "Genitive complements define each title."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is Parvulus, and what is its function?",
        answer: "Nominative singular masculine, subject of natus est."
      },
      {
        prompt: "What mood and tense is vocabitur?",
        answer: "Future indicative passive of voco."
      },
      {
        prompt: "Which titles follow nomen ejus, in order?",
        answer: "Admirabilis, Consiliarius, Deus, Fortis, Pater futuri sæculi, Princeps pacis."
      }
    ]
  },
  {
    slug: "res-gen-ipsa",
    title: "Ipsa or ipse?",
    aim: "Answer which pronoun the Clementine has in Genesis 3:15.",
    practices: [
      "Answer which pronoun the Clementine has in Genesis 3:15.",
      "Does the Clementine read ipsa or ipse in Genesis 3:15?"
    ],
    passage: {
      reference: "Genesis 3:15",
      href: "/word/read?book=Genesis&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "The pronoun and its referent",
        body: "The Clementine reads ipsa, feminine nominative singular, referring to the woman just named. mulierem is accusative, so ipsa does not agree with it in case; it is the nominative subject of conteret. semen, which is neuter, stands nearer, but ipsa cannot agree with it. The verb conteret is future active, 'she shall crush.' The second clause turns to the serpent: tu insidiaberis calcaneo ejus, where insidiaberis is future passive in form but active in sense, 'you shall lie in wait for.' The reading ipsa is the Clementine text; some Latin witnesses have ipse, referring to the seed. Students should note that the pronoun's gender, not word order, decides the referent here."
      }
    ],
    steps: [
      {
        title: "Identify the pronoun",
        body: "Find the subject of conteret.",
        lines: [
          {
            form: "ipsa conteret caput tuum",
            sound: "EEP-sah KON-teh-ret KAH-poot TOO-oom",
            gloss: "she shall crush your head",
            note: "Feminine nominative, referring to the woman; mulierem is accusative."
          }
        ]
      },
      {
        title: "Read the serpent's clause",
        body: "Note the verb addressed to the serpent.",
        lines: [
          {
            form: "tu insidiaberis calcaneo ejus",
            sound: "too een-see-dee-AH-beh-rees kal-KAH-neh-oh EH-yoos",
            gloss: "you shall lie in wait for his heel",
            note: "Future passive form with active meaning."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Does the Clementine read ipsa or ipse in Genesis 3:15?",
        answer: "Ipsa."
      },
      {
        prompt: "What gender and case is ipsa, and with what noun does it agree?",
        answer: "Feminine nominative singular, referring to the woman. mulierem is accusative, so the pronoun cannot agree with it in case; it is the subject of conteret."
      },
      {
        prompt: "What tense is conteret?",
        answer: "Future active."
      }
    ]
  },
  {
    slug: "res-exo-ego-sum",
    title: "I am who I am",
    aim: "Answer how the Clementine renders the divine name in Exodus 3:14.",
    practices: [
      "Answer how the Clementine renders the divine name in Exodus 3:14.",
      "What are the two Latin clauses for the divine name in Exodus 3:14?"
    ],
    passage: {
      reference: "Exodus 3:14; John 8:58",
      href: "/word/read?book=Exodus&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "The name and its echo",
        body: "Exodus 3:14 gives two clauses: Ego sum qui sum, and Qui est, misit me ad vos. In the first, sum is indicative in both clauses; qui is the relative pronoun with God as antecedent. In the second, Qui est is a relative clause used as a title, subject of misit. John 8:58 echoes the first clause: antequam Abraham fieret, ego sum, where fieret is imperfect subjunctive after antequam and ego sum stands without a complement. Compare the two passages and note how the Gospel takes up the Exodus formula."
      }
    ],
    steps: [
      {
        title: "The first clause",
        body: "Read the name as given to Moses.",
        lines: [
          {
            form: "Ego sum qui sum",
            sound: "EH-goh soom kwee soom",
            gloss: "I am who am",
            note: "Indicative sum in both clauses; qui is relative."
          }
        ]
      },
      {
        title: "The title clause",
        body: "See how the name becomes a subject.",
        lines: [
          {
            form: "Qui est, misit me ad vos",
            sound: "kwee est, MEE-seet meh ahd vohs",
            gloss: "He who is has sent me to you",
            note: "Relative clause used as a title, subject of misit."
          }
        ]
      },
      {
        title: "The Gospel echo",
        body: "Compare John 8:58.",
        lines: [
          {
            form: "antequam Abraham fieret, ego sum",
            sound: "ahn-teh-kwahm AH-brah-hahm FEE-eh-ret, EH-goh soom",
            gloss: "before Abraham was made, I am",
            note: "fieret is imperfect subjunctive after antequam."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What are the two Latin clauses for the divine name in Exodus 3:14?",
        answer: "Ego sum qui sum, and Qui est, misit me ad vos."
      },
      {
        prompt: "What mood is sum in Ego sum qui sum?",
        answer: "Indicative."
      },
      {
        prompt: "How does John 8:58 use ego sum?",
        answer: "After antequam Abraham fieret, without a complement, echoing the Exodus name."
      }
    ]
  },
  {
    slug: "res-rev-alpha",
    title: "Alpha and Omega",
    aim: "Answer how Revelation 1:8 and 22:13 differ in their self-description.",
    practices: [
      "Answer how Revelation 1:8 and 22:13 differ in their self-description.",
      "Which verse has the threefold qui est, qui erat, qui venturus est?"
    ],
    passage: {
      reference: "Revelation 1:8; Revelation 22:13",
      href: "/word/read?book=Revelation&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Two self-descriptions compared",
        body: "Both verses open with Ego sum alpha et omega, principium et finis. Revelation 1:8 then adds a threefold clause built on the relative qui: qui est, et qui erat, et qui venturus est, closing with omnipotens. The tenses move from present to imperfect to future participle. Revelation 22:13 instead inserts primus et novissimus between omega and principium, and has no qui clause and no omnipotens. The noun principium and the noun finis are both in apposition to alpha et omega. Note that the Latin keeps the Greek letters alpha and omega untranslated in both verses."
      }
    ],
    steps: [
      {
        title: "Compare the two lines",
        body: "Set the shared words side by side and mark what each verse adds.",
        lines: [
          {
            form: "Ego sum alpha et omega, principium et finis",
            sound: "EH-goh soom AL-fah et OH-meh-gah preen-CHEE-pee-oom et FEE-nees",
            gloss: "I am Alpha and Omega, the beginning and the end",
            note: "Shared by both verses; principium and finis stand in apposition."
          },
          {
            form: "qui est, et qui erat, et qui venturus est, omnipotens",
            sound: "kwee est et kwee EH-rat et kwee ven-TOO-roos est om-NEE-poh-tens",
            gloss: "which is, and which was, and which is to come, almighty",
            note: "Only in 1:8; present, imperfect, then future participle."
          },
          {
            form: "primus et novissimus",
            sound: "PREE-moos et noh-VEES-see-moos",
            gloss: "the first and the last",
            note: "Only in 22:13, inserted before principium et finis."
          }
        ]
      },
      {
        title: "Check the endings",
        body: "Confirm the case of the appositional nouns.",
        lines: [
          {
            form: "principium et finis",
            sound: "preen-CHEE-pee-oom et FEE-nees",
            gloss: "the beginning and the end",
            note: "Neuter and feminine nouns, both nominative, in apposition to the subject."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verse has the threefold qui est, qui erat, qui venturus est?",
        answer: "Revelation 1:8, which also ends with omnipotens. Revelation 22:13 has no such clause."
      },
      {
        prompt: "What does Revelation 22:13 add that 1:8 lacks?",
        answer: "Primus et novissimus, placed between omega and principium et finis."
      }
    ]
  },
  {
    slug: "res-1jn-caritas",
    title: "God is love",
    aim: "Answer whether 1 John 4:8 and 4:16 use the same word order.",
    practices: [
      "Answer whether 1 John 4:8 and 4:16 use the same word order.",
      "Do 4:8 and 4:16 use the same word order for the clause?"
    ],
    passage: {
      reference: "1 John 4:8, 16",
      href: "/word/read?book=1 John&chapter=4&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Deus caritas est",
        body: "Both verses contain the identical clause Deus caritas est, with the same order: subject, predicate noun, copula. Caritas is a third-declension feminine noun in the nominative, the predicate nominative with Deus. It shares Deus's case but not its gender. Neither line uses a copula other than est. The difference lies in what precedes: 4:8 introduces the clause with quoniam, giving a reason for non novit Deum, while 4:16 states it flatly and then continues et qui manet in caritate, in Deo manet, et Deus in eo. The word order of the clause itself is unchanged between the two verses."
      }
    ],
    steps: [
      {
        title: "Locate the clause in each verse",
        body: "Find the shared words and the words that frame them.",
        lines: [
          {
            form: "quoniam Deus caritas est",
            sound: "KWOH-nee-ahm DEH-oos KAH-ree-tahs est",
            gloss: "because God is love",
            note: "4:8 only; quoniam gives the reason."
          },
          {
            form: "Deus caritas est",
            sound: "DEH-oos KAH-ree-tahs est",
            gloss: "God is love",
            note: "The bare clause, identical in both verses."
          },
          {
            form: "qui manet in caritate",
            sound: "kwee MAH-net een kah-ree-TAH-teh",
            gloss: "he who remains in love",
            note: "4:16 continues after the clause."
          }
        ]
      },
      {
        title: "Identify the case of caritas",
        body: "Caritas is predicate nominative, not accusative.",
        lines: [
          {
            form: "caritas",
            sound: "KAH-ree-tahs",
            gloss: "love",
            note: "Third-declension feminine nominative singular."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Do 4:8 and 4:16 use the same word order for the clause?",
        answer: "Yes: Deus caritas est in both, subject, predicate noun, then est."
      },
      {
        prompt: "Which verse has quoniam, and what does it do?",
        answer: "4:8: quoniam introduces the clause as a reason, since the one who does not love has not known God."
      }
    ]
  },
  {
    slug: "res-1pe-foenum",
    title: "The grass and the word",
    aim: "Answer how 1 Peter 1:24–25 reuses Isaiah 40:8.",
    practices: [
      "Answer how 1 Peter 1:24–25 reuses Isaiah 40:8.",
      "How does Peter word the withering of the grass beside Isaiah?"
    ],
    passage: {
      reference: "1 Peter 1:24–25; Isaiah 40:8",
      href: "/word/read?book=1 Peter&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "research",
    notes: [
      {
        title: "Peter quoting Isaiah",
        body: "Peter opens with quia omnis caro ut fœnum, adding the comparative ut where Isaiah has no such phrase, and pairs it with omnis gloria ejus tamquam flos fœni. For the withering Peter uses exaruit fœnum, et flos ejus decidit, while Isaiah has exsiccatum est fœnum, et cecidit flos: a finite verb in Peter against a passive participle with est in Isaiah. The second line is nearly identical, but Isaiah reads verbum autem Domini nostri, adding nostri, where Peter has Verbum autem Domini manet in æternum. Peter then adds hoc est autem verbum, quod evangelizatum est in vos."
      }
    ],
    steps: [
      {
        title: "Compare the grass line",
        body: "Note the differences in the first half of the quotation.",
        lines: [
          {
            form: "omnis caro ut fœnum",
            sound: "OM-nees KAH-roh oot FOH-noom",
            gloss: "all flesh is as grass",
            note: "Peter adds ut; Isaiah has no equivalent phrase."
          },
          {
            form: "exaruit fœnum, et flos ejus decidit",
            sound: "ek-SAH-roo-eet FOH-noom et flohs EH-yoos deh-CHEE-deet",
            gloss: "the grass is withered, and its flower is fallen",
            note: "Finite verb exaruit; Isaiah uses exsiccatum est."
          },
          {
            form: "exsiccatum est fœnum, et cecidit flos",
            sound: "ek-see-KAH-toom est FOH-noom et CHEH-chee-deet flohs",
            gloss: "the grass is withered, and the flower is fallen",
            note: "Isaiah 40:8, passive participle with est."
          }
        ]
      },
      {
        title: "Compare the word line",
        body: "Note what each text adds to verbum Domini.",
        lines: [
          {
            form: "Verbum autem Domini manet in æternum",
            sound: "VER-boom OW-tem DOH-mee-nee MAH-net een eh-TER-noom",
            gloss: "but the word of the Lord endures forever",
            note: "1 Peter 1:25."
          },
          {
            form: "verbum autem Domini nostri manet in æternum",
            sound: "VER-boom OW-tem DOH-mee-nee NOS-tree MAH-net een eh-TER-noom",
            gloss: "but the word of our Lord endures forever",
            note: "Isaiah adds nostri."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "How does Peter word the withering of the grass beside Isaiah?",
        answer: "Peter has exaruit fœnum, et flos ejus decidit, a finite verb; Isaiah has exsiccatum est fœnum, et cecidit flos."
      },
      {
        prompt: "What does Isaiah add to the word of the Lord that Peter lacks?",
        answer: "Nostri: verbum autem Domini nostri manet in æternum. Peter has Verbum autem Domini manet in æternum."
      }
    ]
  }
]
