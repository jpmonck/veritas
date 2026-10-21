import type { CourseLesson } from './types'

export const latinExpansionExegesisLessons: CourseLesson[] = [
  {
    slug: "exe-mat-pauperes-spiritu",
    title: "Poor in spirit",
    aim: "Hear what the ablative spiritu adds to pauperes, and why ipsorum is plural.",
    practices: [
      "Hear what the ablative spiritu adds to pauperes, and why ipsorum is plural.",
      "What case is spiritu, and what does it add to pauperes?"
    ],
    passage: {
      reference: "Matthew 5:3",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "The case that English hides",
        body: "Beati pauperes spiritu opens the Sermon. Pauperes is nominative plural, the subject with beati; spiritu is ablative singular, naming the respect in which they are poor, so the phrase means poor in spirit, not poor spirits. Quoniam introduces the reason. Ipsorum is genitive plural, of them, referring to the blessed ones just named, and it stands first for emphasis. Regnum cælorum is a genitive of description: the heavenly kingdom. The possession is carried by ipsorum, not by cælorum. English smooths all this away, but the Latin marks each relation with a case ending."
      }
    ],
    steps: [
      {
        title: "Read the cases",
        body: "Identify what each ending is doing in the verse.",
        lines: [
          {
            form: "pauperes",
            sound: "POW-peh-rehs",
            gloss: "blessed are the poor",
            note: "nominative plural, subject with beati"
          },
          {
            form: "spiritu",
            sound: "SPEE-ree-too",
            gloss: "in spirit",
            note: "ablative singular, the respect in which they are poor"
          },
          {
            form: "ipsorum",
            sound: "eep-SOH-room",
            gloss: "of them",
            note: "genitive plural, referring to the poor in spirit"
          }
        ]
      },
      {
        title: "The kingdom clause",
        body: "See how possession is expressed without a verb of having.",
        lines: [
          {
            form: "regnum cælorum",
            sound: "REH-nyoom CHEH-loh-room",
            gloss: "the kingdom of heaven",
            note: "genitive of possession; cælorum keeps the æ"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is spiritu, and what does it add to pauperes?",
        answer: "Ablative singular. It names the respect in which they are poor: poor in spirit. It is not a second subject or a genitive."
      },
      {
        prompt: "Why is ipsorum plural?",
        answer: "It is genitive plural, of them, pointing back to the blessed poor just named; the kingdom is theirs."
      }
    ]
  },
  {
    slug: "exe-mat-supersubstantialem",
    title: "Supersubstantial bread",
    aim: "Hear the Vulgate word supersubstantialem where an English prayer says daily.",
    practices: [
      "Hear the Vulgate word supersubstantialem where an English prayer says daily.",
      "What case is panem, and on what does it depend?"
    ],
    passage: {
      reference: "Matthew 6:11",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "A word English does not carry",
        body: "The petition reads Panem nostrum supersubstantialem da nobis hodie. Panem is accusative singular, the object of da; nostrum agrees with it. Supersubstantialem is an adjective of the same case, and it is the Clementine word here, not a Latin word for daily. Da is imperative, give, and nobis is dative, to us. Hodie means today. Students who know the English prayer by heart should notice that its daily does not match this Latin adjective; the Vulgate says something more like supersubstantial."
      }
    ],
    steps: [
      {
        title: "Object and verb",
        body: "Find the thing asked for and the asking.",
        lines: [
          {
            form: "Panem nostrum",
            sound: "PAH-nem NOHS-troom",
            gloss: "our bread",
            note: "accusative singular, object of da"
          },
          {
            form: "da nobis",
            sound: "dah NOH-bees",
            gloss: "give us",
            note: "imperative with dative of the person"
          },
          {
            form: "hodie",
            sound: "OH-dee-eh",
            gloss: "today",
            note: "adverb of time"
          }
        ]
      },
      {
        title: "The adjective",
        body: "Note the word that English prayer does not translate literally.",
        lines: [
          {
            form: "supersubstantialem",
            sound: "soo-per-soob-stan-tsee-AH-lem",
            gloss: "supersubstantial",
            note: "accusative singular, agreeing with panem"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is panem, and on what does it depend?",
        answer: "Accusative singular, the object of the imperative da; nostrum agrees with it."
      },
      {
        prompt: "Does supersubstantialem mean daily?",
        answer: "No. It is the Clementine adjective supersubstantial; the English daily is not the same word."
      }
    ]
  },
  {
    slug: "exe-mat-debita",
    title: "Debts and debtors",
    aim: "Hear debita and debitoribus, two forms of the same word family.",
    practices: [
      "Hear debita and debitoribus, two forms of the same word family.",
      "What case is debita, and what is its function?"
    ],
    passage: {
      reference: "Matthew 6:12",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "One root, two cases",
        body: "Et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris. Dimitte is imperative, forgive; nobis is dative, to us. Debita is accusative plural, the thing forgiven, and nostra agrees with it. Debitoribus is dative plural, to the debtors, the persons forgiven, with nostris agreeing. Sicut et nos joins the two halves: as we also forgive. The same root appears in two cases, one for the debt and one for the debtor. English trespasses is not the Vulgate word here; the Latin speaks of debts."
      }
    ],
    steps: [
      {
        title: "The petition",
        body: "Separate the thing forgiven from the persons forgiven.",
        lines: [
          {
            form: "dimitte nobis",
            sound: "dee-MEET-teh NOH-bees",
            gloss: "forgive us",
            note: "imperative with dative of the person"
          },
          {
            form: "debita nostra",
            sound: "DEH-bee-tah NOHS-trah",
            gloss: "our debts",
            note: "accusative plural, the thing forgiven"
          }
        ]
      },
      {
        title: "The comparison",
        body: "See the second half mirror the first.",
        lines: [
          {
            form: "sicut et nos",
            sound: "SEE-koot et nohs",
            gloss: "as we also",
            note: "introduces the comparison"
          },
          {
            form: "dimittimus",
            sound: "dee-MEET-tee-moos",
            gloss: "we forgive",
            note: "first person plural"
          },
          {
            form: "debitoribus nostris",
            sound: "deh-bee-TOH-ree-boos NOHS-trees",
            gloss: "our debtors",
            note: "dative plural, the persons forgiven"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is debita, and what is its function?",
        answer: "Accusative plural, the thing forgiven, object of dimitte; nostra agrees with it."
      },
      {
        prompt: "What case is debitoribus, and how does it differ from debita?",
        answer: "Dative plural, the persons to whom forgiveness is given; debita is the debt itself."
      },
      {
        prompt: "Which Vulgate word does English trespasses replace?",
        answer: "Debita, debts; the Latin speaks of debts and debtors, not trespasses."
      }
    ]
  },
  {
    slug: "exe-mat-pro-multis",
    title: "For many",
    aim: "Hear novi testamenti and pro multis in the words over the cup.",
    practices: [
      "Hear novi testamenti and pro multis in the words over the cup.",
      "What case is novi testamenti, and what does it modify?"
    ],
    passage: {
      reference: "Matthew 26:28",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "The blood of the new testament",
        body: "In this verse the Vulgate reads novi testamenti, genitive singular depending on sanguis: the blood belonging to the new testament. The preposition pro takes the ablative, giving pro multis, for many. Effundetur is future passive, shall be poured out, and the phrase in remissionem peccatorum expresses purpose or aim, for the remission of sins. Note that the Latin has no word for all here; the offering is stated as pro multis, and the student should hear the Vulgate's own wording rather than a modern critical rendering."
      }
    ],
    steps: [
      {
        title: "Read the clause",
        body: "Take the sentence in its order: subject, genitive modifier, relative clause.",
        lines: [
          {
            form: "Hic est enim sanguis meus",
            sound: "eek est EH-neem SAHN-gwees MEH-oos",
            gloss: "For this is my blood",
            note: "Hic is the demonstrative subject; sanguis is nominative; meus agrees with sanguis."
          },
          {
            form: "novi testamenti",
            sound: "NOH-vee tes-tah-MEN-tee",
            gloss: "of the new testament",
            note: "Genitive singular modifying sanguis."
          },
          {
            form: "qui pro multis effundetur",
            sound: "kwee proh MOOL-tees ef-foon-DEH-toor",
            gloss: "which shall be poured out for many",
            note: "Relative qui agrees with sanguis; pro with ablative; future passive."
          }
        ]
      },
      {
        title: "Name the aim",
        body: "The final phrase states why the blood is poured out.",
        lines: [
          {
            form: "in remissionem peccatorum",
            sound: "in reh-mees-see-OH-nem peh-kah-TOH-room",
            gloss: "for the remission of sins",
            note: "In with accusative marks purpose; peccatorum is genitive plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is novi testamenti, and what does it modify?",
        answer: "Genitive singular, modifying sanguis: the blood of the new testament."
      },
      {
        prompt: "What does pro multis mean in this verse?",
        answer: "For many. Pro takes the ablative, and the Vulgate does not say for all here."
      },
      {
        prompt: "Parse effundetur.",
        answer: "Third person singular future passive indicative of effundo: shall be poured out."
      }
    ]
  },
  {
    slug: "exe-mat-portae-inferi",
    title: "The gates of the underworld",
    aim: "Hear portæ inferi as a genitive and prævalebunt as a future.",
    practices: [
      "Hear portæ inferi as a genitive and prævalebunt as a future.",
      "What case is inferi, and how is it used?"
    ],
    passage: {
      reference: "Matthew 16:18",
      href: "/word/read?book=Matthew&chapter=16&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Gates and the underworld",
        body: "Portæ is nominative plural, the subject of prævalebunt, a future of prævaleo, shall prevail. Inferi is genitive singular of inferus used as a noun, of the underworld, so portæ inferi means the gates of the underworld. The preposition adversus takes the accusative eam, which agrees with Ecclesiam, against it, that is, against the Church. The English phrase gates of hell renders the same idea differently; the Vulgate's word is inferi. Note also ædificabo, future, I will build, and the genitive cælorum in the next verse's phrase regni cælorum."
      }
    ],
    steps: [
      {
        title: "Find the subject and verb",
        body: "The second half of the verse has its own subject and future verb.",
        lines: [
          {
            form: "portæ inferi",
            sound: "POR-teh een-FEH-ree",
            gloss: "the gates of the underworld",
            note: "Portæ nominative plural; inferi genitive singular."
          },
          {
            form: "non prævalebunt",
            sound: "non preh-vah-LEH-boont",
            gloss: "shall not prevail",
            note: "Future indicative, third person plural."
          },
          {
            form: "adversus eam",
            sound: "ad-VER-soos EH-ahm",
            gloss: "against it",
            note: "Adversus with accusative; eam refers to Ecclesiam."
          }
        ]
      },
      {
        title: "Hear the building",
        body: "The first half names the rock and the future building.",
        lines: [
          {
            form: "super hanc petram",
            sound: "SOO-per ahngk PEH-tram",
            gloss: "upon this rock",
            note: "Super with accusative."
          },
          {
            form: "ædificabo Ecclesiam meam",
            sound: "eh-dee-fee-KAH-boh ek-KLEH-see-ahm MEH-ahm",
            gloss: "I will build my Church",
            note: "Future indicative; meam agrees with Ecclesiam."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is inferi, and how is it used?",
        answer: "Genitive singular of inferus used as a noun: of the underworld, modifying portæ."
      },
      {
        prompt: "Parse prævalebunt.",
        answer: "Third person plural future indicative of prævaleo: shall prevail."
      },
      {
        prompt: "What does eam refer to?",
        answer: "Ecclesiam, the Church: adversus eam, against it."
      }
    ]
  },
  {
    slug: "exe-mat-quodcumque",
    title: "Whatever you bind",
    aim: "Hear the neuter quodcumque and the two periphrastic futures.",
    practices: [
      "Hear the neuter quodcumque and the two periphrastic futures.",
      "Why is quodcumque neuter rather than masculine?"
    ],
    passage: {
      reference: "Matthew 16:19",
      href: "/word/read?book=Matthew&chapter=16&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Binding and loosing",
        body: "Quodcumque is neuter singular, whatever thing, and it is the object of the future perfect verbs ligaveris and solveris. The neuter matters: the Latin names a thing, not a person. The main clauses use erit with the perfect passive participle, erit ligatum and erit solutum, a periphrastic future perfect passive: it shall have been bound, it shall have been loosed. The phrase in cælis is ablative plural with in. Earlier in the verse, dabo claves regni cælorum gives a future verb and a genitive of possession."
      }
    ],
    steps: [
      {
        title: "The keys",
        body: "The first sentence gives the gift and its genitive.",
        lines: [
          {
            form: "tibi dabo claves",
            sound: "TEE-bee DAH-boh KLAH-ves",
            gloss: "I will give to you the keys",
            note: "Dabo future; tibi dative; claves accusative plural."
          },
          {
            form: "regni cælorum",
            sound: "REH-nyee CHEH-loh-room",
            gloss: "of the kingdom of the heavens",
            note: "Two genitives in succession."
          }
        ]
      },
      {
        title: "The binding and loosing",
        body: "Each half repeats the neuter pronoun with a future perfect and a periphrastic passive.",
        lines: [
          {
            form: "quodcumque ligaveris",
            sound: "kwod-KOOM-kweh lee-GAH-veh-rees",
            gloss: "whatever thing you shall have bound",
            note: "Neuter singular; future perfect."
          },
          {
            form: "erit ligatum et in cælis",
            sound: "EH-reet lee-GAH-toom et een CHEH-lees",
            gloss: "it shall have been bound also in the heavens",
            note: "Periphrastic future perfect passive; in with ablative."
          },
          {
            form: "quodcumque solveris",
            sound: "kwod-KOOM-kweh SOL-veh-rees",
            gloss: "whatever thing you shall have loosed",
            note: "Future perfect of solvo."
          },
          {
            form: "erit solutum et in cælis",
            sound: "EH-reet soh-LOO-toom et een CHEH-lees",
            gloss: "it shall have been loosed also in the heavens",
            note: "Parallel periphrastic passive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why is quodcumque neuter rather than masculine?",
        answer: "It names a thing, whatever thing, not a person; it is the object of ligaveris and solveris."
      },
      {
        prompt: "Parse ligaveris and solveris.",
        answer: "Second person singular future perfect indicative, active: you shall have bound, you shall have loosed."
      },
      {
        prompt: "What construction is erit ligatum?",
        answer: "Periphrastic future perfect passive: erit with the perfect passive participle ligatum, it shall have been bound."
      }
    ]
  },
  {
    slug: "exe-isa-virgo",
    title: "The virgin shall conceive",
    aim: "Hear the Vulgate wording of Isaiah 7:14 beside Matthew’s quotation.",
    practices: [
      "Hear the Vulgate wording of Isaiah 7:14 beside Matthew’s quotation.",
      "Which verb does Matthew use where Isaiah has concipiet?"
    ],
    passage: {
      reference: "Isaiah 7:14; Matthew 1:23",
      href: "/word/read?book=Isaiah&chapter=7&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Two Latin lines, one promise",
        body: "Isaiah's line runs ecce virgo concipiet, et pariet filium, with concipiet and pariet both future active. Matthew's line runs Ecce virgo in utero habebit, et pariet filium, where habebit replaces concipiet and in utero is added. Both lines give the name Emmanuel, and Matthew then adds its interpretation. The noun virgo is the same in each; the verb differs. Note also vocabitur in Isaiah against vocabunt in Matthew, singular against plural. Read each line as its own Clementine sentence before comparing them."
      }
    ],
    steps: [
      {
        title: "Read Isaiah aloud",
        body: "Take the prophet's line word by word, keeping the futures distinct from the noun.",
        lines: [
          {
            form: "ecce virgo concipiet",
            sound: "EHT-cheh VEER-goh kon-CHEE-pee-et",
            gloss: "behold the virgin shall conceive",
            note: "ecce points to the sign; concipiet is future active."
          },
          {
            form: "et pariet filium",
            sound: "et PAH-ree-et FEE-lee-oom",
            gloss: "and shall bring forth a son",
            note: "pariet is future active, third person singular."
          },
          {
            form: "et vocabitur nomen ejus Emmanuel",
            sound: "et vo-KAH-bee-toor NOH-men EH-yoos em-MAH-noo-el",
            gloss: "and his name shall be called Emmanuel",
            note: "vocabitur is future passive; nomen is its subject."
          }
        ]
      },
      {
        title: "Read Matthew aloud",
        body: "Now the evangelist's line, noting where it departs from the prophet.",
        lines: [
          {
            form: "Ecce virgo in utero habebit",
            sound: "EHT-cheh VEER-goh een OO-teh-roh hah-BEH-beet",
            gloss: "Behold the virgin shall have in the womb",
            note: "habebit is future active; in utero adds the place."
          },
          {
            form: "et vocabunt nomen ejus Emmanuel",
            sound: "et voh-KAH-boont NOH-men EH-yoos em-MAH-noo-el",
            gloss: "and they shall call his name Emmanuel",
            note: "vocabunt is future active, third person plural."
          }
        ]
      },
      {
        title: "Compare the two",
        body: "Set the lines side by side and name the differences without harmonizing them.",
        lines: [
          {
            form: "concipiet",
            sound: "kon-CHEE-pee-et",
            gloss: "shall conceive",
            note: "Isaiah's verb; Matthew has habebit instead."
          },
          {
            form: "habebit",
            sound: "hah-BEH-beet",
            gloss: "shall have",
            note: "Matthew's verb, with in utero supplied."
          },
          {
            form: "vocabitur",
            sound: "vo-KAH-bee-toor",
            gloss: "shall be called",
            note: "Isaiah's passive, singular."
          },
          {
            form: "vocabunt",
            sound: "voh-KAH-boont",
            gloss: "they shall call",
            note: "Matthew's active, plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb does Matthew use where Isaiah has concipiet?",
        answer: "Matthew writes habebit, with in utero added: Ecce virgo in utero habebit. Isaiah has ecce virgo concipiet. Both are future active third singular, but the verbs are different words."
      },
      {
        prompt: "How do the two lines differ in the clause about the name?",
        answer: "Isaiah has vocabitur, future passive singular: the name shall be called. Matthew has vocabunt, future active plural: they shall call. The name Emmanuel stands in both."
      },
      {
        prompt: "What is the case and function of nomen in each line?",
        answer: "Nomen is nominative, the subject of vocabitur in Isaiah and the object of vocabunt in Matthew. Its form is identical; only the surrounding syntax tells you which."
      }
    ]
  },
  {
    slug: "exe-gen-ipsa",
    title: "She shall crush",
    aim: "Hear ipsa in Genesis 3:15 and why its gender is not invisible in Latin.",
    practices: [
      "Hear ipsa in Genesis 3:15 and why its gender is not invisible in Latin.",
      "Why can ipsa not refer to semen?"
    ],
    passage: {
      reference: "Genesis 3:15",
      href: "/word/read?book=Genesis&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "A feminine pronoun with a verb",
        body: "The sentence sets enmity between the serpent and the woman, and between their seeds. Then comes ipsa conteret caput tuum. Ipsa is feminine nominative singular, a feminine pronoun; it cannot agree with semen, which is neuter. The Clementine text reads ipsa, not ipse. Conteret is future active, third singular. The second half turns to the serpent: tu insidiaberis calcaneo ejus, where insidiaberis is future deponent, second singular, and ejus refers back to the woman or her seed. The gender of ipsa is carried openly by the Latin form."
      }
    ],
    steps: [
      {
        title: "Hear the pronoun",
        body: "Read the clause that turns on the feminine pronoun.",
        lines: [
          {
            form: "ipsa conteret caput tuum",
            sound: "EEP-sah KON-teh-ret KAH-poot TOO-oom",
            gloss: "she shall crush your head",
            note: "ipsa is feminine nominative singular; conteret is future active."
          },
          {
            form: "et tu insidiaberis calcaneo ejus",
            sound: "et too een-see-dee-AH-beh-rees kal-KAH-neh-oh EH-yoos",
            gloss: "and you shall lie in wait for his heel",
            note: "insidiaberis is future deponent, second singular."
          }
        ]
      },
      {
        title: "Test the agreement",
        body: "Check what ipsa can and cannot agree with in the sentence.",
        lines: [
          {
            form: "semen tuum et semen illius",
            sound: "SEH-men TOO-oom et SEH-men EEL-lee-oos",
            gloss: "your seed and her seed",
            note: "semen is neuter; ipsa cannot agree with it."
          },
          {
            form: "inter te et mulierem",
            sound: "EEN-ter teh et moo-LEE-eh-rem",
            gloss: "between you and the woman",
            note: "mulierem is feminine accusative after inter."
          }
        ]
      },
      {
        title: "Read the whole verse",
        body: "Put the clauses in order and hear the contrast of the two futures.",
        lines: [
          {
            form: "Inimicitias ponam",
            sound: "ee-nee-mee-CHEE-tsee-ahs POH-nahm",
            gloss: "I will put enmities",
            note: "ponam is future active, first singular."
          },
          {
            form: "conteret",
            sound: "KON-teh-ret",
            gloss: "shall crush",
            note: "future active, third singular, subject ipsa."
          },
          {
            form: "insidiaberis",
            sound: "een-see-dee-AH-beh-rees",
            gloss: "you shall lie in wait",
            note: "future deponent, second singular, subject tu."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why can ipsa not refer to semen?",
        answer: "Semen is neuter, and ipsa is feminine nominative singular. The pronoun's gender rules out agreement with semen; it points to the woman."
      },
      {
        prompt: "What tense and mood is conteret, and what is its subject?",
        answer: "Conteret is future active indicative, third person singular. Its subject is ipsa, the feminine pronoun just before it."
      },
      {
        prompt: "What kind of verb is insidiaberis?",
        answer: "It is a future deponent: the form is passive in shape but active in meaning, second person singular, addressed to the serpent."
      }
    ]
  },
  {
    slug: "exe-gen-pulvis",
    title: "Dust and dust",
    aim: "Hear pulvis and pulverem, the same noun in two cases in one line.",
    practices: [
      "Hear pulvis and pulverem, the same noun in two cases in one line.",
      "What case is pulvis, and why?"
    ],
    passage: {
      reference: "Genesis 3:19",
      href: "/word/read?book=Genesis&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "One noun, two cases",
        body: "The verse closes with quia pulvis es et in pulverem reverteris. Pulvis is nominative, the predicate noun after es: you are dust. Pulverem is accusative after in, expressing motion into: into dust. The same noun appears twice in one line with different endings, and the endings carry the sense. Reverteris is future deponent, second singular. Earlier in the verse, vesceris is also deponent, and revertaris is present subjunctive after donec. The repetition of dust is the Vulgate's own shape, not an English addition."
      }
    ],
    steps: [
      {
        title: "Hear the two cases",
        body: "Read the closing clause and mark the endings.",
        lines: [
          {
            form: "quia pulvis es",
            sound: "KWEE-ah POOL-vees es",
            gloss: "for dust you are",
            note: "pulvis is nominative, predicate after es."
          },
          {
            form: "et in pulverem reverteris",
            sound: "et een pool-VEH-rem reh-VER-teh-rees",
            gloss: "and into dust you shall return",
            note: "pulverem is accusative after in; reverteris is future deponent."
          }
        ]
      },
      {
        title: "Read the whole sentence",
        body: "Follow the clause order from the sweat to the ground.",
        lines: [
          {
            form: "In sudore vultus tui vesceris pane",
            sound: "een soo-DOH-reh VOOL-toos TOO-ee VES-cheh-rees PAH-neh",
            gloss: "in the sweat of your face shall you eat bread",
            note: "vesceris is deponent; pane is ablative."
          },
          {
            form: "donec revertaris in terram",
            sound: "DOH-nek reh-VER-tah-rees een TEH-ram",
            gloss: "till you return into the ground",
            note: "revertaris is present subjunctive after donec."
          },
          {
            form: "de qua sumptus es",
            sound: "deh kwah SOOMP-toos es",
            gloss: "out of which you were taken",
            note: "sumptus es is perfect passive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is pulvis, and why?",
        answer: "Pulvis is nominative singular, used as the predicate noun after es: quia pulvis es, for dust you are."
      },
      {
        prompt: "What case is pulverem, and what governs it?",
        answer: "Pulverem is accusative singular, governed by the preposition in with motion into: in pulverem, into dust."
      },
      {
        prompt: "What is the force of donec with revertaris?",
        answer: "Donec introduces a temporal clause of limit, and revertaris is present subjunctive, second singular: till you return."
      }
    ]
  },
  {
    slug: "exe-psa-de-profundis",
    title: "Out of the depths",
    aim: "Hear Psalm 129 in the Vulgate’s numbering and its plural depths.",
    practices: [
      "Hear Psalm 129 in the Vulgate’s numbering and its plural depths.",
      "What number is de profundis, and what does that show?"
    ],
    passage: {
      reference: "Psalm 129:1–3 (Vulgate; Psalm 130 in English numbering)",
      href: "/word/read?book=Psalms&chapter=129&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "The depths and the voice",
        body: "This is Psalm 129 in the Clementine, Psalm 130 in the Hebrew and English numbering. The title Canticum graduum marks a gradual psalm. de profundis is plural, out of the depths, not one depth. clamavi is perfect, I have cried. exaudi is imperative. Fiant introduces a wish with aures tuæ intendentes, ears attending. In the third verse si iniquitates observaveris is a future perfect in the protasis, if you shall have observed; quis sustinebit is future, who shall sustain? The doubled Domine, Domine matches the supplied text and should be read as it stands."
      }
    ],
    steps: [
      {
        title: "Read the cry",
        body: "Take the first two verses aloud, marking the plural and the perfect.",
        lines: [
          {
            form: "De profundis clamavi ad te, Domine",
            sound: "deh pro-FOON-dees klah-MAH-vee ahd teh DOH-mee-neh",
            gloss: "Out of the depths I have cried to you, O Lord",
            note: "profundis is ablative plural; clamavi is perfect."
          },
          {
            form: "exaudi vocem meam",
            sound: "ek-SOW-dee VOH-chem MEH-ahm",
            gloss: "hear my voice",
            note: "exaudi is imperative; vocem meam is accusative."
          },
          {
            form: "Fiant aures tuæ intendentes",
            sound: "FEE-ahnt OW-rehs TOO-eh een-ten-DEN-tehs",
            gloss: "Let your ears be attending",
            note: "Fiant is a jussive subjunctive."
          }
        ]
      },
      {
        title: "Weigh the question",
        body: "The third verse turns on the future perfect and the future.",
        lines: [
          {
            form: "Si iniquitates observaveris",
            sound: "see ee-kwee-ee-TAH-tehs ob-ser-VAH-veh-rees",
            gloss: "If you shall have observed iniquities",
            note: "future perfect in the protasis."
          },
          {
            form: "quis sustinebit",
            sound: "kwees soos-tee-NEH-beet",
            gloss: "who shall sustain?",
            note: "future indicative in the apodosis."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What number is de profundis, and what does that show?",
        answer: "Plural ablative, out of the depths; the psalmist cries from many depths, not one."
      },
      {
        prompt: "Parse observaveris and sustinebit.",
        answer: "observaveris is future perfect active, second person singular, in the protasis; sustinebit is future active, third person singular, in the question."
      },
      {
        prompt: "How does the Clementine number this psalm?",
        answer: "As Psalm 129; the Hebrew and English number it 130."
      }
    ]
  },
  {
    slug: "exe-psa-cor-mundum",
    title: "A clean heart",
    aim: "Hear Psalm 50 in the Vulgate’s numbering and the two accusatives cor and spiritum.",
    practices: [
      "Hear Psalm 50 in the Vulgate’s numbering and the two accusatives cor and spiritum.",
      "What gender and case are cor mundum and spiritum rectum?"
    ],
    passage: {
      reference: "Psalm 50:10–12 (Vulgate; Psalm 51 in English numbering)",
      href: "/word/read?book=Psalms&chapter=50&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Two accusatives and a place",
        body: "This is Psalm 50 in the Clementine, Psalm 51 in the Hebrew and English numbering. In verse 12 cor mundum is neuter accusative, the object of crea, an imperative; spiritum rectum is masculine accusative, the object of innova, also imperative. The two objects differ in gender, so the agreement of each adjective is worth noticing. in me and in visceribus meis are prepositional phrases of place; visceribus is ablative plural. In verse 10 Auditui meo is dative with dabis, and ossa humiliata is neuter plural. In verse 11 Averte and dele are imperatives, with faciem tuam and iniquitates meas as objects."
      }
    ],
    steps: [
      {
        title: "Hear the petitions",
        body: "Read verses 10 and 11, noting the imperatives and their objects.",
        lines: [
          {
            form: "Auditui meo dabis gaudium et lætitiam",
            sound: "ow-dee-TOO-ee MEH-oh DAH-bees GOW-dee-oom et leh-TEE-tsee-ahm",
            gloss: "To my hearing you shall give joy and gladness",
            note: "Auditui meo is dative; dabis is future."
          },
          {
            form: "Averte faciem tuam a peccatis meis",
            sound: "ah-VER-teh FAH-chem TOO-ahm ah peh-KAH-tees MEH-ees",
            gloss: "Turn away your face from my sins",
            note: "Averte is imperative; a peccatis meis is ablative with a."
          },
          {
            form: "omnes iniquitates meas dele",
            sound: "OHM-nehs ee-kwee-ee-TAH-tehs MEH-ahs DEH-leh",
            gloss: "blot out all my iniquities",
            note: "dele is imperative with an accusative object."
          }
        ]
      },
      {
        title: "Weigh the two accusatives",
        body: "Verse 12 sets two objects side by side with different genders.",
        lines: [
          {
            form: "Cor mundum crea in me, Deus",
            sound: "kor MOON-doom KREH-ah een meh DEH-oos",
            gloss: "Create a clean heart in me, O God",
            note: "cor is neuter; mundum agrees with it."
          },
          {
            form: "spiritum rectum innova in visceribus meis",
            sound: "SPEE-ree-toom REK-toom een-NOH-vah een vee-SHEH-ree-boos MEH-ees",
            gloss: "renew a right spirit in my inward parts",
            note: "spiritum is masculine; rectum agrees with it; visceribus is ablative plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What gender and case are cor mundum and spiritum rectum?",
        answer: "cor mundum is neuter accusative; spiritum rectum is masculine accusative. Each adjective agrees with its own noun."
      },
      {
        prompt: "What mood are crea and innova?",
        answer: "Both are imperative, second person singular, addressed to Deus."
      },
      {
        prompt: "How does the Clementine number this psalm?",
        answer: "As Psalm 50; the Hebrew and English number it 51."
      }
    ]
  },
  {
    slug: "exe-rom-in-quo",
    title: "In whom all sinned",
    aim: "Hear in quo in Romans 5:12 and what the Latin relative can and cannot settle.",
    practices: [
      "Hear in quo in Romans 5:12 and what the Latin relative can and cannot settle.",
      "What can the form in quo tell us, and what can it not?"
    ],
    passage: {
      reference: "Romans 5:12, 15–19",
      href: "/word/read?book=Romans&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "A relative that will not decide",
        body: "In verse 12 in quo is masculine or neuter singular ablative; the form alone does not tell us. The form cannot be feminine, so it cannot agree with mors; it can be read with peccatum, which is neuter, or with the masculine unum hominem, Adam. The Vulgate does not disambiguate by form, so the reader must weigh the argument, not the ending. The paragraph frames a comparison: per unum hominem and in omnes homines in verse 12, then per unum repeated in verses 15 to 19. Note unius delicto and per unius justitiam, where the genitive unius modifies a noun. pertransiit and peccaverunt are perfect; regnabunt and constituentur are future."
      }
    ],
    steps: [
      {
        title: "Trace the comparison",
        body: "Follow per unum and in omnes through the paragraph.",
        lines: [
          {
            form: "per unum hominem peccatum in hunc mundum intravit",
            sound: "per OO-noom HOH-mee-nem peh-KAH-toom een hoongk MOON-doom een-TRAH-veet",
            gloss: "by one man sin entered into this world",
            note: "per with accusative; intravit is perfect."
          },
          {
            form: "in omnes homines mors pertransiit",
            sound: "een OHM-nehs HOH-mee-nehs mors per-TRAHN-see-eet",
            gloss: "death passed upon all men",
            note: "in with accusative; pertransiit is perfect."
          },
          {
            form: "in quo omnes peccaverunt",
            sound: "een kwoh OHM-nehs peh-kah-VEH-roont",
            gloss: "in whom all have sinned",
            note: "in quo is ablative singular, masculine or neuter."
          }
        ]
      },
      {
        title: "Hear the repeated unum",
        body: "Verses 15 to 19 repeat unius and unum to build the contrast.",
        lines: [
          {
            form: "unius delicto multi mortui sunt",
            sound: "OO-nee-oos deh-LEEK-toh MOOL-tee MOR-too-ee soont",
            gloss: "by the offence of one many are dead",
            note: "unius is genitive; delicto is ablative."
          },
          {
            form: "per unius justitiam in omnes homines in justificationem vitæ",
            sound: "per OO-nee-oos yoo-STEE-tsee-ahm een OHM-nehs HOH-mee-nehs een yoo-stee-fee-kah-tsee-OH-nem VEE-teh",
            gloss: "by the justice of one to all men to justification of life",
            note: "per with accusative; justitiam is the object of per."
          },
          {
            form: "justi constituentur multi",
            sound: "YOO-stee kon-stee-TOO-en-toor MOOL-tee",
            gloss: "many shall be made just",
            note: "constituentur is future passive."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What can the form in quo tell us, and what can it not?",
        answer: "It is ablative singular, masculine or neuter. The form cannot decide between peccatum and Adam; the argument must."
      },
      {
        prompt: "Parse peccaverunt and constituentur.",
        answer: "peccaverunt is perfect active, third person plural; constituentur is future passive, third person plural."
      },
      {
        prompt: "What case is unius in unius delicto?",
        answer: "Genitive singular, modifying delicto; the phrase means by the offence of one."
      }
    ]
  },
  {
    slug: "exe-rom-stipendia",
    title: "The wages of sin",
    aim: "Hear the verbless first clause and the plural stipendia.",
    practices: [
      "Hear the verbless first clause and the plural stipendia.",
      "What is the case and number of stipendia, and how does that shape the gloss?"
    ],
    passage: {
      reference: "Romans 6:23",
      href: "/word/read?book=Romans&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Two clauses without a verb",
        body: "Neither half of this verse has a finite verb. In Stipendia enim peccati, mors, the genitive peccati depends on stipendia, and mors stands as the predicate: the wages of sin, death. In Gratia autem Dei, vita æterna, the genitive Dei depends on gratia, and vita æterna is the predicate. English must supply \"is\" in both halves, but Latin lets the nouns carry the assertion. Stipendia is neuter plural, so the gloss is \"wages,\" not \"wage.\" The phrase in Christo Jesu Domino nostro closes the sentence and locates the gift."
      }
    ],
    steps: [
      {
        title: "Read the two halves",
        body: "Notice that each half is a noun phrase with a genitive and a predicate noun.",
        lines: [
          {
            form: "Stipendia enim peccati, mors.",
            sound: "stee-PEHN-dee-ah EH-neem peh-KAH-tee, mors",
            gloss: "For the wages of sin, death.",
            note: "Stipendia is neuter plural; peccati is genitive; mors is the predicate."
          },
          {
            form: "Gratia autem Dei, vita æterna",
            sound: "GRAH-tsee-ah OW-tem DEH-ee, VEE-tah eh-TEHR-nah",
            gloss: "But the grace of God, life eternal",
            note: "autem marks the contrast; Dei is genitive; vita æterna is the predicate."
          }
        ]
      },
      {
        title: "Close the sentence",
        body: "The final phrase names the sphere in which the gift is given.",
        lines: [
          {
            form: "in Christo Jesu Domino nostro",
            sound: "een KREES-toh YEH-soo DOH-mee-noh NOS-troh",
            gloss: "in Christ Jesus our Lord",
            note: "in with ablative; Domino nostro agrees with Christo Jesu."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What is the case and number of stipendia, and how does that shape the gloss?",
        answer: "Neuter plural, so \"wages\" rather than \"wage\"; it is the subject of the first verbless clause."
      },
      {
        prompt: "Why must English supply \"is\" twice?",
        answer: "Both halves are verbless in Latin: subject noun phrase plus predicate noun. English requires a copula to make the assertion."
      }
    ]
  },
  {
    slug: "exe-rom-abba-pater",
    title: "Abba, Father",
    aim: "Hear spiritum adoptionis filiorum and the retained Aramaic Abba.",
    practices: [
      "Hear spiritum adoptionis filiorum and the retained Aramaic Abba.",
      "What case is timore, and on what does it depend?"
    ],
    passage: {
      reference: "Romans 8:15",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Two spirits, two states",
        body: "The verse contrasts what was received. spiritum servitutis iterum in timore names the old state: a spirit of slavery, again to fear. The second spiritum is modified by adoptionis filiorum, a genitive phrase meaning the spirit of adoption of sons. The relative clause in quo clamamus attaches to that spirit. Abba is left untranslated, an Aramaic word preserved in the text, and Pater is added in parentheses as its gloss. Note that clamamus is present tense, the cry of those who now possess sonship."
      }
    ],
    steps: [
      {
        title: "Contrast the two gifts",
        body: "Compare the object of accepistis in each half.",
        lines: [
          {
            form: "spiritum servitutis iterum in timore",
            sound: "SPEE-ree-toom sehr-vee-TOO-tees EE-teh-room een tee-MOH-reh",
            gloss: "the spirit of slavery again to fear",
            note: "servitutis is genitive; in timore is ablative after in."
          },
          {
            form: "spiritum adoptionis filiorum",
            sound: "SPEE-ree-toom ah-dop-tsee-OH-nees fee-lee-OH-room",
            gloss: "the spirit of adoption of sons",
            note: "Two genitives: adoptionis and filiorum."
          }
        ]
      },
      {
        title: "Hear the cry",
        body: "The relative clause and the retained Aramaic word.",
        lines: [
          {
            form: "in quo clamamus",
            sound: "een kwoh klah-MAH-moos",
            gloss: "in whom we cry",
            note: "Relative pronoun quo is ablative, agreeing with spiritu."
          },
          {
            form: "Abba (Pater)",
            sound: "AHB-bah (PAH-tehr)",
            gloss: "Abba (Father)",
            note: "Aramaic Abba kept untranslated; Pater supplies the Latin gloss."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is timore, and on what does it depend?",
        answer: "Ablative singular, depending on the preposition in: \"in fear\" or \"to fear.\""
      },
      {
        prompt: "Why is Abba not rendered in Latin?",
        answer: "It is an Aramaic word preserved in the text; Pater in parentheses gives its meaning."
      }
    ]
  },
  {
    slug: "exe-php-formam-servi",
    title: "The form of a servant",
    aim: "Hear formam servi and habitu inventus ut homo in the hymn.",
    practices: [
      "Hear formam servi and habitu inventus ut homo in the hymn.",
      "What case is formam servi, and why?"
    ],
    passage: {
      reference: "Philippians 2:6–7",
      href: "/word/read?book=Philippians&chapter=2&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "The hymn's descent",
        body: "The hymn moves from forma Dei to formam servi. In verse 6, cum in forma Dei esset is a cum clause with the imperfect subjunctive; non rapinam arbitratus est uses the deponent arbitror with the infinitive clause esse se æqualem Deo; rapinam is the predicate accusative with esse. In verse 7, formam servi accipiens is an accusative phrase with a present participle agreeing with the subject; habitu is ablative of manner or respect, \"in appearance\"; inventus est is the passive of invenio, \"was found,\" completed by ut homo. The accusative formam servi balances the ablative forma Dei."
      }
    ],
    steps: [
      {
        title: "From form to form",
        body: "Track the case of forma in each verse.",
        lines: [
          {
            form: "cum in forma Dei esset",
            sound: "koom een FOR-mahm DEH-ee ES-set",
            gloss: "who, when he was in the form of God",
            note: "cum clause with imperfect subjunctive esset; forma is ablative."
          },
          {
            form: "formam servi accipiens",
            sound: "FOR-mahm SER-vee ahk-CHEE-pee-ens",
            gloss: "taking the form of a servant",
            note: "formam is accusative, object of accipiens, which agrees with the subject."
          }
        ]
      },
      {
        title: "Appearance and finding",
        body: "The closing phrases describe how he was seen.",
        lines: [
          {
            form: "habitu inventus ut homo",
            sound: "HAH-bee-too een-VEHN-toos oot OH-moh",
            gloss: "in appearance found as a man",
            note: "habitu is ablative; inventus is passive participle of invenio with ut homo."
          },
          {
            form: "non rapinam arbitratus est",
            sound: "non rah-PEE-nahm ar-bee-TRAH-toos est",
            gloss: "did not think it robbery",
            note: "Deponent arbitror with rapinam as object."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is formam servi, and why?",
        answer: "Accusative, the direct object of the participle accipiens, which agrees with the subject of the hymn."
      },
      {
        prompt: "How is inventus est formed and used?",
        answer: "It is the passive of invenio, \"was found,\" completed by the phrase ut homo."
      }
    ]
  },
  {
    slug: "exe-1jn-deus-caritas",
    title: "God is love",
    aim: "Hear the word order of Deus caritas est and the quoniam that introduces it.",
    practices: [
      "Hear the word order of Deus caritas est and the quoniam that introduces it.",
      "What case is caritas in Deus caritas est, and how do you know it is not the subject?"
    ],
    passage: {
      reference: "1 John 4:8, 16",
      href: "/word/read?book=1 John&chapter=4&translation=VUL"
    },
    status: "ready",
    stageId: "exegesis",
    notes: [
      {
        title: "Predicate before est",
        body: "In Deus caritas est the predicate noun caritas stands before the verb, and est closes the clause. Both Deus and caritas are nominative, so the cases alone do not tell subject from predicate; the order and sense do. In 4:8 the clause is introduced by quoniam, giving the reason for non novit Deum. In 4:16 the same clause returns with no conjunction, after credidimus caritati, and is then expanded by et qui manet in caritate. Note that caritas is nominative in both verses, while caritati in 4:16 is dative after credidimus, and in caritate is ablative after manet."
      }
    ],
    steps: [
      {
        title: "Read the clause",
        body: "Take the two words of the predicate first, then the verb.",
        lines: [
          {
            form: "Deus caritas est",
            sound: "DEH-oos KAH-ree-tahs est",
            gloss: "God is charity",
            note: "Predicate caritas precedes est; both nouns nominative."
          },
          {
            form: "quoniam Deus caritas est",
            sound: "KWOH-nee-ahm DEH-oos KAH-ree-tahs est",
            gloss: "because God is charity",
            note: "quoniam introduces the reason for the preceding clause."
          },
          {
            form: "Deus caritas est",
            sound: "DEH-oos KAH-ree-tahs est",
            gloss: "God is charity",
            note: "In 4:16 the clause stands without a conjunction."
          }
        ]
      },
      {
        title: "Watch the cases of caritas",
        body: "The same stem appears in three cases in these verses.",
        lines: [
          {
            form: "caritas",
            sound: "KAH-ree-tahs",
            gloss: "charity",
            note: "Nominative, predicate of est."
          },
          {
            form: "caritati",
            sound: "kah-ree-TAH-tee",
            gloss: "to charity",
            note: "Dative after credidimus."
          },
          {
            form: "in caritate",
            sound: "een kah-ree-TAH-teh",
            gloss: "in charity",
            note: "Ablative after manet."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is caritas in Deus caritas est, and how do you know it is not the subject?",
        answer: "Nominative. Deus is the subject by sense and position; caritas is the predicate noun, placed before est. Both are nominative, so case alone does not decide."
      },
      {
        prompt: "Which word introduces the clause in 4:8, and what does it signal?",
        answer: "quoniam, signaling a reason: the one who does not love has not known God because God is charity."
      },
      {
        prompt: "How does 4:16 differ from 4:8 in introducing the clause?",
        answer: "4:16 has no conjunction; Deus caritas est follows credidimus caritati directly and is then expanded by et qui manet in caritate."
      }
    ]
  }
]
