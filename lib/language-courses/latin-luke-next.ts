import type { CourseLesson } from './types'

export const latinLukeNextLessons: CourseLesson[] = [
  {
    slug: "luke3-fifteenth-year",
    title: "The word of the Lord came",
    aim: "Learn that factum est is the main verb of the sentence.",
    practices: [
      "Say factum est verbum Domini.",
      "Notice that factum est carries the action, not the long."
    ],
    passage: {
      reference: "Luke 3:1–2",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A verb at the end",
        body: "The long list of rulers sets the date. Then factum est arrives as the main verb. It means 'it came to be' or 'it happened'."
      }
    ],
    steps: [
      {
        title: "The dating clause",
        body: "Ablatives pile up to fix the time: the year, the reign, the governors. None of them is the main verb.",
        lines: [
          {
            form: "Anno autem quintodecimo imperii Tiberii Cæsaris",
            sound: "AN-no AW-tem kween-to-DEH-tsee-mo eem-PEH-ree-ee tee-BEH-ree-ee CHEH-sa-rees",
            gloss: "in the fifteenth year of Tiberius Caesar's reign"
          },
          {
            form: "procurante Pontio Pilato Judæam",
            sound: "pro-koo-RAN-teh PON-tsee-oh pee-LAH-toh yoo-DEH-am",
            gloss: "Pontius Pilate governing Judea"
          },
          {
            form: "sub principibus sacerdotum Anna et Caipha",
            sound: "soob preen-CHEE-pee-boos sa-tsehr-DOH-toom AN-na et KAH-ee-fa",
            gloss: "under the chief priests Annas and Caiaphas"
          }
        ]
      },
      {
        title: "The main verb",
        body: "Factum est is the verb the whole sentence waits for. The word of the Lord comes upon John in the wilderness.",
        lines: [
          {
            form: "factum est verbum Domini",
            sound: "FAHK-toom est VEHR-boom DOH-mee-nee",
            gloss: "the word of the Lord came",
            href: "/lexicon/L0019"
          },
          {
            form: "super Joannem Zachariæ filium",
            sound: "SOO-pehr yoh-AN-nem dzah-KAH-ree-eh FEE-lee-oom",
            gloss: "upon John the son of Zechariah",
            href: "/lexicon/L0032"
          },
          {
            form: "in deserto",
            sound: "een deh-SEHR-toh",
            gloss: "in the wilderness"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which words are the main verb?",
        answer: "factum est"
      },
      {
        prompt: "To whom did the word of the Lord come?",
        answer: "John, the son of Zechariah"
      },
      {
        prompt: "Where was John?",
        answer: "in the wilderness"
      }
    ]
  },
  {
    slug: "luke3-baptism-of-repentance",
    title: "He came preaching",
    aim: "Notice that venit is a finite verb and prædicans a participle, so one clause carries both coming and preaching.",
    practices: [
      "Say venit and prædicans aloud, hearing the finite verb then.",
      "Find the two verbs in the verse and say which one is finite."
    ],
    passage: {
      reference: "Luke 3:3",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "One coming, one preaching",
        body: "Latin often pairs a finite verb with a participle. Here venit carries the action and prædicans describes how he came. Keep both in English."
      }
    ],
    steps: [
      {
        title: "The finite verb",
        body: "Venit is the main verb: he came. It stands first and sets the scene for the whole verse.",
        lines: [
          {
            form: "Et venit",
            sound: "et VEH-nit",
            gloss: "and he came"
          },
          {
            form: "in omnem regionem",
            sound: "in OHM-nem reh-GYOH-nem",
            gloss: "into all the region"
          },
          {
            form: "Jordanis",
            sound: "yor-DAH-nis",
            gloss: "of the Jordan"
          }
        ]
      },
      {
        title: "The participle",
        body: "Prædicans is a present participle, agreeing with the subject of venit. It tells what he was doing as he came.",
        lines: [
          {
            form: "prædicans",
            sound: "preh-dee-KAHNS",
            gloss: "preaching"
          },
          {
            form: "baptismum pœnitentiæ",
            sound: "bap-TEES-toom peh-nee-TEN-tsee-eh",
            gloss: "a baptism of repentance",
            href: "/lexicon/L0008"
          },
          {
            form: "in remissionem peccatorum",
            sound: "in reh-mees-SYOH-nem peh-kah-TOH-room",
            gloss: "for forgiveness of sins",
            href: "/lexicon/L0023"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word is the finite verb?",
        answer: "venit"
      },
      {
        prompt: "Which word is the participle?",
        answer: "prædicans"
      },
      {
        prompt: "What does prædicans describe?",
        answer: "the preaching of the one who came"
      }
    ]
  },
  {
    slug: "luke3-voice-in-the-wilderness",
    title: "As it is written",
    aim: "Learn that sicut scriptum est introduces a quotation from Isaiah.",
    practices: [
      "Say sicut scriptum est in libro sermonum Isaiæ prophetæ.",
      "Notice that vox clamantis begins the quoted words."
    ],
    passage: {
      reference: "Luke 3:4–6",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A quoted prophet",
        body: "Sicut scriptum est marks words taken from a book. What follows is the voice crying in the wilderness, calling for the way to be prepared."
      }
    ],
    steps: [
      {
        title: "The written word",
        body: "Sicut scriptum est is the formula that opens the quotation. The book is Isaiah's.",
        lines: [
          {
            form: "sicut scriptum est",
            sound: "SEE-koot skREEP-toom est",
            gloss: "as it is written"
          },
          {
            form: "in libro sermonum Isaiæ prophetæ",
            sound: "een LEE-broh sehr-MOH-noom ee-ZAH-ee-eh proh-FEH-teh",
            gloss: "in the book of the words of Isaiah the prophet"
          }
        ]
      },
      {
        title: "The voice",
        body: "The quotation begins with the voice crying out. It calls for the Lord's way to be prepared.",
        lines: [
          {
            form: "Vox clamantis in deserto",
            sound: "voks klah-MAN-tees een deh-SEHR-toh",
            gloss: "the voice of one crying in the wilderness"
          },
          {
            form: "Parate viam Domini",
            sound: "pah-RAH-teh VEE-am DOH-mee-nee",
            gloss: "prepare the way of the Lord",
            href: "/lexicon/L0019"
          },
          {
            form: "rectas facite semitas ejus",
            sound: "REK-tas FAH-tsee-teh SEH-mee-tas EH-yoos",
            gloss: "make his paths straight"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which words introduce the quotation?",
        answer: "sicut scriptum est"
      },
      {
        prompt: "Whose book is quoted?",
        answer: "Isaiah the prophet"
      },
      {
        prompt: "What is to be prepared?",
        answer: "the way of the Lord"
      }
    ]
  },
  {
    slug: "luke3-brood-of-vipers",
    title: "He was saying",
    aim: "Learn that dicebat is imperfect, describing repeated or ongoing speech.",
    practices: [
      "Say Dicebat ergo ad turbas.",
      "Notice the imperfect ending -bat in dicebat and exibant."
    ],
    passage: {
      reference: "Luke 3:7",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Ongoing speech",
        body: "Dicebat is imperfect: he was saying, or kept saying. The crowds were coming out to be baptized by him."
      }
    ],
    steps: [
      {
        title: "The crowds coming",
        body: "Exibant is also imperfect, matching the ongoing action. They came out to be baptized by him.",
        lines: [
          {
            form: "Dicebat ergo ad turbas",
            sound: "dee-TSEH-bat EHR-goh ad TOOR-bas",
            gloss: "he was saying therefore to the crowds"
          },
          {
            form: "quæ exibant ut baptizarentur ab ipso",
            sound: "kweh ek-SEE-bant oot bap-tee-dzah-REN-toor ab EEP-soh",
            gloss: "who were coming out to be baptized by him"
          }
        ]
      },
      {
        title: "The rebuke",
        body: "The address is sharp: a brood of vipers. The question asks who warned them to flee.",
        lines: [
          {
            form: "Genimina viperarum",
            sound: "GEH-nee-mee-na vee-peh-RAH-room",
            gloss: "brood of vipers"
          },
          {
            form: "quis ostendit vobis fugere",
            sound: "kwees os-TEN-deet VOH-bees FOO-geh-reh",
            gloss: "who warned you to flee"
          },
          {
            form: "a ventura ira",
            sound: "ah ven-TOO-ra EE-ra",
            gloss: "from the wrath to come"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is dicebat?",
        answer: "imperfect"
      },
      {
        prompt: "How does John address the crowds?",
        answer: "brood of vipers"
      },
      {
        prompt: "From what are they warned to flee?",
        answer: "the wrath to come"
      }
    ]
  },
  {
    slug: "luke3-fruits-of-repentance",
    title: "Fruits Worthy of Repentance",
    aim: "Facite is a present imperative, while cœperitis is a perfect subjunctive after ne.",
    practices: [
      "Say Facite ergo fructus dignos pœnitentiæ, stressing.",
      "Notice ne cœperitis: a prohibition with a perfect."
    ],
    passage: {
      reference: "Luke 3:8",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Imperative and prohibition",
        body: "Facite commands; ne with the perfect subjunctive forbids. The Vulgate often uses this pairing. Keep enim and autem in your reading."
      }
    ],
    steps: [
      {
        title: "The command",
        body: "Facite is present imperative plural: do this now. Its object is fructus dignos pœnitentiæ.",
        lines: [
          {
            form: "Facite",
            sound: "FAH-tsee-teh",
            gloss: "make, bear"
          },
          {
            form: "ergo",
            sound: "EHR-goh",
            gloss: "therefore"
          },
          {
            form: "fructus",
            sound: "FROOK-toos",
            gloss: "fruits"
          },
          {
            form: "dignos",
            sound: "DEE-nyohs",
            gloss: "worthy"
          },
          {
            form: "pœnitentiæ",
            sound: "peh-ni-TEN-tsi-eh",
            gloss: "of repentance",
            href: "/lexicon/L0008"
          }
        ]
      },
      {
        title: "The warning",
        body: "Ne cœperitis dicere forbids beginning to say. Then Dico enim vobis introduces the saying.",
        lines: [
          {
            form: "ne",
            sound: "neh",
            gloss: "do not"
          },
          {
            form: "cœperitis",
            sound: "CHEH-peh-ri-tis",
            gloss: "you have begun"
          },
          {
            form: "dicere",
            sound: "DEE-cheh-reh",
            gloss: "to say"
          },
          {
            form: "Patrem",
            sound: "PAH-trem",
            gloss: "father",
            href: "/lexicon/L0031"
          },
          {
            form: "habemus",
            sound: "hah-BEH-moos",
            gloss: "we have"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood and tense is cœperitis after ne?",
        answer: "Perfect subjunctive"
      },
      {
        prompt: "What does Facite command?",
        answer: "Bear fruits worthy of repentance"
      },
      {
        prompt: "Which word means 'for' and must not be omitted?",
        answer: "enim"
      }
    ]
  },
  {
    slug: "luke3-axe-at-the-root",
    title: "The Axe at the Root",
    aim: "Excidetur and mittetur are future passive forms.",
    practices: [
      "Say securis ad radicem arborum, with securis as seh-KOO-ris.",
      "Notice excidetur and mittetur: both future passive."
    ],
    passage: {
      reference: "Luke 3:9",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Future passive",
        body: "The -tur ending marks third-person passive. Here the tree is the subject acted upon. Jam enim opens the sentence with urgency."
      }
    ],
    steps: [
      {
        title: "The axe placed",
        body: "Jam enim securis ad radicem arborum posita est states the axe is already laid.",
        lines: [
          {
            form: "Jam",
            sound: "yahm",
            gloss: "already"
          },
          {
            form: "enim",
            sound: "EH-nim",
            gloss: "for"
          },
          {
            form: "securis",
            sound: "seh-KOO-ris",
            gloss: "axe"
          },
          {
            form: "ad",
            sound: "ahd",
            gloss: "to"
          },
          {
            form: "radicem",
            sound: "rah-DEE-chem",
            gloss: "root"
          }
        ]
      },
      {
        title: "The tree cut",
        body: "Omnis ergo arbor non faciens fructum bonum faces two future passives: excidetur and mittetur.",
        lines: [
          {
            form: "excidetur",
            sound: "ek-SEE-deh-toor",
            gloss: "will be cut down"
          },
          {
            form: "et",
            sound: "eht",
            gloss: "and"
          },
          {
            form: "in",
            sound: "in",
            gloss: "into"
          },
          {
            form: "ignem",
            sound: "EE-nyem",
            gloss: "fire"
          },
          {
            form: "mittetur",
            sound: "mit-TEH-toor",
            gloss: "will be thrown"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense and voice is mittetur?",
        answer: "Future passive"
      },
      {
        prompt: "What is laid at the root of the trees?",
        answer: "The axe (securis)"
      },
      {
        prompt: "Which word means 'therefore'?",
        answer: "ergo"
      }
    ]
  },
  {
    slug: "luke3-two-tunics",
    title: "What Shall We Do?",
    aim: "Interrogabant is imperfect, while faciemus is present subjunctive in a question.",
    practices: [
      "Say Et interrogabant eum turbæ, with in-teh-ro-GAH-bahnt.",
      "Notice faciemus in Quid ergo faciemus: a deliberative."
    ],
    passage: {
      reference: "Luke 3:10–11",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Imperfect and deliberative",
        body: "Interrogabant describes repeated asking in past time. Faciemus asks what should be done, a deliberative subjunctive. Autem marks the turn to the answer."
      }
    ],
    steps: [
      {
        title: "The crowds ask",
        body: "Et interrogabant eum turbæ dicentes introduces the question. Quid ergo faciemus uses the present subjunctive.",
        lines: [
          {
            form: "Et",
            sound: "eht",
            gloss: "and"
          },
          {
            form: "interrogabant",
            sound: "in-teh-ro-GAH-bahnt",
            gloss: "were asking"
          },
          {
            form: "eum",
            sound: "EH-oom",
            gloss: "him"
          },
          {
            form: "turbæ",
            sound: "TOOR-beh",
            gloss: "crowds"
          },
          {
            form: "faciemus",
            sound: "fah-CHEE-moos",
            gloss: "shall we do"
          }
        ]
      },
      {
        title: "The answer",
        body: "Respondens autem dicebat illis gives the reply. Qui habet duas tunicas det: the one who has should give.",
        lines: [
          {
            form: "Respondens",
            sound: "res-PON-dens",
            gloss: "answering"
          },
          {
            form: "autem",
            sound: "OW-tem",
            gloss: "but"
          },
          {
            form: "dicebat",
            sound: "dee-CHEH-baht",
            gloss: "he was saying"
          },
          {
            form: "duas",
            sound: "DOO-ahs",
            gloss: "two"
          },
          {
            form: "tunicas",
            sound: "TOO-ni-kahs",
            gloss: "tunics"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is interrogabant?",
        answer: "Imperfect"
      },
      {
        prompt: "What mood is faciemus in the question?",
        answer: "Present subjunctive"
      },
      {
        prompt: "Who is told to give a tunic?",
        answer: "The one who has two tunics"
      }
    ]
  },
  {
    slug: "luke3-tax-collectors",
    title: "Tax Collectors Ask",
    aim: "Publicani names the tax collectors, and faciatis is a present subjunctive in the command.",
    practices: [
      "Say Venerunt autem et publicani, with poo-bli-KAH-ni.",
      "Notice Nihil amplius quam quod constitutum est vobis."
    ],
    passage: {
      reference: "Luke 3:12–13",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Subjunctive command",
        body: "Faciatis is present subjunctive, here expressing what they are to do. Constitutum est is a passive perfect: it has been appointed. Nihil amplius quam limits the demand."
      }
    ],
    steps: [
      {
        title: "They come",
        body: "Venerunt autem et publicani ut baptizarentur: the tax collectors come to be baptized.",
        lines: [
          {
            form: "Venerunt",
            sound: "veh-NEH-roont",
            gloss: "they came"
          },
          {
            form: "autem",
            sound: "OW-tem",
            gloss: "but"
          },
          {
            form: "publicani",
            sound: "poo-bli-KAH-ni",
            gloss: "tax collectors"
          },
          {
            form: "ut",
            sound: "oot",
            gloss: "so that"
          },
          {
            form: "baptizarentur",
            sound: "bahp-ti-dzah-REN-toor",
            gloss: "they might be baptized"
          }
        ]
      },
      {
        title: "The limit",
        body: "Nihil amplius quam quod constitutum est vobis faciatis sets the boundary. Magister opens their question.",
        lines: [
          {
            form: "Nihil",
            sound: "NEE-hil",
            gloss: "nothing"
          },
          {
            form: "amplius",
            sound: "AHM-pli-oos",
            gloss: "more"
          },
          {
            form: "quam",
            sound: "kwahm",
            gloss: "than"
          },
          {
            form: "constitutum",
            sound: "kon-sti-TOO-toom",
            gloss: "appointed"
          },
          {
            form: "faciatis",
            sound: "fah-chee-AH-tis",
            gloss: "you should do"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does publicani mean?",
        answer: "Tax collectors"
      },
      {
        prompt: "What mood is faciatis?",
        answer: "Present subjunctive"
      },
      {
        prompt: "How much more than appointed are they to collect?",
        answer: "Nothing more (Nihil amplius)"
      }
    ]
  },
  {
    slug: "luke3-soldiers",
    title: "Soldiers ask their question",
    aim: "Learn that concutiatis is present subjunctive and contenti estote is imperative.",
    practices: [
      "Say Neminem concutiatis, hearing the soft c in concutiatis.",
      "Notice contenti estote, a plural command to be content."
    ],
    passage: {
      reference: "Luke 3:14",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A soldier's question",
        body: "The soldiers join the crowd's question. John answers with two prohibitions and one positive command. Their wages are to be enough."
      }
    ],
    steps: [
      {
        title: "The question",
        body: "Interrogabant introduces the soldiers' turn to ask. Their words echo the crowd before them.",
        lines: [
          {
            form: "Interrogabant",
            sound: "een-teh-ro-GAH-bahnt",
            gloss: "they were asking"
          },
          {
            form: "autem",
            sound: "OW-tehm",
            gloss: "but, moreover"
          },
          {
            form: "milites",
            sound: "MEE-lee-tehs",
            gloss: "soldiers"
          },
          {
            form: "Quid faciemus",
            sound: "kweed fah-CHEH-moos",
            gloss: "what shall we do"
          }
        ]
      },
      {
        title: "The command",
        body: "Neminem concutiatis forbids extortion; contenti estote commands contentment. The subjunctive gives the prohibition, the imperative the positive charge.",
        lines: [
          {
            form: "Neminem concutiatis",
            sound: "NEH-mee-nem kon-koo-TEE-ah-tees",
            gloss: "do not extort from anyone"
          },
          {
            form: "neque calumniam faciatis",
            sound: "NEH-kweh kah-LOOM-nee-ahm fah-chee-AH-tis",
            gloss: "nor make false accusation"
          },
          {
            form: "contenti estote",
            sound: "kon-TEHN-tee EHS-toh-teh",
            gloss: "be content"
          },
          {
            form: "stipendiis vestris",
            sound: "stee-PEHN-dee-ees VEHS-trees",
            gloss: "with your wages"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is concutiatis?",
        answer: "Present subjunctive, used for a prohibition."
      },
      {
        prompt: "What mood is estote?",
        answer: "Imperative, a plural command."
      },
      {
        prompt: "What are the soldiers told to be content with?",
        answer: "Their wages, stipendiis vestris."
      }
    ]
  },
  {
    slug: "luke3-expectation",
    title: "The people in expectation",
    aim: "Learn that esset is imperfect subjunctive in an indirect question.",
    practices: [
      "Say Existimante populo, keeping the soft c in the second.",
      "Notice ne forte ipse esset Christus, a hesitant indirect."
    ],
    passage: {
      reference: "Luke 3:15",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Hearts questioning",
        body: "The crowd is waiting and turning over a question in their hearts. John is the occasion, but the question is whether he is the Christ."
      }
    ],
    steps: [
      {
        title: "Waiting and wondering",
        body: "Existimante populo and cogitantibus omnibus set the scene with ablative absolutes. All are weighing the same thing inwardly.",
        lines: [
          {
            form: "Existimante autem populo",
            sound: "ehk-see-stee-MAHN-teh OW-tehm POH-poo-loh",
            gloss: "as the people were in expectation"
          },
          {
            form: "cogitantibus omnibus",
            sound: "koh-jee-TAHN-tee-boos OHM-nee-boos",
            gloss: "while all were thinking"
          },
          {
            form: "in cordibus suis",
            sound: "een KOR-dee-boos SOO-ees",
            gloss: "in their hearts"
          }
        ]
      },
      {
        title: "The question about John",
        body: "De Joanne names the subject of their thought. Esset, imperfect subjunctive, reports the question indirectly: whether he might be the Christ.",
        lines: [
          {
            form: "de Joanne",
            sound: "deh yoh-AHN-neh",
            gloss: "concerning John"
          },
          {
            form: "ne forte ipse esset",
            sound: "neh FOR-teh EEP-seh EHS-seht",
            gloss: "whether he might be"
          },
          {
            form: "Christus",
            sound: "KREE-stoos",
            gloss: "the Christ",
            href: "/lexicon/L0021"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is esset?",
        answer: "Imperfect subjunctive."
      },
      {
        prompt: "What does ne forte introduce here?",
        answer: "A hesitant indirect question, whether perhaps."
      },
      {
        prompt: "Where were they questioning?",
        answer: "In their hearts, in cordibus suis."
      }
    ]
  },
  {
    slug: "luke3-mightier-one",
    title: "One mightier is coming",
    aim: "Learn that baptizabit is future and fortior me compares the coming one to John.",
    practices: [
      "Say baptizabit, hearing the soft z sound of the second.",
      "Notice Spiritu Sancto, the Holy Spirit in the ablative."
    ],
    passage: {
      reference: "Luke 3:16",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Water and Spirit",
        body: "John contrasts his water baptism with the coming one's baptism. The mightier one will baptize in the Holy Spirit and fire."
      }
    ],
    steps: [
      {
        title: "John's answer",
        body: "Respondit Joannes dicens omnibus opens the reply to all. John first places his own baptism beside the coming one.",
        lines: [
          {
            form: "respondit Joannes",
            sound: "reh-SPON-deet yoh-AHN-nehs",
            gloss: "John answered"
          },
          {
            form: "Ego quidem aqua baptizo vos",
            sound: "EH-goh KWEE-dehm AH-kwah bahp-TEE-dzoh wohs",
            gloss: "I indeed baptize you with water",
            href: "/lexicon/L0025"
          },
          {
            form: "veniet autem fortior me",
            sound: "VEH-nee-eht OW-tehm FOR-tee-or meh",
            gloss: "but one mightier than I is coming"
          }
        ]
      },
      {
        title: "Spirit and fire",
        body: "Baptizabit is future: he will baptize. The phrase in Spiritu Sancto et igni names the Spirit and fire.",
        lines: [
          {
            form: "non sum dignus solvere",
            sound: "nohn soom DEE-nyoos SOL-veh-reh",
            gloss: "I am not worthy to untie"
          },
          {
            form: "corrigiam calceamentorum ejus",
            sound: "kor-REE-jahm kahl-tseh-ah-MEN-toh-room EH-yoos",
            gloss: "the strap of his sandals"
          },
          {
            form: "ipse vos baptizabit",
            sound: "EEP-seh wohs bahp-tee-DZAH-beet",
            gloss: "he will baptize you"
          },
          {
            form: "in Spiritu Sancto et igni",
            sound: "een SPEE-ree-too SAHNK-toh eht EEN-yee",
            gloss: "in the Holy Spirit and fire",
            href: "/lexicon/L0015"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is baptizabit?",
        answer: "Future."
      },
      {
        prompt: "What does fortior me mean?",
        answer: "Mightier than I."
      },
      {
        prompt: "In what will the coming one baptize?",
        answer: "In the Holy Spirit and fire."
      }
    ]
  },
  {
    slug: "luke3-winnowing-fork",
    title: "Fork, floor, and barn",
    aim: "Learn that purgabit and congregabit are future verbs.",
    practices: [
      "Say ventilabrum, keeping the stress on the third syllable.",
      "Notice paleas autem comburet, the chaff he will burn."
    ],
    passage: {
      reference: "Luke 3:17",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Threshing floor",
        body: "The image is harvest work: fork in hand, floor cleared, wheat stored. The chaff is left for unquenchable fire."
      }
    ],
    steps: [
      {
        title: "Fork in hand",
        body: "Cujus ventilabrum in manu ejus pictures the winnowing fork held ready. The work begins with clearing the floor.",
        lines: [
          {
            form: "cujus ventilabrum",
            sound: "KOO-yoos vehn-tee-LAH-broom",
            gloss: "whose winnowing fork"
          },
          {
            form: "in manu ejus",
            sound: "een MAH-noo EH-yoos",
            gloss: "in his hand"
          },
          {
            form: "purgabit aream suam",
            sound: "poor-GAH-beet ah-REH-ahm SOO-ahm",
            gloss: "he will clear his threshing floor"
          }
        ]
      },
      {
        title: "Wheat and chaff",
        body: "Congregabit gathers the wheat into the barn. Paleas autem comburet turns to the chaff and its unquenchable fire.",
        lines: [
          {
            form: "congregabit triticum",
            sound: "kon-greh-GAH-beet TREE-tee-koom",
            gloss: "he will gather the wheat"
          },
          {
            form: "in horreum suum",
            sound: "een hor-REH-oom SOO-oom",
            gloss: "into his barn"
          },
          {
            form: "paleas autem comburet",
            sound: "PAH-leh-ahs OW-tehm KOM-boo-reht",
            gloss: "but the chaff he will burn"
          },
          {
            form: "igni inextinguibili",
            sound: "EEN-yee een-ehk-steen-GWEE-bee-lee",
            gloss: "with unquenchable fire"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense are purgabit and congregabit?",
        answer: "Future."
      },
      {
        prompt: "What is ventilabrum?",
        answer: "A winnowing fork."
      },
      {
        prompt: "What happens to the chaff?",
        answer: "It is burned with unquenchable fire."
      }
    ]
  },
  {
    slug: "luke3-herod-locks-up-john",
    title: "Imperfect and main verb",
    aim: "exhortans is a present participle, evangelizabat is imperfect, and inclusit is the main aorist-like verb.",
    practices: [
      "Say evangelizabat and notice the imperfect ending -bat.",
      "Say inclusit and notice it carries the main action."
    ],
    passage: {
      reference: "Luke 3:18–20",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Two tenses",
        body: "The participle exhortans and the imperfect evangelizabat keep the preaching going. Then inclusit states the decisive act. Keep enim and autem in your reading, for they mark the flow."
      }
    ],
    steps: [
      {
        title: "Ongoing preaching",
        body: "The imperfect shows continuous action in the past. Here the preaching goes on before the people.",
        lines: [
          {
            form: "Multa",
            sound: "MOOL-tah",
            gloss: "many"
          },
          {
            form: "exhortans",
            sound: "ek-sor-TAHNS",
            gloss: "exhorting"
          },
          {
            form: "evangelizabat",
            sound: "eh-vahn-jeh-lee-DZAH-baht",
            gloss: "he was preaching good news"
          },
          {
            form: "populo",
            sound: "POH-poo-loh",
            gloss: "to the people"
          }
        ]
      },
      {
        title: "The decisive act",
        body: "The main verb inclusit reports a single completed act. It closes the sequence.",
        lines: [
          {
            form: "adjecit",
            sound: "ahd-YEH-cheet",
            gloss: "he added"
          },
          {
            form: "et",
            sound: "eht",
            gloss: "and"
          },
          {
            form: "hoc",
            sound: "ohk",
            gloss: "this"
          },
          {
            form: "inclusit",
            sound: "een-KLOO-seet",
            gloss: "he locked up"
          },
          {
            form: "Joannem",
            sound: "yoh-AHN-nehm",
            gloss: "John"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb is imperfect?",
        answer: "evangelizabat"
      },
      {
        prompt: "Which verb is the aorist-like main verb?",
        answer: "inclusit"
      },
      {
        prompt: "What does inclusit mean here?",
        answer: "he locked up"
      }
    ]
  },
  {
    slug: "luke3-baptized",
    title: "Ablative absolute",
    aim: "Learn the ablative absolute in Jesu baptizato and orante Jesu, and the cum clause in cum baptizaretur omnis populus.",
    practices: [
      "Say Jesu baptizato and notice the ablative pair.",
      "Say orante Jesu and notice the same construction."
    ],
    passage: {
      reference: "Luke 3:21",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Setting the scene",
        body: "An ablative absolute gives circumstances apart from the main clause. Here Jesu baptizato and orante Jesu are ablative absolutes; cum baptizaretur omnis populus is a cum clause. Together they frame the opening of heaven."
      }
    ],
    steps: [
      {
        title: "The people baptized",
        body: "The cum clause with the imperfect passive subjunctive sets the time. The main clause follows.",
        lines: [
          {
            form: "cum",
            sound: "koom",
            gloss: "when"
          },
          {
            form: "baptizaretur",
            sound: "bahp-tee-tsah-REH-toor",
            gloss: "he was being baptized"
          },
          {
            form: "omnis",
            sound: "OHM-nees",
            gloss: "all"
          },
          {
            form: "populus",
            sound: "POH-poo-loos",
            gloss: "the people"
          }
        ]
      },
      {
        title: "Jesus praying",
        body: "An ablative absolute joins Jesus to the prayer. Then the heaven is opened.",
        lines: [
          {
            form: "Jesu",
            sound: "YEH-soo",
            gloss: "Jesus"
          },
          {
            form: "baptizato",
            sound: "bahp-tee-DZAH-toh",
            gloss: "having been baptized"
          },
          {
            form: "orante",
            sound: "oh-RAHN-teh",
            gloss: "praying"
          },
          {
            form: "apertum",
            sound: "ah-PEHR-toom",
            gloss: "opened"
          },
          {
            form: "cælum",
            sound: "CHEH-loom",
            gloss: "heaven"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What construction is Jesu baptizato?",
        answer: "ablative absolute"
      },
      {
        prompt: "What does orante mean?",
        answer: "praying"
      },
      {
        prompt: "What was opened?",
        answer: "cælum, heaven"
      }
    ]
  },
  {
    slug: "luke3-spirit-and-voice",
    title: "Two verbs of arrival",
    aim: "Learn how descendit and facta est report the Spirit and the voice.",
    practices: [
      "Say descendit and notice the completed action.",
      "Say facta est and notice the passive pair."
    ],
    passage: {
      reference: "Luke 3:22",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Coming down, coming forth",
        body: "The Spirit descends in bodily form; the voice comes from heaven. Both verbs report a single event."
      }
    ],
    steps: [
      {
        title: "The Spirit descends",
        body: "descendit is a perfect reporting the descent. The comparison is like a dove.",
        lines: [
          {
            form: "descendit",
            sound: "deh-SHEN-deet",
            gloss: "descended"
          },
          {
            form: "Spiritus",
            sound: "SPEE-ree-toos",
            gloss: "Spirit",
            href: "/lexicon/L0015"
          },
          {
            form: "Sanctus",
            sound: "SAHNK-toos",
            gloss: "Holy",
            href: "/lexicon/L0033"
          },
          {
            form: "sicut",
            sound: "SEE-koot",
            gloss: "like"
          },
          {
            form: "columba",
            sound: "koh-LOOM-bah",
            gloss: "a dove"
          }
        ]
      },
      {
        title: "The voice from heaven",
        body: "facta est is a passive perfect: the voice was made, that is, came. It speaks from heaven.",
        lines: [
          {
            form: "vox",
            sound: "vohks",
            gloss: "a voice"
          },
          {
            form: "de",
            sound: "deh",
            gloss: "from"
          },
          {
            form: "cælo",
            sound: "CHEH-loh",
            gloss: "heaven"
          },
          {
            form: "facta",
            sound: "FAHK-tah",
            gloss: "made"
          },
          {
            form: "est",
            sound: "ehst",
            gloss: "was"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does descendit mean?",
        answer: "descended"
      },
      {
        prompt: "What does vox mean?",
        answer: "a voice"
      },
      {
        prompt: "From where did the voice come?",
        answer: "de cælo, from heaven"
      }
    ]
  },
  {
    slug: "luke3-genealogy",
    title: "The son-of chain",
    aim: "Learn that erat is imperfect and that the filius chain runs back to Adam, who was of God.",
    practices: [
      "Say erat and notice the imperfect of the opening.",
      "Say qui fuit and notice the repeated chain."
    ],
    passage: {
      reference: "Luke 3:23–38",
      href: "/word/read?book=Luke&chapter=3&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A long line",
        body: "The genealogy repeats qui fuit, linking each name to the next. The chain closes not with a man but with God."
      }
    ],
    steps: [
      {
        title: "The opening age",
        body: "erat is imperfect, describing Jesus' age as the account begins. The reckoning is as was supposed.",
        lines: [
          {
            form: "Jesus",
            sound: "YEH-soos",
            gloss: "Jesus"
          },
          {
            form: "erat",
            sound: "EH-raht",
            gloss: "was"
          },
          {
            form: "incipiens",
            sound: "een-CHEE-pee-ehns",
            gloss: "beginning"
          },
          {
            form: "quasi",
            sound: "KWAH-see",
            gloss: "about"
          },
          {
            form: "annorum",
            sound: "ahn-NOH-room",
            gloss: "of years"
          }
        ]
      },
      {
        title: "The repeated chain",
        body: "Each generation is joined by qui fuit, a fixed formula. The names run backward through the line.",
        lines: [
          {
            form: "qui",
            sound: "kwee",
            gloss: "who"
          },
          {
            form: "fuit",
            sound: "FOO-eet",
            gloss: "was"
          },
          {
            form: "Joseph",
            sound: "YOH-sehf",
            gloss: "Joseph"
          },
          {
            form: "qui",
            sound: "kwee",
            gloss: "who"
          },
          {
            form: "fuit",
            sound: "FOO-eet",
            gloss: "was"
          }
        ]
      },
      {
        title: "Back to God",
        body: "The chain ends with Adam, and the last link names God. The closing notice completes the line.",
        lines: [
          {
            form: "qui",
            sound: "kwee",
            gloss: "who"
          },
          {
            form: "fuit",
            sound: "FOO-eet",
            gloss: "was"
          },
          {
            form: "Adam",
            sound: "AH-dahm",
            gloss: "Adam"
          },
          {
            form: "qui",
            sound: "kwee",
            gloss: "who"
          },
          {
            form: "fuit",
            sound: "FOO-eet",
            gloss: "was"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is erat?",
        answer: "imperfect"
      },
      {
        prompt: "Which formula repeats through the genealogy?",
        answer: "qui fuit"
      },
      {
        prompt: "With whom does the chain end?",
        answer: "Adam, who was of God"
      }
    ]
  },
  {
    slug: "luke4-full-of-the-spirit",
    title: "Led by the Spirit",
    aim: "Learn that agebatur is an imperfect passive, 'he was being led'.",
    practices: [
      "Say agebatur aloud: ah-geh-BAH-toor.",
      "Notice plenus Spiritu Sancto, 'full of the Holy Spirit'."
    ],
    passage: {
      reference: "Luke 4:1",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Passive in progress",
        body: "The imperfect passive agebatur describes an ongoing leading. The Spirit is the agent, marked by a. Latin is a bridge, not the original."
      }
    ],
    steps: [
      {
        title: "Full of the Spirit",
        body: "Plenus takes the ablative Spiritu Sancto. Jesus returns from the Jordan already filled.",
        lines: [
          {
            form: "Jesus autem plenus Spiritu Sancto",
            sound: "YEH-soos OW-tem PLEH-noos SPEE-ree-too SAHNK-toh",
            gloss: "But Jesus, full of the Holy Spirit",
            href: "/lexicon/L0015"
          },
          {
            form: "regressus est a Jordane",
            sound: "reh-GREH-soos est ah yor-DAH-neh",
            gloss: "returned from the Jordan"
          }
        ]
      },
      {
        title: "Being led",
        body: "Agebatur is imperfect passive: the Spirit keeps leading him. The same a marks the agent here as with Jordane.",
        lines: [
          {
            form: "et agebatur a Spiritu",
            sound: "et ah-GHEH-bah-toor ah SPEE-ree-too",
            gloss: "and he was being led by the Spirit",
            href: "/lexicon/L0015"
          },
          {
            form: "in desertum",
            sound: "een deh-SEHR-toom",
            gloss: "into the wilderness"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense and voice is agebatur?",
        answer: "Imperfect passive, 'he was being led'."
      },
      {
        prompt: "Which case follows plenus here?",
        answer: "Ablative: Spiritu Sancto."
      },
      {
        prompt: "What does a Spiritu mark?",
        answer: "The agent, 'by the Spirit'."
      }
    ]
  },
  {
    slug: "luke4-tempted",
    title: "Tempted and Hungry",
    aim: "Learn that tentabatur is imperfect passive while manducavit is perfect.",
    practices: [
      "Say tentabatur: ten-tah-BAH-toor.",
      "Notice nihil manducavit, 'he ate nothing'."
    ],
    passage: {
      reference: "Luke 4:2",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Two tenses",
        body: "The imperfect tentabatur shows ongoing tempting; the perfect manducavit states a completed fact. Latin is a bridge, not the original."
      }
    ],
    steps: [
      {
        title: "Forty days of testing",
        body: "Diebus quadraginta sets the span. Tentabatur keeps the tempting in view as continuous.",
        lines: [
          {
            form: "diebus quadraginta",
            sound: "DEE-eh-boos kwah-drah-GHEN-tah",
            gloss: "for forty days"
          },
          {
            form: "et tentabatur a diabolo",
            sound: "et ten-tah-BAH-toor ah dee-AH-boh-loh",
            gloss: "and he was being tempted by the devil"
          }
        ]
      },
      {
        title: "Nothing eaten",
        body: "Manducavit is perfect: a completed act. Then esuriit reports the result, hunger.",
        lines: [
          {
            form: "Et nihil manducavit",
            sound: "et NEE-eel mahn-doo-KAH-veet",
            gloss: "And he ate nothing"
          },
          {
            form: "in diebus illis",
            sound: "een DEE-eh-boos EEL-lees",
            gloss: "in those days"
          },
          {
            form: "et consummatis illis esuriit",
            sound: "et kon-soom-MAH-tees EEL-lees eh-SOO-ree-eet",
            gloss: "and when they were ended, he was hungry"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What voice is tentabatur?",
        answer: "Passive, 'he was being tempted'."
      },
      {
        prompt: "What tense is manducavit?",
        answer: "Perfect, 'he ate'."
      },
      {
        prompt: "What does esuriit mean?",
        answer: "He was hungry."
      }
    ]
  },
  {
    slug: "luke4-stone-to-bread",
    title: "It Is Written",
    aim: "Learn that scriptum est is a perfect, 'it has been written'.",
    practices: [
      "Say Dixit: DEEK-seet.",
      "Notice Scriptum est, 'it is written'."
    ],
    passage: {
      reference: "Luke 4:3–4",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Perfect standing",
        body: "Scriptum est joins a perfect participle with est, a completed writing that still stands. Dixit is a simple perfect of saying. Latin is a bridge, not the original."
      }
    ],
    steps: [
      {
        title: "The devil speaks",
        body: "Dixit introduces the challenge. Dic is the imperative, 'command', aimed at the stone.",
        lines: [
          {
            form: "Dixit autem illi diabolus",
            sound: "DEEK-seet OW-tem EEL-lee dee-AH-boh-loos",
            gloss: "But the devil said to him"
          },
          {
            form: "dic lapidi huic ut panis fiat",
            sound: "deek LAH-pee-dee week oot PAH-nees FEE-aht",
            gloss: "command this stone to become bread"
          }
        ]
      },
      {
        title: "Jesus answers",
        body: "Respondit answers with Scripture. Scriptum est is perfect passive: it has been written and remains.",
        lines: [
          {
            form: "Et respondit ad illum Jesus",
            sound: "et reh-SPON-deet ahd EEL-loom YEH-soos",
            gloss: "And Jesus answered him"
          },
          {
            form: "Scriptum est",
            sound: "SKREEK-toom est",
            gloss: "It is written"
          },
          {
            form: "non in solo pane vivit homo",
            sound: "non een SOH-loh PAH-neh VEE-veet HOH-moh",
            gloss: "man does not live by bread alone",
            href: "/lexicon/L0037"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is Dixit?",
        answer: "Perfect, 'he said'."
      },
      {
        prompt: "What does Scriptum est literally say?",
        answer: "'It has been written'."
      },
      {
        prompt: "What mood is dic?",
        answer: "Imperative, 'command'."
      }
    ]
  },
  {
    slug: "luke4-kingdoms",
    title: "All the Kingdoms",
    aim: "Learn that adoraveris is a perfect subjunctive in a condition.",
    practices: [
      "Say ostendit: os-TEN-deet.",
      "Notice si adoraveris, 'if you will worship'."
    ],
    passage: {
      reference: "Luke 4:5–7",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Conditional worship",
        body: "Adoraveris is perfect subjunctive after si, a future condition. Ostendit and dixit are simple perfects. Latin is a bridge, not the original."
      }
    ],
    steps: [
      {
        title: "Shown the kingdoms",
        body: "Ostendit is perfect: he showed them all at once. Momento temporis marks the instant.",
        lines: [
          {
            form: "Et duxit illum diabolus in montem excelsum",
            sound: "et DOOK-seet EEL-loom dee-AH-boh-loos een MON-tem ek-SHEL-soom",
            gloss: "And the devil led him up a high mountain"
          },
          {
            form: "et ostendit illi omnia regna orbis terræ",
            sound: "et os-TEN-deet EEL-lee OM-nee-ah REH-nyah OR-bees TEHR-reh",
            gloss: "and showed him all the kingdoms of the world"
          },
          {
            form: "in momento temporis",
            sound: "een moh-MEN-toh TEM-poh-rees",
            gloss: "in a moment of time"
          }
        ]
      },
      {
        title: "The offer",
        body: "Ait and dabo press the offer. The condition si adoraveris uses the perfect subjunctive.",
        lines: [
          {
            form: "et ait illi",
            sound: "et AH-eet EEL-lee",
            gloss: "and he said to him"
          },
          {
            form: "Tibi dabo potestatem hanc universam",
            sound: "TEE-bee DAH-boh poh-tes-TAH-tem ahngk oo-nee-VEHR-sahm",
            gloss: "To you I will give all this authority"
          },
          {
            form: "Tu ergo si adoraveris coram me",
            sound: "too EHR-goh see ah-doh-RAH-veh-rees KOH-rahm meh",
            gloss: "You, then, if you will worship before me"
          },
          {
            form: "erunt tua omnia",
            sound: "EH-roont TOO-ah OM-nee-ah",
            gloss: "all will be yours"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ostendit?",
        answer: "Perfect, 'he showed'."
      },
      {
        prompt: "What mood is adoraveris?",
        answer: "Perfect subjunctive, after si."
      },
      {
        prompt: "What does dabo mean?",
        answer: "I will give."
      }
    ]
  },
  {
    slug: "luke4-worship-the-lord",
    title: "Written and to be worshiped",
    aim: "Learn that adorabis is future, so the command looks forward.",
    practices: [
      "Say Scriptum est and hear the written word standing.",
      "Say adorabis and notice the future ending -bis."
    ],
    passage: {
      reference: "Luke 4:8",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A future command",
        body: "Latin often uses the future for a command in Scripture. Adorabis is second person singular future. The same ending appears in servies, so both verbs point ahead."
      }
    ],
    steps: [
      {
        title: "The answer given",
        body: "Jesus answers the tempter with words already written. Respondens is a participle, and dixit carries the main action.",
        lines: [
          {
            form: "Et respondens Jesus",
            sound: "et re-SPON-dens YEH-soos",
            gloss: "and Jesus answering"
          },
          {
            form: "dixit illi",
            sound: "DEEK-seet EEL-lee",
            gloss: "said to him"
          }
        ]
      },
      {
        title: "The word written",
        body: "Scriptum est is the fixed formula for Scripture quoted. The quotation itself uses future verbs.",
        lines: [
          {
            form: "Scriptum est",
            sound: "SKREE-toom est",
            gloss: "it is written"
          },
          {
            form: "Dominum Deum tuum adorabis",
            sound: "DOH-mee-noom DEH-oom TOO-oom ah-doh-RAH-bees",
            gloss: "you shall worship the Lord your God",
            href: "/lexicon/L0019"
          },
          {
            form: "et illi soli servies",
            sound: "et EEL-lee SO-lee SER-vee-es",
            gloss: "and him only shall you serve"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is adorabis?",
        answer: "Future"
      },
      {
        prompt: "What does Scriptum est mean?",
        answer: "It is written"
      },
      {
        prompt: "Which word means 'only'?",
        answer: "soli"
      }
    ]
  },
  {
    slug: "luke4-pinnacle",
    title: "Thrown down and borne up",
    aim: "Learn that mitte is an imperative, a direct command.",
    practices: [
      "Say mitte te and hear the sharp command.",
      "Notice scriptum est again, now with enim added."
    ],
    passage: {
      reference: "Luke 4:9–11",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Command and quote",
        body: "Mitte is the singular imperative of the verb 'to send'. The devil quotes Scripture back, and Latin keeps enim, 'for', to mark the reason."
      }
    ],
    steps: [
      {
        title: "Set on the pinnacle",
        body: "Duxit and statuit are past actions, leading to the challenge. The place is named before the words are spoken.",
        lines: [
          {
            form: "Et duxit illum in Jerusalem",
            sound: "et DOOK-seet EEL-loom een ye-ROO-sa-lem",
            gloss: "and he led him into Jerusalem"
          },
          {
            form: "et statuit eum super pinnam templi",
            sound: "et STA-too-eet EH-oom SOO-per PEEN-nam TEM-plee",
            gloss: "and set him on the pinnacle of the temple"
          }
        ]
      },
      {
        title: "The command and the quote",
        body: "Mitte te hinc deorsum is a blunt imperative. Then Scripture is cited with enim, and the angels are promised.",
        lines: [
          {
            form: "mitte te hinc deorsum",
            sound: "MEET-teh teh heenk DEH-or-soom",
            gloss: "throw yourself down from here"
          },
          {
            form: "Scriptum est enim",
            sound: "SKREE-toom est EH-neem",
            gloss: "for it is written"
          },
          {
            form: "angelis suis mandavit de te",
            sound: "AN-geh-lees SOO-ees man-DAH-veet deh teh",
            gloss: "he commanded his angels concerning you"
          },
          {
            form: "in manibus tollent te",
            sound: "een MAH-nee-boos TOL-lent teh",
            gloss: "on their hands they will bear you up"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is mitte?",
        answer: "Imperative"
      },
      {
        prompt: "What does enim mean?",
        answer: "For"
      },
      {
        prompt: "Who will bear him up?",
        answer: "The angels, in their hands"
      }
    ]
  },
  {
    slug: "luke4-do-not-test",
    title: "It is said",
    aim: "Learn that dictum est is perfect, a completed saying.",
    practices: [
      "Say dictum est and hear the finished word.",
      "Say non tentabis and notice the future of prohibition."
    ],
    passage: {
      reference: "Luke 4:12",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Perfect passive",
        body: "Dictum est uses a perfect participle with est, so the saying stands as completed. Non tentabis is future, forbidding the act ahead."
      }
    ],
    steps: [
      {
        title: "Jesus answers",
        body: "Respondens and ait introduce the reply. The formula differs slightly from the earlier Scriptum est.",
        lines: [
          {
            form: "Et respondens Jesus ait illi",
            sound: "et re-SPON-dens YEH-soos ah-eet EEL-lee",
            gloss: "and Jesus answering said to him"
          }
        ]
      },
      {
        title: "The saying and the ban",
        body: "Dictum est is perfect passive, 'it has been said'. The quoted command forbids testing God.",
        lines: [
          {
            form: "Dictum est",
            sound: "DEEK-toom est",
            gloss: "it is said"
          },
          {
            form: "Non tentabis",
            sound: "non ten-TAH-bees",
            gloss: "you shall not put to the test"
          },
          {
            form: "Dominum Deum tuum",
            sound: "DOH-mee-noom DEH-oom TOO-oom",
            gloss: "the Lord your God",
            href: "/lexicon/L0019"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is dictum est?",
        answer: "Perfect"
      },
      {
        prompt: "What does non tentabis forbid?",
        answer: "Testing the Lord your God"
      },
      {
        prompt: "Which verb introduces Jesus' reply?",
        answer: "ait"
      }
    ]
  },
  {
    slug: "luke4-return-to-galilee",
    title: "Departed and returned",
    aim: "Learn that recessit and regressus est report completed departures and returns.",
    practices: [
      "Say recessit and hear the single past action.",
      "Say regressus est and notice the participle with est."
    ],
    passage: {
      reference: "Luke 4:13–15",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Two ways of past",
        body: "Recessit is a simple perfect verb. Regressus est pairs a perfect participle with est, another way to say a completed return."
      }
    ],
    steps: [
      {
        title: "The devil departs",
        body: "The temptation finished, the devil leaves for a time. Consummata agrees with tentatione.",
        lines: [
          {
            form: "Et consummata omni tentatione",
            sound: "et kon-soom-MAH-ta OM-nee ten-tah-tsee-O-neh",
            gloss: "and when every temptation was ended"
          },
          {
            form: "diabolus recessit ab illo",
            sound: "dee-AH-bo-loos reh-SHES-seet ab EEL-lo",
            gloss: "the devil departed from him"
          },
          {
            form: "usque ad tempus",
            sound: "OOS-kweh ad TEM-poos",
            gloss: "until an opportune time"
          }
        ]
      },
      {
        title: "Jesus returns and teaches",
        body: "Regressus est marks the return in the Spirit's power. Then docebat describes ongoing teaching.",
        lines: [
          {
            form: "Et regressus est Jesus in virtute Spiritus",
            sound: "et reh-GRES-soos est YEH-soos een veer-TOO-teh SPEE-ree-toos",
            gloss: "and Jesus returned in the power of the Spirit",
            href: "/lexicon/L0015"
          },
          {
            form: "in Galilæam",
            sound: "een ga-lee-LEH-am",
            gloss: "into Galilee"
          },
          {
            form: "et fama exiit per universam regionem de illo",
            sound: "et FAH-ma EK-see-eet per oo-nee-VER-sam reh-GEE-o-nem deh EEL-lo",
            gloss: "and a report went out through all the region about him"
          },
          {
            form: "Et ipse docebat in synagogis eorum",
            sound: "et EEP-seh do-CHEH-bat een see-NAH-go-jees eh-OH-room",
            gloss: "and he was teaching in their synagogues"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does recessit mean here?",
        answer: "He departed"
      },
      {
        prompt: "How is regressus est formed?",
        answer: "Perfect participle with est"
      },
      {
        prompt: "Where did Jesus return?",
        answer: "Into Galilee"
      }
    ]
  },
  {
    slug: "luke4-nazareth-scroll",
    title: "He Came and Stood to Read",
    aim: "Notice the perfect passive traditus est, 'was handed over,' beside the simple pasts venit, intravit, surrexit.",
    practices: [
      "Say venit and intravit aloud, then surrexit.",
      "Notice traditus est: two words, one passive event."
    ],
    passage: {
      reference: "Luke 4:16–17",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "A bridge, not the original",
        body: "Latin here renders a Greek account. The perfect passive traditus est names the handing over of the scroll as something done to him. Keep enim and autem in your reading; neither is filler."
      }
    ],
    steps: [
      {
        title: "Coming and entering",
        body: "The narrative moves by simple past verbs. venit names his arrival; intravit, his going in, follows the custom named in secundum consuetudinem suam.",
        lines: [
          {
            form: "Et venit Nazareth",
            sound: "et VEH-nit NAH-za-ret",
            gloss: "and he came to Nazareth"
          },
          {
            form: "et intravit secundum consuetudinem suam",
            sound: "et in-TRAH-vit se-KOON-doom kon-sweh-TOO-dee-nem SOO-ahm",
            gloss: "and he entered according to his custom"
          },
          {
            form: "in synagogam",
            sound: "een see-nah-GOH-gahm",
            gloss: "into the synagogue"
          },
          {
            form: "et surrexit legere",
            sound: "et soor-REH-ksit LEH-jeh-reh",
            gloss: "and he stood up to read"
          }
        ]
      },
      {
        title: "The scroll handed over",
        body: "Here the verb is a perfect passive: traditus est, 'was handed over.' The thing handed over is liber Isaiæ prophetæ, the book of the prophet Isaiah.",
        lines: [
          {
            form: "Et traditus est illi liber Isaiæ prophetæ",
            sound: "et trah-DEE-toos est EEL-lee LEE-ber ee-ZAH-ee-eh pro-FEH-teh",
            gloss: "and the book of Isaiah the prophet was handed to him"
          },
          {
            form: "Et ut revolvit librum",
            sound: "et oot re-VOL-vit LEE-broom",
            gloss: "and when he unrolled the book"
          },
          {
            form: "invenit locum ubi scriptum erat",
            sound: "in-VEH-nit LOH-koom OO-bee SKREEP-toom EH-raht",
            gloss: "he found the place where it was written"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which two-word phrase means 'was handed over'?",
        answer: "traditus est"
      },
      {
        prompt: "What does surrexit describe him doing?",
        answer: "standing up"
      },
      {
        prompt: "Whose book is handed to him?",
        answer: "the prophet Isaiah's"
      }
    ]
  },
  {
    slug: "luke4-anointed",
    title: "Anointed and Sent",
    aim: "Learn that unxit and misit are finite verbs, while evangelizare, praedicare, sanare, and dimittere are infinitives.",
    practices: [
      "Say unxit and misit, then say the infinitives prædicare and.",
      "Notice how prædicare follows misit me without a new subject."
    ],
    passage: {
      reference: "Luke 4:18–19",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Verbs in a row",
        body: "Latin often strings an infinitive after a finite verb. Here misit me is completed by prædicare and dimittere. The finite verb carries the person; the infinitive names the action."
      }
    ],
    steps: [
      {
        title: "The Spirit upon me",
        body: "The sentence opens with Spiritus Domini super me. The reason follows in propter quod unxit me: the Lord anointed him.",
        lines: [
          {
            form: "Spiritus Domini super me",
            sound: "SPEE-ree-toos DOH-mee-nee SOO-per meh",
            gloss: "the Spirit of the Lord upon me",
            href: "/lexicon/L0015"
          },
          {
            form: "propter quod unxit me",
            sound: "PROP-ter kwod OONK-seet meh",
            gloss: "because he anointed me"
          },
          {
            form: "evangelizare pauperibus",
            sound: "eh-van-geh-lee-DZAH-reh POW-peh-ree-bees",
            gloss: "to proclaim good news to the poor"
          }
        ]
      },
      {
        title: "Sent to proclaim",
        body: "Misit me introduces the mission, and the infinitives tell what it is. Prædicare and dimittere both depend on the sending.",
        lines: [
          {
            form: "misit me",
            sound: "MEE-seet meh",
            gloss: "he sent me"
          },
          {
            form: "prædicare captivis remissionem",
            sound: "preh-dee-KAH-reh kap-TEE-vees reh-mee-SEE-oh-nem",
            gloss: "to proclaim release to captives"
          },
          {
            form: "dimittere confractos in remissionem",
            sound: "dee-MEET-teh-reh kon-FRAHK-tohs een reh-mee-SEE-oh-nem",
            gloss: "to set the broken free"
          },
          {
            form: "prædicare annum Domini acceptum",
            sound: "preh-dee-KAH-reh AHN-noom DOH-mee-nee ahk-CHEP-toom",
            gloss: "to proclaim the acceptable year of the Lord",
            href: "/lexicon/L0019"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word is the finite verb in propter quod unxit me?",
        answer: "unxit"
      },
      {
        prompt: "What kind of verb is prædicare?",
        answer: "an infinitive"
      },
      {
        prompt: "Which finite verb governs dimittere?",
        answer: "misit"
      }
    ]
  },
  {
    slug: "luke4-eyes-fixed",
    title: "All Eyes on Him",
    aim: "Notice the imperfect mirabantur, 'they kept marveling,' beside the perfect reddit and the pluperfect subjunctive plicuisset.",
    practices: [
      "Say mirabantur, then dicebant.",
      "Notice erant intendentes: eyes 'were fixed.'"
    ],
    passage: {
      reference: "Luke 4:20–22",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Ongoing action",
        body: "The imperfect mirabantur and dicebant describe what the crowd kept doing. The perfects reddit and sedit, and the pluperfect subjunctive plicuisset, report single completed acts. Keep autem in your reading."
      }
    ],
    steps: [
      {
        title: "Rolled, returned, sat",
        body: "Three verbs mark the finished actions. cum plicuisset is pluperfect subjunctive and sets the time; reddit and sedit are perfect.",
        lines: [
          {
            form: "Et cum plicuisset librum",
            sound: "et koom plee-KWEE-set LEE-broom",
            gloss: "and when he had rolled up the book"
          },
          {
            form: "reddit ministro et sedit",
            sound: "RED-deet mee-NEES-troh et SEH-deet",
            gloss: "he gave it back to the attendant and sat down"
          },
          {
            form: "oculi erant intendentes in eum",
            sound: "OH-koo-lee EH-rahnt in-ten-DEN-tes een EH-oom",
            gloss: "the eyes were fixed on him"
          }
        ]
      },
      {
        title: "They kept marveling",
        body: "mirabantur and dicebant are imperfect: repeated or ongoing. Cœpit autem dicere introduces his words.",
        lines: [
          {
            form: "Cœpit autem dicere ad illos",
            sound: "CHEH-pit OW-tem DEE-cheh-reh ahd EEL-lohs",
            gloss: "but he began to say to them"
          },
          {
            form: "hodie impleta est hæc scriptura",
            sound: "HOH-dee-eh im-PLEH-tah est ehk skreep-TOO-rah",
            gloss: "today this Scripture has been fulfilled"
          },
          {
            form: "et mirabantur in verbis gratiæ",
            sound: "et mee-rah-BAHN-toor een VER-bees GRAH-tsee-eh",
            gloss: "and they kept marveling at the words of grace",
            href: "/lexicon/L0003"
          },
          {
            form: "et dicebant Nonne hic est filius Joseph",
            sound: "et dee-CHEH-bahnt NON-neh heek est FEE-lee-oos YOH-sef",
            gloss: "and they kept saying, is this not Joseph's son",
            href: "/lexicon/L0032"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb means 'they kept marveling'?",
        answer: "mirabantur"
      },
      {
        prompt: "What did he do with the book before sitting?",
        answer: "rolled it up and gave it back"
      },
      {
        prompt: "What tense is dicebant?",
        answer: "imperfect"
      }
    ]
  },
  {
    slug: "luke4-physician",
    title: "Physician, Heal Yourself",
    aim: "Notice the vocative Medice and the imperative fac, a command addressed to one person.",
    practices: [
      "Say Medice, then fac.",
      "Notice acceptus est: 'is acceptable.'"
    ],
    passage: {
      reference: "Luke 4:23–24",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Addressing and commanding",
        body: "Medice is vocative, the form used to address the physician. fac is a singular imperative, telling that one hearer to act. Keep autem in your reading."
      }
    ],
    steps: [
      {
        title: "The proverb quoted",
        body: "The crowd's saying is put in their mouths with dicetis. Medice addresses the physician; cura and fac are commands.",
        lines: [
          {
            form: "Utique dicetis mihi hanc similitudinem",
            sound: "oo-TEE-kweh dee-CHEH-tees MEE-hee hahnk see-mee-lee-TOO-dee-nem",
            gloss: "you will surely say to me this proverb"
          },
          {
            form: "Medice cura teipsum",
            sound: "MEH-dee-cheh KOO-rah teh-EEP-soom",
            gloss: "physician, heal yourself"
          },
          {
            form: "fac et hic in patria tua",
            sound: "fahk et heek een PAH-tree-ah TOO-ah",
            gloss: "do also here in your hometown"
          }
        ]
      },
      {
        title: "No prophet accepted",
        body: "Ait autem introduces his reply. acceptus est is a perfect passive: 'is acceptable.'",
        lines: [
          {
            form: "Ait autem Amen dico vobis",
            sound: "ah-eet OW-tem AH-men DEE-koh VOH-bees",
            gloss: "but he said, amen I say to you"
          },
          {
            form: "quia nemo propheta acceptus est",
            sound: "KWEE-ah NEH-moh pro-FEH-tah ahk-CHEP-toos est",
            gloss: "that no prophet is acceptable"
          },
          {
            form: "in patria sua",
            sound: "een PAH-tree-ah SOO-ah",
            gloss: "in his hometown"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word addresses the physician?",
        answer: "Medice"
      },
      {
        prompt: "What kind of verb is fac?",
        answer: "an imperative"
      },
      {
        prompt: "What does acceptus est mean?",
        answer: "is acceptable"
      }
    ]
  },
  {
    slug: "luke4-widow-and-naaman",
    title: "Shut up and sent",
    aim: "Learn the passive perfect clausum est and missus est.",
    practices: [
      "Say clausum est cælum, noticing the perfect passive.",
      "Say missus est Elias, hearing the same passive shape."
    ],
    passage: {
      reference: "Luke 4:25–27",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Passive perfect",
        body: "The perfect passive joins a participle to a form of esse. Here clausum est and missus est both report a completed act. Watch the participle agree with its subject."
      }
    ],
    steps: [
      {
        title: "The heavens shut",
        body: "The heavens are the subject of a passive perfect. The time phrase follows in the ablative.",
        lines: [
          {
            form: "clausum est",
            sound: "KLAH-soom est",
            gloss: "was shut"
          },
          {
            form: "cælum",
            sound: "CHEH-loom",
            gloss: "heaven"
          },
          {
            form: "annis tribus et mensibus sex",
            sound: "AHN-nees TREE-boos et MEN-see-boos seks",
            gloss: "three years and six months"
          }
        ]
      },
      {
        title: "Elijah sent",
        body: "The same passive shape appears again, now with a person as subject. Note the limiting nisi.",
        lines: [
          {
            form: "missus est Elias",
            sound: "MEES-soos est EH-lee-ahs",
            gloss: "Elijah was sent"
          },
          {
            form: "ad nullam illarum",
            sound: "ahd NOOL-lahm eel-LAH-room",
            gloss: "to none of them"
          },
          {
            form: "nisi in Sarepta",
            sound: "NEE-see een sah-REP-tah",
            gloss: "except to Zarephath"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense and voice is clausum est?",
        answer: "Perfect passive"
      },
      {
        prompt: "What does missus est mean here?",
        answer: "was sent"
      },
      {
        prompt: "Which word limits the sending to one place?",
        answer: "nisi"
      }
    ]
  },
  {
    slug: "luke4-passed-through",
    title: "Filled and passing",
    aim: "Notice the passive repleti sunt and the present participle transiens.",
    practices: [
      "Say repleti sunt omnes ira, hearing the passive perfect.",
      "Say transiens per medium illorum, noticing the participle."
    ],
    passage: {
      reference: "Luke 4:28–30",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Two verb shapes",
        body: "Repleti sunt is a perfect passive, reporting what happened to the crowd. Transiens is a present participle, describing Jesus as he goes. The two shapes sit close together in this scene."
      }
    ],
    steps: [
      {
        title: "Filled with wrath",
        body: "The crowd is the subject of a passive perfect. The feeling is expressed in the ablative.",
        lines: [
          {
            form: "repleti sunt",
            sound: "reh-PLEH-tee soont",
            gloss: "were filled"
          },
          {
            form: "omnes in synagoga",
            sound: "OM-nes een see-NAH-goh-gah",
            gloss: "all in the synagogue"
          },
          {
            form: "ira",
            sound: "EE-rah",
            gloss: "with wrath"
          }
        ]
      },
      {
        title: "Passing through",
        body: "A present participle marks the action as he goes. The pronoun autem keeps the contrast.",
        lines: [
          {
            form: "Ipse autem transiens",
            sound: "EEP-seh OW-tem trahn-SEE-ens",
            gloss: "but he, passing"
          },
          {
            form: "per medium illorum",
            sound: "per MEH-dee-oom eel-LOH-room",
            gloss: "through their midst"
          },
          {
            form: "ibat",
            sound: "EE-baht",
            gloss: "was going"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does repleti sunt mean?",
        answer: "were filled"
      },
      {
        prompt: "What kind of word is transiens?",
        answer: "A present participle"
      },
      {
        prompt: "What does ibat mean?",
        answer: "was going"
      }
    ]
  },
  {
    slug: "luke4-capernaum",
    title: "Teaching on the Sabbath",
    aim: "See the imperfect docebat and stupebant for ongoing action.",
    practices: [
      "Say docebat illos sabbatis, hearing the imperfect.",
      "Say stupebant in doctrina ejus, noticing the same imperfect."
    ],
    passage: {
      reference: "Luke 4:31–32",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Imperfect ongoing",
        body: "The imperfect marks action in progress, not a single act. Docebat and stupebant both describe what was going on. The perfect descendit stands first as a single event."
      }
    ],
    steps: [
      {
        title: "Down to Capernaum",
        body: "A perfect verb reports the journey as one act. The town is named in apposition.",
        lines: [
          {
            form: "descendit in Capharnaum",
            sound: "deh-SHEN-deet een kah-FAR-nowm",
            gloss: "he went down to Capernaum"
          },
          {
            form: "civitatem Galilææ",
            sound: "chee-vee-TAH-tem gah-lee-LEH-eh",
            gloss: "a city of Galilee"
          },
          {
            form: "ibique docebat illos",
            sound: "EE-bee-kweh doh-CHEH-baht EEL-lohs",
            gloss: "and there he was teaching them"
          }
        ]
      },
      {
        title: "Astonished",
        body: "The crowd's reaction is also imperfect, ongoing. The reason is given with quia.",
        lines: [
          {
            form: "stupebant",
            sound: "stoo-PEH-bahnt",
            gloss: "they were astonished"
          },
          {
            form: "in doctrina ejus",
            sound: "een dok-TREE-nah EH-yoos",
            gloss: "at his teaching"
          },
          {
            form: "quia in potestate erat sermo ipsius",
            sound: "KWEE-ah een poh-teh-STAH-teh EH-raht SER-moh EEP-see-oos",
            gloss: "for his word was in authority",
            href: "/lexicon/L0039"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does docebat mean?",
        answer: "he was teaching"
      },
      {
        prompt: "What does stupebant mean?",
        answer: "they were astonished"
      },
      {
        prompt: "Which verb is a single completed act?",
        answer: "descendit"
      }
    ]
  },
  {
    slug: "luke4-unclean-spirit",
    title: "Cried out and rebuked",
    aim: "Notice the perfects exclamavit, increpavit, and exivit.",
    practices: [
      "Say exclamavit voce magna, hearing the perfect.",
      "Say increpavit illum Jesus, noticing the same perfect."
    ],
    passage: {
      reference: "Luke 4:33–37",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Perfect endings",
        body: "These three verbs are perfects, reporting completed acts in sequence. Exclamavit and increpavit share the -avit ending. Exivit shows the same perfect sense with a different stem."
      }
    ],
    steps: [
      {
        title: "The cry",
        body: "The man in the synagogue cries out. The perfect reports the single act.",
        lines: [
          {
            form: "exclamavit voce magna",
            sound: "ek-sklah-MAH-veet VOH-cheh MAH-nyah",
            gloss: "he cried out with a loud voice"
          },
          {
            form: "homo habens dæmonium immundum",
            sound: "HOH-moh HAH-bens DEH-moh-nee-oom eem-MOON-doom",
            gloss: "a man having an unclean demon",
            href: "/lexicon/L0037"
          },
          {
            form: "Sanctus Dei",
            sound: "SAHNK-toos DEH-ee",
            gloss: "the Holy One of God",
            href: "/lexicon/L0033"
          }
        ]
      },
      {
        title: "The rebuke and the exit",
        body: "Jesus rebukes, then the spirit goes out. Both are perfects.",
        lines: [
          {
            form: "increpavit illum Jesus",
            sound: "een-kreh-PAH-veet EEL-loom YEH-soos",
            gloss: "Jesus rebuked him"
          },
          {
            form: "Obmutesce et exi",
            sound: "ob-moo-TESH-sheh et EK-see",
            gloss: "be silent and come out"
          },
          {
            form: "exiit ab illo",
            sound: "EK-see-eet ahb EEL-loh",
            gloss: "he came out of him"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does exclamavit mean?",
        answer: "he cried out"
      },
      {
        prompt: "What does increpavit mean?",
        answer: "he rebuked"
      },
      {
        prompt: "What does exiit mean?",
        answer: "he came out"
      }
    ]
  },
  {
    slug: "luke4-simons-mother-in-law",
    title: "The fever rebuked",
    aim: "Notice the present participle surgens, the verb increpavit, and the matching surrexit-like surgens that answers it.",
    practices: [
      "Say Surgens autem Jesus, keeping the soft g in synagoga.",
      "Notice how surgens at the start and surgens near the end."
    ],
    passage: {
      reference: "Luke 4:38–39",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "One healing, two risings",
        body: "The same participle opens and closes the scene. First Jesus rises from the synagogue; then the healed woman rises to serve. Luke pairs the two with one word."
      }
    ],
    steps: [
      {
        title: "He leaves and enters",
        body: "Surgens is a present participle joined to the main verb introivit. It describes Jesus getting up before he enters the house.",
        lines: [
          {
            form: "Surgens",
            sound: "SOOR-jens",
            gloss: "rising"
          },
          {
            form: "autem",
            sound: "OW-tem",
            gloss: "but, however"
          },
          {
            form: "introivit",
            sound: "in-tro-VEE-vit",
            gloss: "he entered"
          },
          {
            form: "in domum Simonis",
            sound: "in DOH-moom see-MOH-nees",
            gloss: "into Simon's house"
          }
        ]
      },
      {
        title: "She rises and serves",
        body: "After the fever is rebuked, the participle surgens returns, now of the woman. The imperfect ministrabat shows her service continuing.",
        lines: [
          {
            form: "imperavit febri",
            sound: "eem-peh-RAH-veet FEH-bree",
            gloss: "he rebuked the fever"
          },
          {
            form: "et dimisit illam",
            sound: "et dee-MEE-seet EEL-lahm",
            gloss: "and it left her"
          },
          {
            form: "continuo surgens",
            sound: "kon-TEE-noo-oh SOOR-jens",
            gloss: "rising at once"
          },
          {
            form: "ministrabat illis",
            sound: "mee-nee-STRAH-bat EEL-lees",
            gloss: "she was serving them"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does surgens mean here?",
        answer: "rising"
      },
      {
        prompt: "Which verb means 'he rebuked'?",
        answer: "imperavit"
      },
      {
        prompt: "What does ministrabat describe?",
        answer: "her serving them"
      }
    ]
  },
  {
    slug: "luke4-other-towns",
    title: "Hands, demons, and the purpose",
    aim: "Notice the present participle imponens with manus, the imperfect exibant, and the perfect dixit-like ait.",
    practices: [
      "Say imponens manus, keeping the stress on the second.",
      "Notice that exibant is imperfect, describing demons coming."
    ],
    passage: {
      reference: "Luke 4:40–44",
      href: "/word/read?book=Luke&chapter=4&translation=VUL"
    },
    status: "ready",
    notes: [
      {
        title: "Why he was sent",
        body: "The crowds try to keep him, but he names his purpose: to preach the kingdom to other towns. The imperfects show repeated action before this decisive word."
      }
    ],
    steps: [
      {
        title: "He lays hands on each",
        body: "Imponens is a present participle attached to curabat. The participle names the action accompanying the healing.",
        lines: [
          {
            form: "singulis manus imponens",
            sound: "SEEN-goo-lees MAH-noos eem-POH-nens",
            gloss: "laying hands on each one"
          },
          {
            form: "curabat eos",
            sound: "koo-RAH-bat EH-ohs",
            gloss: "he was healing them"
          },
          {
            form: "Cum autem sol occidisset",
            sound: "koom OW-tem sol ok-see-DEES-set",
            gloss: "when the sun had set"
          }
        ]
      },
      {
        title: "Demons come out",
        body: "Exibant is imperfect, so the coming out is pictured as ongoing. The participle dicentia gives their cry.",
        lines: [
          {
            form: "Exibant autem dæmonia",
            sound: "ek-SEE-bant OW-tem DEH-moh-nee-ah",
            gloss: "demons were coming out"
          },
          {
            form: "a multis clamantia",
            sound: "ah MOOL-tees klah-MAN-tee-ah",
            gloss: "from many, crying out"
          },
          {
            form: "tu es Filius Dei",
            sound: "too es FEE-lee-oos DEH-ee",
            gloss: "you are the Son of God",
            href: "/lexicon/L0032"
          },
          {
            form: "increpans non sinebat ea loqui",
            sound: "een-KREH-pans non see-NEH-bat EH-ah LOH-kwee",
            gloss: "rebuking, he was not allowing them to speak"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does imponens describe?",
        answer: "laying hands"
      },
      {
        prompt: "Which verb is imperfect, 'they were coming out'?",
        answer: "Exibant"
      },
      {
        prompt: "What does oportet me evangelizare mean?",
        answer: "I must preach good news"
      }
    ]
  },
]
