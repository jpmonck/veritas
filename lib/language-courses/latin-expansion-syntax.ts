import type { CourseLesson } from './types'

export const latinExpansionSyntaxLessons: CourseLesson[] = [
  {
    slug: "syn-mat-beati-spiritu",
    title: "Blessed in spirit",
    aim: "Hear spiritu as an ablative of respect and ipsorum as a genitive of possession.",
    practices: [
      "Hear spiritu as an ablative of respect and ipsorum as a genitive of possession.",
      "What case is spiritu, and what does it express?"
    ],
    passage: {
      reference: "Matthew 5:3–10",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Respect and possession",
        body: "In Beati pauperes spiritu the noun spiritu is ablative of respect: blessed with respect to spirit, not blessed by the spirit. The same case marks the sphere in which the adjective holds. In quoniam ipsorum est regnum cælorum the pronoun ipsorum is genitive of possession, the predicate genitive with est: the kingdom belongs to them. Note that ipsorum is masculine, matching the blessed ones addressed, while the beatitudes of verses 4 and 5 use the nominative ipsi with a future verb. Quoniam supplies the reason for each beatitude, and the future passive vocabuntur in verse 9 names those who will be called sons of God."
      }
    ],
    steps: [
      {
        title: "Identify the ablative",
        body: "Read the first beatitude and find the noun that limits pauperes.",
        lines: [
          {
            form: "Beati pauperes spiritu",
            sound: "beh-AH-tsee POW-peh-rehs SPEE-ree-too",
            gloss: "Blessed are the poor in spirit",
            note: "spiritu is ablative of respect; pauperes is nominative plural."
          },
          {
            form: "quoniam ipsorum est regnum cælorum",
            sound: "KWOH-nee-ahm eep-SOH-room est REH-nyoom CHEH-loh-room",
            gloss: "for theirs is the kingdom of heaven",
            note: "ipsorum is genitive of possession with est."
          }
        ]
      },
      {
        title: "Compare the future beatitudes",
        body: "See how verses 4 and 5 replace the genitive with a nominative pronoun and a future verb.",
        lines: [
          {
            form: "quoniam ipsi possidebunt terram",
            sound: "KWOH-nee-ahm EEP-see pos-see-DEH-boont TEHR-ram",
            gloss: "for they shall possess the earth",
            note: "ipsi is nominative; possidebunt is future active."
          },
          {
            form: "quoniam ipsi consolabuntur",
            sound: "KWOH-nee-ahm EEP-see kon-soh-lah-BOON-toor",
            gloss: "for they shall be comforted",
            note: "consolabuntur is future passive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is spiritu, and what does it express?",
        answer: "Ablative of respect: blessed with respect to spirit."
      },
      {
        prompt: "Why is ipsorum genitive in verse 3?",
        answer: "It is a predicate genitive of possession with est: the kingdom is theirs."
      },
      {
        prompt: "What does quoniam introduce in each beatitude?",
        answer: "The reason or ground for the blessing."
      }
    ]
  },
  {
    slug: "syn-mat-sal-terrae",
    title: "The salt of the earth",
    aim: "Hear sal terræ, a future passive salietur, and a purpose ut.",
    practices: [
      "Hear sal terræ, a future passive salietur, and a purpose ut.",
      "What case is terræ and why?"
    ],
    passage: {
      reference: "Matthew 5:13–14",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Genitive, future passive, purpose",
        body: "In sal terræ the genitive terræ limits sal: the salt of the earth, a genitive of relation. The question in quo salietur uses the future passive of salio, shall it be salted, with in quo asking the means. The clause nisi ut mittatur foras, et conculcetur ab hominibus states the only remaining result, 'except to be cast out and trodden under foot'; mittatur and conculcetur are passive subjunctives, and ab hominibus is ablative of agent. In verse 14 posita agrees with civitas, a perfect participle modifying the subject of the passive infinitive abscondi."
      }
    ],
    steps: [
      {
        title: "The salt and its genitive",
        body: "Find the noun in the genitive that depends on sal.",
        lines: [
          {
            form: "Vos estis sal terræ",
            sound: "vohs EH-stees sahl TEHR-reh",
            gloss: "You are the salt of the earth",
            note: "terræ is genitive of relation after sal."
          },
          {
            form: "in quo salietur",
            sound: "een kwoh sah-lee-EH-toor",
            gloss: "wherewith shall it be salted",
            note: "salietur is future passive; in quo asks the means."
          }
        ]
      },
      {
        title: "The nisi ut clause",
        body: "Read the nisi ut clause and mark its two subjunctives.",
        lines: [
          {
            form: "nisi ut mittatur foras",
            sound: "NEE-see oot meet-TAH-toor FOH-rahs",
            gloss: "but to be cast out",
            note: "mittatur is passive subjunctive in the nisi ut clause."
          },
          {
            form: "et conculcetur ab hominibus",
            sound: "et kon-kool-CHEH-toor ahb HOH-mee-nee-boos",
            gloss: "and be trodden under foot by men",
            note: "conculcetur is passive subjunctive; ab hominibus is agent."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is terræ and why?",
        answer: "Genitive of relation, depending on sal: the salt of the earth."
      },
      {
        prompt: "What tense and voice is salietur?",
        answer: "Future passive: shall it be salted."
      },
      {
        prompt: "What does ut mittatur express?",
        answer: "Result or exception, with a passive subjunctive: it is good for nothing except to be cast out."
      }
    ]
  },
  {
    slug: "syn-mat-sic-luceat",
    title: "So let your light shine",
    aim: "Hear a jussive subjunctive followed by a purpose ut and the preposition coram.",
    practices: [
      "Hear a jussive subjunctive followed by a purpose ut and the preposition coram.",
      "What mood is luceat and what does it express?"
    ],
    passage: {
      reference: "Matthew 5:16",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Jussive, purpose, coram",
        body: "Sic luceat lux vestra is a jussive subjunctive: so let your light shine. The following ut videant and ut glorificent are purpose clauses, both present subjunctive, naming the result the shining is meant to produce. Coram is a preposition with the ablative, here hominibus, meaning in the sight of men. Vestra agrees with lux in gender, number, and case, and vestrum in opera vestra bona likewise modifies the works. The relative clause qui in cælis est closes the verse, describing the Father; in cælis is ablative of place with in."
      }
    ],
    steps: [
      {
        title: "The jussive and its purpose",
        body: "Read the main clause and the two ut clauses that follow it.",
        lines: [
          {
            form: "Sic luceat lux vestra",
            sound: "seek loo-CHEH-aht looks VEH-strah",
            gloss: "So let your light shine",
            note: "luceat is jussive subjunctive; vestra agrees with lux."
          },
          {
            form: "ut videant opera vestra bona",
            sound: "oot VEE-deh-ahnt OH-peh-rah VEH-strah BOH-nah",
            gloss: "that they may see your good works",
            note: "videant is present subjunctive in a purpose clause."
          },
          {
            form: "et glorificent Patrem vestrum",
            sound: "et gloh-ree-FEE-chehnt PAH-trem VEH-stroom",
            gloss: "and glorify your Father",
            note: "glorificent is present subjunctive, parallel with videant."
          }
        ]
      },
      {
        title: "The preposition coram",
        body: "Notice the case that follows coram.",
        lines: [
          {
            form: "coram hominibus",
            sound: "KOH-rahm hoh-MEE-nee-boos",
            gloss: "before men",
            note: "coram takes the ablative."
          },
          {
            form: "qui in cælis est",
            sound: "kwee een CHEH-lees est",
            gloss: "who is in heaven",
            note: "in cælis is ablative of place."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is luceat and what does it express?",
        answer: "Jussive subjunctive: let your light shine."
      },
      {
        prompt: "What case does coram govern?",
        answer: "The ablative, as in coram hominibus."
      },
      {
        prompt: "What do the two ut clauses express?",
        answer: "Purpose: that they may see and glorify."
      }
    ]
  },
  {
    slug: "syn-mat-nolite-putare",
    title: "Do not think that I came",
    aim: "Hear nolite with the infinitive, quoniam, and an infinitive of purpose after veni.",
    practices: [
      "Hear nolite with the infinitive, quoniam, and an infinitive of purpose after veni.",
      "What mood and verb is nolite, and what does it govern?"
    ],
    passage: {
      reference: "Matthew 5:17",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Prohibition and purpose",
        body: "Nolite is the imperative of nolo, 'be unwilling', and it governs the infinitive putare: 'do not think'. The same verb nolo supplies the prohibitions of classical prose, and the Vulgate keeps the construction here. Quoniam introduces the content of the thinking, 'that'. After veni the infinitives solvere and adimplere express purpose: 'I came to loose' and 'to fulfil'. Solvere takes legem aut prophetas as its object, and the second clause repeats non veni solvere before the sed adimplere that answers it. Note that adimplere is the reading of the Vulgate, not implere."
      }
    ],
    steps: [
      {
        title: "The prohibition",
        body: "Find the imperative and the infinitive it governs.",
        lines: [
          {
            form: "Nolite putare",
            sound: "NOH-lee-teh poo-TAH-reh",
            gloss: "Do not think",
            note: "Imperative of nolo with a complementary infinitive."
          }
        ]
      },
      {
        title: "The purpose infinitives",
        body: "Observe what veni governs.",
        lines: [
          {
            form: "veni solvere",
            sound: "VEH-nee SOL-veh-reh",
            gloss: "I came to loose",
            note: "Infinitive of purpose after a verb of motion."
          },
          {
            form: "sed adimplere",
            sound: "sed ah-deem-PLEH-reh",
            gloss: "but to fulfil",
            note: "The contrasted purpose, with sed answering the negation."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood and verb is nolite, and what does it govern?",
        answer: "Nolite is the imperative of nolo, 'be unwilling'; it governs the infinitive putare, giving the prohibition 'do not think'."
      },
      {
        prompt: "What does quoniam introduce here?",
        answer: "It introduces the content of the thinking: 'that I came to loose the law or the prophets'."
      },
      {
        prompt: "What force do solvere and adimplere have after veni?",
        answer: "They express purpose: 'I came to loose' and 'but to fulfil'."
      }
    ]
  },
  {
    slug: "syn-mat-pater-noster",
    title: "The petitions of the Our Father",
    aim: "Hear three jussive subjunctives in the opening petitions.",
    practices: [
      "Hear three jussive subjunctives in the opening petitions.",
      "Why are sanctificetur, adveniat, and fiat subjunctive?"
    ],
    passage: {
      reference: "Matthew 6:9–10",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Jussive subjunctives",
        body: "The petitions use the jussive subjunctive, the mood of a command or wish in the third person: sanctificetur, adveniat, fiat. English renders each with 'may' or 'let'. Sanctificetur is passive, 'may it be hallowed'; adveniat is active, and fiat is the subjunctive of fio, active in sense. The relative clause qui es in cælis names the one addressed, and its verb is indicative because it states a fact about God. The two ablatives in cælo and in terra are ablatives of place with the preposition in, and sicut joins the second petition to the first as a comparison."
      }
    ],
    steps: [
      {
        title: "Three petitions",
        body: "Identify the jussive verbs and their subjects.",
        lines: [
          {
            form: "sanctificetur nomen tuum",
            sound: "sahnk-tee-fee-CHEH-toor NOH-men TOO-oom",
            gloss: "may your name be hallowed",
            note: "Passive jussive subjunctive with its subject."
          },
          {
            form: "Adveniat regnum tuum",
            sound: "ahd-VEH-nee-aht REH-nyoom TOO-oom",
            gloss: "may your kingdom come",
            note: "Active jussive subjunctive."
          },
          {
            form: "fiat voluntas tua",
            sound: "FEE-aht vo-LOON-tahs TOO-ah",
            gloss: "may your will be done",
            note: "Active jussive subjunctive of fio."
          }
        ]
      },
      {
        title: "The addressee and the places",
        body: "Note the relative clause and the two locative ablatives.",
        lines: [
          {
            form: "qui es in cælis",
            sound: "kwee es een CHEH-lees",
            gloss: "who are in the heavens",
            note: "Relative clause with indicative verb."
          },
          {
            form: "sicut in cælo et in terra",
            sound: "SEE-koot een CHEH-loh et een TEH-rah",
            gloss: "as in heaven and in earth",
            note: "Ablatives of place with the preposition in."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why are sanctificetur, adveniat, and fiat subjunctive?",
        answer: "They are jussive subjunctives, expressing a petition or wish in the third person: 'may it be hallowed', 'may it come', 'may it be done'."
      },
      {
        prompt: "Why is es indicative in qui es in cælis?",
        answer: "The relative clause states a fact about the one addressed, so it takes the indicative, not the jussive subjunctive."
      },
      {
        prompt: "What case are cælo and terra, and why?",
        answer: "Ablative, used with in for place where: 'in heaven and in earth'."
      }
    ]
  },
  {
    slug: "syn-mat-panem-hodie",
    title: "Bread today and debts",
    aim: "Hear da with its accusative, and the dative debitoribus beside the accusative debita.",
    practices: [
      "Hear da with its accusative, and the dative debitoribus beside the accusative debita.",
      "What case is panem, and what governs it?"
    ],
    passage: {
      reference: "Matthew 6:11–12",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Imperatives with two objects",
        body: "Da is the imperative of do, 'give', and it takes panem nostrum supersubstantialem as its accusative object, with nobis as the dative of the person receiving. Dimitte likewise is an imperative, and it governs two objects: debita nostra, the thing forgiven, in the accusative, and nobis, the person forgiven, in the dative. The same pattern appears in the comparison, where dimittimus takes debitoribus nostris in the dative: we forgive our debtors. Debita and debitoribus share a root, so the Latin sets the debt and the debtor side by side."
      }
    ],
    steps: [
      {
        title: "Give us bread",
        body: "Find the imperative, its object, and the recipient.",
        lines: [
          {
            form: "Panem nostrum supersubstantialem",
            sound: "PAH-nem NOHS-troom soo-pehr-soob-stahn-tsee-AH-lem",
            gloss: "our supersubstantial bread",
            note: "Accusative object of da."
          },
          {
            form: "da nobis hodie",
            sound: "dah NOH-bees OH-dee-eh",
            gloss: "give us today",
            note: "Imperative with dative of the recipient and an adverb of time."
          }
        ]
      },
      {
        title: "Forgive us our debts",
        body: "Observe the two objects of dimitte and the dative of the comparison.",
        lines: [
          {
            form: "dimitte nobis debita nostra",
            sound: "dee-MEET-teh NOH-bees DEH-bee-tah NOHS-trah",
            gloss: "forgive us our debts",
            note: "Dative of person and accusative of thing."
          },
          {
            form: "dimittimus debitoribus nostris",
            sound: "dee-MEET-tee-moos deh-bee-TOH-ree-boos NOHS-trees",
            gloss: "we forgive our debtors",
            note: "Dative plural of the person forgiven."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is panem, and what governs it?",
        answer: "Accusative, the object of the imperative da; nobis is the dative of the recipient."
      },
      {
        prompt: "Name the two objects of dimitte in verse 12.",
        answer: "debita nostra, the thing forgiven, in the accusative; nobis, the person forgiven, in the dative."
      },
      {
        prompt: "What case is debitoribus, and what does it depend on?",
        answer: "Dative plural, depending on dimittimus: 'we forgive our debtors'."
      }
    ]
  },
  {
    slug: "syn-mat-ne-nos-inducas",
    title: "Lead us not into temptation",
    aim: "Hear ne with a subjunctive request, then sed with the imperative libera.",
    practices: [
      "Hear ne with a subjunctive request, then sed with the imperative libera.",
      "What mood is inducas, and what does ne contribute?"
    ],
    passage: {
      reference: "Matthew 6:13",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "A petition in two movements",
        body: "The verse opens with Et ne nos inducas in tentationem. The particle ne with the present subjunctive inducas expresses a negative request, a prohibition softened into petition, which suits the Lord's Prayer. The second half turns with sed and gives a positive command: libera nos a malo. Here libera is a present imperative, and a malo is an ablative of separation governed by a, so the phrase means from the evil one or from evil. Note that the Latin keeps the petition tight: one negative subjunctive, one imperative, one prepositional phrase. The closing Amen is a Hebrew assent left untranslated."
      }
    ],
    steps: [
      {
        title: "The negative request",
        body: "Identify the mood and the particle that makes the request negative.",
        lines: [
          {
            form: "ne nos inducas",
            sound: "neh nohs een-DOO-kahs",
            gloss: "lead us not",
            note: "ne with the present subjunctive inducas forms a negative petition."
          },
          {
            form: "in tentationem",
            sound: "een ten-tah-tsee-OH-nem",
            gloss: "into temptation",
            note: "in with the accusative marks motion toward."
          }
        ]
      },
      {
        title: "The positive command",
        body: "See how sed contrasts the two halves and what mood libera carries.",
        lines: [
          {
            form: "sed libera nos",
            sound: "sed LEE-beh-rah nohs",
            gloss: "but deliver us",
            note: "libera is a present imperative; sed marks the contrast."
          },
          {
            form: "a malo",
            sound: "ah MAH-loh",
            gloss: "from evil",
            note: "a with the ablative of separation."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is inducas, and what does ne contribute?",
        answer: "Inducas is present subjunctive; ne makes the request negative, so the clause means lead us not."
      },
      {
        prompt: "Why is malo ablative?",
        answer: "It follows the preposition a, which takes the ablative of separation: from evil."
      },
      {
        prompt: "What form is libera?",
        answer: "A present imperative singular, giving the positive command deliver."
      }
    ]
  },
  {
    slug: "syn-mat-tu-es-christus",
    title: "You are the Christ",
    aim: "Hear two predicate nominatives and the genitive Dei vivi.",
    practices: [
      "Hear two predicate nominatives and the genitive Dei vivi.",
      "What case is Christus, and why?"
    ],
    passage: {
      reference: "Matthew 16:16",
      href: "/word/read?book=Matthew&chapter=16&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Confession with apposition",
        body: "Peter's answer begins Respondens Simon Petrus dixit, where respondens is a present participle agreeing with the subject and dixit introduces the speech. The confession itself is Tu es Christus, Filius Dei vivi. With the copula es, Christus stands as predicate nominative, matching the subject tu. Filius then follows in apposition to Christus, naming him more fully, and it too is nominative. The phrase Dei vivi is a genitive: Dei is the genitive of Deus, and vivi is a genitive adjective agreeing with it, describing the living God. So the whole confession rests on two nominatives after the verb and one genitive phrase depending on Filius."
      }
    ],
    steps: [
      {
        title: "The predicate nominative",
        body: "Find the subject, the copula, and the noun that completes it.",
        lines: [
          {
            form: "Tu es Christus",
            sound: "too es KREES-toos",
            gloss: "you are the Christ",
            note: "Christus is predicate nominative agreeing with tu."
          }
        ]
      },
      {
        title: "Apposition and genitive",
        body: "See how Filius restates Christus and what Dei vivi depends on.",
        lines: [
          {
            form: "Filius Dei vivi",
            sound: "FEE-lee-oos DEH-ee VEE-vee",
            gloss: "the Son of the living God",
            note: "Filius is nominative in apposition; Dei vivi is a genitive phrase."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is Christus, and why?",
        answer: "Nominative, because it is the predicate nominative after es, agreeing with the subject tu."
      },
      {
        prompt: "What is the function of Filius?",
        answer: "It is a nominative noun in apposition to Christus, restating who he is."
      },
      {
        prompt: "What case is Dei vivi?",
        answer: "Genitive, depending on Filius: of the living God."
      }
    ]
  },
  {
    slug: "syn-mat-quodcumque-ligaveris",
    title: "Whatever you bind",
    aim: "Hear a future perfect verb and a periphrastic future perfect passive.",
    practices: [
      "Hear a future perfect verb and a periphrastic future perfect passive.",
      "What tense are ligaveris and solveris?"
    ],
    passage: {
      reference: "Matthew 16:19",
      href: "/word/read?book=Matthew&chapter=16&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Binding and loosing",
        body: "The verse first gives tibi dabo claves regni cælorum: dabo is future, and regni cælorum is a genitive phrase depending on claves. Then come two parallel clauses. Quodcumque is a neuter indefinite relative, whatever. Ligaveris and solveris are future perfect active, literally whatever you shall have bound, though English often renders them as present. Each clause then has erit with a perfect passive participle, erit ligatum and erit solutum. That combination of future of sum with a participle is a periphrastic future perfect passive: it shall have been bound. The same structure repeats in cælis, so the two halves balance exactly."
      }
    ],
    steps: [
      {
        title: "The keys",
        body: "Note the future verb and the genitive that limits claves.",
        lines: [
          {
            form: "tibi dabo claves",
            sound: "TEE-bee DAH-boh KLAH-ves",
            gloss: "to you I will give the keys",
            note: "dabo is future; tibi is dative of the recipient."
          },
          {
            form: "regni cælorum",
            sound: "REH-nyee CHEH-loh-room",
            gloss: "of the kingdom of heaven",
            note: "Genitive phrase depending on claves."
          }
        ]
      },
      {
        title: "The two parallel clauses",
        body: "Compare the active future perfect with the periphrastic passive.",
        lines: [
          {
            form: "quodcumque ligaveris",
            sound: "kwod-KOOM-kweh lee-gah-VEH-rees",
            gloss: "whatever you shall bind",
            note: "Future perfect active; quodcumque is neuter."
          },
          {
            form: "erit ligatum",
            sound: "EH-reet lee-GAH-toom",
            gloss: "it shall have been bound",
            note: "Future of sum with perfect passive participle: periphrastic future perfect passive."
          },
          {
            form: "quodcumque solveris",
            sound: "kwod-KOOM-kweh sol-VEH-rees",
            gloss: "whatever you shall loose",
            note: "Future perfect active, parallel to ligaveris."
          },
          {
            form: "erit solutum",
            sound: "EH-reet soh-LOO-toom",
            gloss: "it shall have been loosed",
            note: "Same periphrastic construction as erit ligatum."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense are ligaveris and solveris?",
        answer: "Future perfect active, second person singular: you shall have bound, you shall have loosed."
      },
      {
        prompt: "Explain erit ligatum.",
        answer: "It is a periphrastic future perfect passive, made of the future of sum with the perfect passive participle: it shall have been bound."
      },
      {
        prompt: "What case is cælorum and on what does it depend?",
        answer: "Genitive plural, depending on regni in the phrase claves regni cælorum."
      }
    ]
  },
  {
    slug: "syn-mat-cenantibus",
    title: "While they were eating",
    aim: "Hear an ablative absolute and a future passive in the words over the cup.",
    practices: [
      "Hear an ablative absolute and a future passive in the words over the cup.",
      "What two words make up the ablative absolute, and in what case are they?"
    ],
    passage: {
      reference: "Matthew 26:26–28",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Absolute and future",
        body: "Cœnantibus autem eis is an ablative absolute: a participle and pronoun in the ablative, grammatically detached from the main clause, setting the time — while they were eating. The main verbs accepit, benedixit, fregit, dedit are narrative perfects, the backbone of the account. In the words over the cup, effundetur is future passive, 'shall be shed', and in remissionem peccatorum uses in with the accusative to express purpose or result. Note that the ablative absolute does not state who eats in the main clause; the participle agrees only with eis."
      }
    ],
    steps: [
      {
        title: "The absolute clause",
        body: "Read the opening words and identify the case and function of each element.",
        lines: [
          {
            form: "Cœnantibus autem eis",
            sound: "cheh-nahn-TEE-boos OW-tem EH-ees",
            gloss: "But while they were eating",
            note: "Ablative absolute: present participle with pronoun, both ablative."
          },
          {
            form: "accepit Jesus panem",
            sound: "ak-CHEH-peet YEH-soos PAH-nem",
            gloss: "Jesus took bread",
            note: "Narrative perfect; panem is accusative object."
          }
        ]
      },
      {
        title: "The words over the cup",
        body: "Notice the future passive and the prepositional phrase.",
        lines: [
          {
            form: "effundetur",
            sound: "ef-foon-DEH-toor",
            gloss: "shall be shed",
            note: "Future passive, third person singular."
          },
          {
            form: "in remissionem peccatorum",
            sound: "in reh-mees-see-OH-nem peh-kah-TOH-room",
            gloss: "for the remission of sins",
            note: "in with the accusative; peccatorum is genitive plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What two words make up the ablative absolute, and in what case are they?",
        answer: "Cœnantibus and eis, both ablative; the participle agrees with the pronoun."
      },
      {
        prompt: "What tense and voice is effundetur?",
        answer: "Future passive, third person singular: 'shall be shed'."
      },
      {
        prompt: "What case does in remissionem show, and what does the phrase express?",
        answer: "Accusative after in, expressing purpose or result: 'for the remission of sins'."
      }
    ]
  },
  {
    slug: "syn-mat-calix-iste",
    title: "If it is possible",
    aim: "Hear a potential subjunctive transeat inside a conditional sentence.",
    practices: [
      "Hear a potential subjunctive transeat inside a conditional sentence.",
      "What is the protasis of the condition, and what mood is transeat?"
    ],
    passage: {
      reference: "Matthew 26:39",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Protasis and wish",
        body: "The sentence opens with si possibile est, the protasis or condition, 'if it is possible'. The apodosis is transeat, a present subjunctive expressing a wish or a potential: 'let this cup pass'. The second half, non sicut ego volo, sed sicut tu, contrasts two clauses and leaves vis understood after tu — 'not as I will, but as you will'. The verb procidit is a perfect of narrative action, and orans and dicens are present participles describing the posture and speech of prayer."
      }
    ],
    steps: [
      {
        title: "The condition",
        body: "Find the protasis and the subjunctive it governs.",
        lines: [
          {
            form: "si possibile est",
            sound: "see pos-SEE-bee-leh est",
            gloss: "if it is possible",
            note: "Protasis with indicative est."
          },
          {
            form: "transeat a me calix iste",
            sound: "TRAN-seh-at ah meh KAH-leeks EES-teh",
            gloss: "let this cup pass from me",
            note: "Present subjunctive of wish; calix iste is the subject."
          }
        ]
      },
      {
        title: "The contrast",
        body: "Observe the ellipsis in the second half.",
        lines: [
          {
            form: "non sicut ego volo",
            sound: "non SEE-koot EH-goh VOH-loh",
            gloss: "not as I will",
            note: "volo is expressed; the next line supplies vis."
          },
          {
            form: "sed sicut tu",
            sound: "sed SEE-koot too",
            gloss: "but as you will",
            note: "Ellipsis of vis; tu stands for 'you will'."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What is the protasis of the condition, and what mood is transeat?",
        answer: "si possibile est is the protasis; transeat is present subjunctive, a wish or potential."
      },
      {
        prompt: "What is left understood after sicut tu?",
        answer: "The verb vis, 'you will'; volo is expressed in the first half."
      },
      {
        prompt: "What do the participles orans and dicens describe?",
        answer: "The posture and speech of Jesus at prayer, agreeing with the subject."
      }
    ]
  },
  {
    slug: "syn-mat-euntes-docete",
    title: "Going, teach",
    aim: "Hear a present participle joined to an imperative and in with the ablative of name.",
    practices: [
      "Hear a present participle joined to an imperative and in with the ablative of name.",
      "With what does the participle euntes agree, and what verb does it accompany?"
    ],
    passage: {
      reference: "Matthew 28:19–20",
      href: "/word/read?book=Matthew&chapter=28&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Participle and command",
        body: "Euntes is a present participle agreeing with the understood subject of the imperative docete: 'going, teach'. The command is framed by docete and, in the next verse, docentes, the same participle used again for the ongoing work of teaching. In nomine is ablative singular after in, the name in which baptism is given. Quæcumque is neuter plural, the object of mandavi, and the whole clause omnia quæcumque mandavi vobis is the content of servare. The closing promise ego vobiscum sum uses the emphatic pronoun with a prepositional phrase."
      }
    ],
    steps: [
      {
        title: "The participle with the imperative",
        body: "See how the participle attaches to the command.",
        lines: [
          {
            form: "euntes ergo docete",
            sound: "eh-OON-tes ER-goh doh-CHEH-teh",
            gloss: "going therefore, teach",
            note: "Present participle agreeing with the subject of the imperative."
          },
          {
            form: "omnes gentes",
            sound: "OM-nes JEN-tes",
            gloss: "all nations",
            note: "Accusative plural object of docete."
          }
        ]
      },
      {
        title: "The name and the promise",
        body: "Note the ablative after in and the neuter plural.",
        lines: [
          {
            form: "in nomine Patris, et Filii, et Spiritus Sancti",
            sound: "een NOH-mee-neh PAH-trees et FEE-lee-ee et SPEE-ree-toos SAHNK-tee",
            gloss: "in the name of the Father, and of the Son, and of the Holy Ghost",
            note: "Ablative singular after in; genitives depend on nomine."
          },
          {
            form: "omnia quæcumque mandavi vobis",
            sound: "OM-nee-ah kweh-KOOM-kweh man-DAH-vee VOH-bees",
            gloss: "all things whatsoever I have commanded you",
            note: "quæcumque is neuter plural; vobis is dative."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "With what does the participle euntes agree, and what verb does it accompany?",
        answer: "It agrees with the understood subject of the imperative docete: 'going, teach'."
      },
      {
        prompt: "What case is nomine, and what does the phrase in nomine express?",
        answer: "Ablative singular after in, expressing the name in which baptism is administered."
      },
      {
        prompt: "What gender and number is quæcumque, and what is its function?",
        answer: "Neuter plural, object of mandavi within the clause dependent on servare."
      }
    ]
  },
  {
    slug: "syn-rom-justificati-gratis",
    title: "Justified freely",
    aim: "Hear an ablative of means, a passive participle, and per with the accusative.",
    practices: [
      "Hear an ablative of means, a passive participle, and per with the accusative.",
      "What case does per govern in per redemptionem and per fidem?"
    ],
    passage: {
      reference: "Romans 3:23–24, 28",
      href: "/word/read?book=Romans&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Gratis, gratia, and per",
        body: "In verse 24 the participle justificati agrees with the unexpressed subject, the believers of verse 23, and is best taken as a perfect passive participle: having been justified. Gratis is an adverb, freely, and does not decline. Gratiam ipsius is the object of per, and the phrase expresses means: by his grace. The preposition per takes the accusative, so gratiam, redemptionem and fidem are all accusative. In verse 28 justificari is a passive infinitive, the object of Arbitramur, and hominem is its accusative subject."
      }
    ],
    steps: [
      {
        title: "Identify the passive forms",
        body: "Find the forms that carry passive meaning and name their tense.",
        lines: [
          {
            form: "Justificati",
            sound: "yoo-stee-fee-KAH-tee",
            gloss: "having been justified",
            note: "perfect passive participle, nominative plural, agreeing with the implied believers"
          },
          {
            form: "justificari",
            sound: "yoo-stee-fee-KAH-ree",
            gloss: "to be justified",
            note: "present passive infinitive, object of Arbitramur"
          }
        ]
      },
      {
        title: "Mark the prepositions",
        body: "Note which case each preposition governs in the supplied text.",
        lines: [
          {
            form: "per gratiam ipsius",
            sound: "per GRAH-tsee-ahm EEP-see-oos",
            gloss: "by his grace",
            note: "per with the accusative; the phrase expresses means"
          },
          {
            form: "per redemptionem",
            sound: "per reh-dehm-PTSEE-oh-nem",
            gloss: "through redemption",
            note: "per with the accusative"
          },
          {
            form: "per fidem",
            sound: "per FEE-dem",
            gloss: "through faith",
            note: "per with the accusative"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case does per govern in per redemptionem and per fidem?",
        answer: "The accusative: redemptionem and fidem are accusative forms."
      },
      {
        prompt: "What kind of form is justificati in verse 24?",
        answer: "A perfect passive participle, nominative plural, meaning having been justified."
      },
      {
        prompt: "What part of speech is gratis?",
        answer: "An adverb meaning freely; it does not decline."
      }
    ]
  },
  {
    slug: "syn-rom-pacem-habeamus",
    title: "Let us have peace",
    aim: "Hear a hortatory subjunctive and the ablatives that state its basis.",
    practices: [
      "Hear a hortatory subjunctive and the ablatives that state its basis.",
      "What use of the subjunctive is habeamus?"
    ],
    passage: {
      reference: "Romans 5:1–5",
      href: "/word/read?book=Romans&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Habeamus and its supports",
        body: "Habeamus is a first person plural present subjunctive used as a hortatory subjunctive: let us have. The participle justificati again agrees with the implied subject, and ex fide states the basis on which peace is had. The preposition per with the accusative Dominum marks the mediator through whom peace comes to God. In verse 5 diffusa est and datus est are perfect passive forms; caritas is the subject of diffusa est, and qui refers to Spiritum Sanctum, the subject of datus est."
      }
    ],
    steps: [
      {
        title: "The hortatory verb",
        body: "Examine the main verb and what depends on it.",
        lines: [
          {
            form: "pacem habeamus",
            sound: "PAH-chem hah-BEH-ah-moos",
            gloss: "let us have peace",
            note: "hortatory subjunctive with accusative object"
          },
          {
            form: "ad Deum",
            sound: "ahd DEH-oom",
            gloss: "toward God",
            note: "ad with the accusative"
          }
        ]
      },
      {
        title: "The basis and the giver",
        body: "Note the phrases that ground the exhortation.",
        lines: [
          {
            form: "ex fide",
            sound: "eks FEE-deh",
            gloss: "from faith",
            note: "ex with the ablative, stating the basis"
          },
          {
            form: "per Dominum nostrum Jesum Christum",
            sound: "per DOH-mee-noom NOHS-troom YEH-soom KREES-toom",
            gloss: "through our Lord Jesus Christ",
            note: "per with the accusative"
          },
          {
            form: "datus est",
            sound: "DAH-toos est",
            gloss: "was given",
            note: "perfect passive of do"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What use of the subjunctive is habeamus?",
        answer: "Hortatory: let us have."
      },
      {
        prompt: "What case follows ex in ex fide?",
        answer: "The ablative; fide is ablative."
      },
      {
        prompt: "What is the subject of datus est?",
        answer: "The relative qui, referring to Spiritum Sanctum."
      }
    ]
  },
  {
    slug: "syn-rom-consepulti",
    title: "Buried with him",
    aim: "Hear a purpose ut after a perfect passive and a hortatory subjunctive ambulemus.",
    practices: [
      "Hear a purpose ut after a perfect passive and a hortatory subjunctive ambulemus.",
      "What is the force of ut in verse 4?"
    ],
    passage: {
      reference: "Romans 6:3–4",
      href: "/word/read?book=Romans&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Passives and purpose",
        body: "Baptizati sumus and consepulti sumus are perfect passive forms with sumus as auxiliary: we were baptized, we were buried together. The main clause has in mortem, accusative, marking motion into death; in 6:3 in morte ipsius is ablative, and in novitate vitæ is ablative, marking the sphere. The conjunction ut introduces a purpose clause whose verb ambulemus is a present subjunctive, walking. The correlatives quomodo ... ita set up a comparison between Christ's rising and our walking. Surrexit is perfect active."
      }
    ],
    steps: [
      {
        title: "The compound passives",
        body: "Identify the tense and voice of the main clauses.",
        lines: [
          {
            form: "baptizati sumus",
            sound: "bahp-tee-DZAH-tee SOO-moos",
            gloss: "we were baptized",
            note: "perfect passive with sumus"
          },
          {
            form: "Consepulti enim sumus",
            sound: "kohn-seh-POOL-tee EH-neem SOO-moos",
            gloss: "for we were buried together",
            note: "perfect passive; enim is postpositive"
          }
        ]
      },
      {
        title: "Purpose and comparison",
        body: "See how the purpose clause and the comparison are built.",
        lines: [
          {
            form: "ut quomodo Christus surrexit",
            sound: "oot KWOH-moh-doh KREES-toos soor-REK-seet",
            gloss: "that, just as Christ rose",
            note: "ut with subjunctive; quomodo introduces the comparison"
          },
          {
            form: "ita et nos in novitate vitæ ambulemus",
            sound: "EE-tah et nohs een noh-VEE-tah-teh VEE-teh ahm-boo-LEH-moos",
            gloss: "so we too may walk in newness of life",
            note: "ita answers quomodo; ambulemus is purpose subjunctive"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What is the force of ut in verse 4?",
        answer: "It introduces a purpose clause, completed by the subjunctive ambulemus."
      },
      {
        prompt: "What case does in govern in the phrase in morte ipsius?",
        answer: "The ablative; morte is ablative."
      },
      {
        prompt: "Which words form the comparison?",
        answer: "Quomodo ... ita, just as ... so."
      }
    ]
  },
  {
    slug: "syn-rom-nihil-damnationis",
    title: "No condemnation",
    aim: "Hear nihil damnationis as a genitive of description and the relative clause that limits it.",
    practices: [
      "Hear nihil damnationis as a genitive of description and the relative clause that limits it.",
      "What case is damnationis and what does it depend on?"
    ],
    passage: {
      reference: "Romans 8:1",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "The genitive of description",
        body: "In Nihil ergo nunc damnationis est the genitive damnationis describes what the nihil amounts to: nothing of condemnation, no condemnation at all. The dative iis marks the persons concerned, those who are in Christo Jesu. The relative clause qui non secundum carnem ambulant limits that group; secundum with the accusative carnem means according to the flesh."
      }
    ],
    steps: [
      {
        title: "Identify the genitive",
        body: "Find the noun in the genitive that tells what the nihil is.",
        lines: [
          {
            form: "Nihil ergo nunc damnationis est",
            sound: "NEE-heel ER-goh noonk dahm-nah-tsee-OH-nees est",
            gloss: "there is therefore now no condemnation",
            note: "damnationis is genitive of description depending on nihil; ergo marks the inference and nunc the time."
          }
        ]
      },
      {
        title: "Find the dative",
        body: "Name the case of iis and the verb it serves.",
        lines: [
          {
            form: "est iis",
            sound: "est EE-ees",
            gloss: "is for those",
            note: "iis is dative plural with est, marking the persons concerned."
          }
        ]
      },
      {
        title: "Read the relative clause",
        body: "See how the clause restricts the group just named.",
        lines: [
          {
            form: "qui non secundum carnem ambulant",
            sound: "kwee nohn se-KOON-doom KAR-nem ahm-BOO-lahnt",
            gloss: "who walk not according to the flesh",
            note: "secundum takes the accusative carnem."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is damnationis and what does it depend on?",
        answer: "Genitive singular, depending on nihil: a genitive of description telling what the nothing amounts to."
      },
      {
        prompt: "What case does secundum govern, and which word shows it?",
        answer: "The accusative; carnem is the accusative object of secundum."
      },
      {
        prompt: "To whom does iis refer?",
        answer: "To those who are in Christo Jesu, further described by the relative clause qui non secundum carnem ambulant."
      }
    ]
  },
  {
    slug: "syn-rom-obsecro",
    title: "I appeal to you",
    aim: "Hear obsecro with a purpose ut and a negative imperative in the next verse.",
    practices: [
      "Hear obsecro with a purpose ut and a negative imperative in the next verse.",
      "What mood are exhibeatis and probetis, and why?"
    ],
    passage: {
      reference: "Romans 12:1–2",
      href: "/word/read?book=Romans&chapter=12&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Purpose clauses and prohibitions",
        body: "Obsecro vos is followed by ut exhibeatis, a clause of request whose verb is present subjunctive. The same subjunctive mood appears in ut probetis in verse 2. Between them stands nolite conformari, a prohibition formed with noli and the infinitive. Hostiam viventem is accusative, in apposition to corpora vestra. In novitate sensus vestri the ablative novitate is governed by in."
      }
    ],
    steps: [
      {
        title: "The request clause",
        body: "Mark the ut and the subjunctive verb it introduces.",
        lines: [
          {
            form: "ut exhibeatis",
            sound: "oot ek-see-BEH-ah-tees",
            gloss: "that you present",
            note: "exhibeatis is present subjunctive after ut."
          }
        ]
      },
      {
        title: "The prohibition",
        body: "Notice how a negative command is formed.",
        lines: [
          {
            form: "nolite conformari",
            sound: "NOH-lee-teh kohn-for-MAH-ree",
            gloss: "do not be conformed",
            note: "nolite with the infinitive forms the prohibition."
          }
        ]
      },
      {
        title: "The second purpose clause",
        body: "Find the subjunctive that follows the prohibition.",
        lines: [
          {
            form: "ut probetis",
            sound: "oot proh-BEH-tees",
            gloss: "that you may prove",
            note: "probetis is present subjunctive, parallel to exhibeatis."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood are exhibeatis and probetis, and why?",
        answer: "Present subjunctive. exhibeatis gives the content of the appeal; probetis gives the purpose of the renewal."
      },
      {
        prompt: "How is the negative command expressed?",
        answer: "By nolite with the infinitive conformari: do not be conformed."
      },
      {
        prompt: "What case is novitate, and what governs it?",
        answer: "Ablative singular, governed by the preposition in."
      }
    ]
  },
  {
    slug: "syn-php-exinanivit",
    title: "He emptied himself",
    aim: "Hear a deponent participle, a reflexive pronoun, and a participle in apposition.",
    practices: [
      "Hear a deponent participle, a reflexive pronoun, and a participle in apposition.",
      "Why is arbitratus est called deponent?"
    ],
    passage: {
      reference: "Philippians 2:6–8",
      href: "/word/read?book=Philippians&chapter=2&translation=VUL"
    },
    status: "ready",
    stageId: "syntax",
    notes: [
      {
        title: "Deponents, reflexives, and apposition",
        body: "Arbitratus est is a deponent verb: passive in form, active in meaning. The reflexive semetipsum is accusative, the object of exinanivit, and it returns in verse 8 with humiliavit. The participles accipiens and factus agree with the subject and carry the action forward; habitu inventus ut homo is a participial clause describing how he was found."
      }
    ],
    steps: [
      {
        title: "The deponent",
        body: "Note the passive form with active sense.",
        lines: [
          {
            form: "arbitratus est",
            sound: "ar-bee-TRAH-toos est",
            gloss: "he thought",
            note: "Deponent: passive in form, active in meaning."
          }
        ]
      },
      {
        title: "The reflexive object",
        body: "See what the verb exinanivit takes as its object.",
        lines: [
          {
            form: "semetipsum exinanivit",
            sound: "seh-meh-TEEP-soom ek-see-nah-NEE-veet",
            gloss: "he emptied himself",
            note: "semetipsum is the accusative reflexive pronoun."
          }
        ]
      },
      {
        title: "The participle in apposition",
        body: "Watch the participle agree with the subject.",
        lines: [
          {
            form: "formam servi accipiens",
            sound: "FOR-mahm SER-vee ahk-CHEE-pee-ens",
            gloss: "taking the form of a servant",
            note: "accipiens agrees with the subject of exinanivit."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why is arbitratus est called deponent?",
        answer: "Its form is passive but its meaning is active: he thought, he judged."
      },
      {
        prompt: "What is the function of semetipsum?",
        answer: "It is the accusative reflexive pronoun, the direct object of exinanivit."
      },
      {
        prompt: "With what does accipiens agree?",
        answer: "With the subject of exinanivit, the one who emptied himself."
      }
    ]
  }
]
