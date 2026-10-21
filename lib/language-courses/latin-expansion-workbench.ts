import type { CourseLesson } from './types'

export const latinExpansionWorkbenchLessons: CourseLesson[] = [
  {
    slug: "wb-mat-5-spiritu",
    title: "The case of spiritu",
    aim: "Ask the case of spiritu in the first Beatitude.",
    practices: [
      "Matthew 5:3",
      "What case is spiritu, and what does it tell you about the poor?"
    ],
    passage: {
      reference: "Matthew 5:3",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "The ablative of respect",
        body: "In pauperes spiritu the noun spiritus stands in the ablative, and it names the respect in which the poor are called blessed: poor in spirit, not poor in goods. Latin often uses a bare ablative, without a preposition, to say in what respect a thing is so. Beati agrees with pauperes, the subject, while spiritu is a separate noun in the ablative. Compare the English idiom poor in spirit, which renders the same construction. The genitive ipsorum in the second half is a possessive genitive: the kingdom belongs to them."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the verse slowly and answer the question from the text itself.",
        lines: [
          {
            form: "pauperes spiritu",
            sound: "POW-peh-rehs SPEE-ree-too",
            gloss: "poor in spirit",
            note: "spiritu is ablative of respect; pauperes is the adjective."
          },
          {
            form: "Beati",
            sound: "beh-AH-tsee",
            gloss: "blessed",
            note: "nominative plural, agreeing with pauperes."
          },
          {
            form: "regnum cælorum",
            sound: "REH-nyoom CHEH-loh-room",
            gloss: "the kingdom of heaven",
            note: "cælorum is genitive plural."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is spiritu, and what does it tell you about the poor?",
        answer: "It is ablative, used without a preposition to name the respect in which the poor are blessed: poor in spirit. The poverty is not of goods but of spirit."
      }
    ]
  },
  {
    slug: "wb-mat-5-terrae",
    title: "The case of terræ",
    aim: "Ask the case of terræ in sal terræ.",
    practices: [
      "Matthew 5:13",
      "What case is terræ, and what does it add to sal?"
    ],
    passage: {
      reference: "Matthew 5:13",
      href: "/word/read?book=Matthew&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "The genitive of relation",
        body: "In sal terræ the noun terra stands in the genitive after sal. The genitive here is not a simple possessive; it names the earth as the sphere the salt is for, the salt that preserves the earth. Grammarians call this a genitive of relation or description. The same verse supplies a second point: salietur is future passive of the verb salio, and valet governs ad nihilum, a phrase in the accusative with ad expressing purpose or result. Note also mittatur and conculcetur, present subjunctive passives in the nisi ut clause."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the verse slowly and answer the question from the text itself.",
        lines: [
          {
            form: "sal terræ",
            sound: "sahl TEHR-reh",
            gloss: "the salt of the earth",
            note: "terræ is genitive singular after sal."
          },
          {
            form: "in quo salietur",
            sound: "een kwoh sah-lee-EH-toor",
            gloss: "wherewith shall it be salted?",
            note: "future passive indicative, third person singular."
          },
          {
            form: "ad nihilum valet",
            sound: "ahd nee-KEE-loom VAH-leht",
            gloss: "it is good for nothing",
            note: "ad nihilum is accusative with ad."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is terræ, and what does it add to sal?",
        answer: "It is genitive singular, dependent on sal. It defines the salt as the earth's salt, the salt that preserves the earth, not salt that merely belongs to it as property."
      }
    ]
  },
  {
    slug: "wb-mat-6-sanctificetur",
    title: "The mood of sanctificetur",
    aim: "Ask the mood of sanctificetur in the Our Father.",
    practices: [
      "Matthew 6:9",
      "What mood is sanctificetur, and what kind of petition is it?"
    ],
    passage: {
      reference: "Matthew 6:9",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "The jussive subjunctive",
        body: "Sanctificetur is a present passive subjunctive, third person singular, of sanctifico. In the Lord's Prayer it does not state a fact but asks that something be done: may your name be hallowed. Latin uses the subjunctive in the third person for such petitions and wishes, sometimes called the jussive or optative subjunctive. The passive form shows that the name is the thing hallowed, not the one hallowing. The same mood recurs in the petitions that follow in the prayer. Note that the verse opens with orabitis, future indicative used as a command."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the verse slowly and answer the question from the text itself.",
        lines: [
          {
            form: "sanctificetur",
            sound: "sahnk-tee-fee-CHEH-toor",
            gloss: "may it be hallowed",
            note: "present passive subjunctive, third person singular."
          },
          {
            form: "nomen tuum",
            sound: "NOH-mehn TOO-oom",
            gloss: "your name",
            note: "nomen is neuter; tuum agrees with it."
          },
          {
            form: "Pater noster",
            sound: "PAH-tehr NOHS-tehr",
            gloss: "our Father",
            note: "vocative Pater with the possessive adjective noster."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is sanctificetur, and what kind of petition is it?",
        answer: "It is present passive subjunctive, third person singular. It is a jussive or optative petition: may your name be hallowed, asking that the hallowing be done rather than stating that it is."
      }
    ]
  },
  {
    slug: "wb-mat-6-panem",
    title: "The case of panem",
    aim: "Ask the case of panem in the bread petition.",
    practices: [
      "Matthew 6:11",
      "What case is panem, and which verb governs it?"
    ],
    passage: {
      reference: "Matthew 6:11",
      href: "/word/read?book=Matthew&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "The accusative object of da",
        body: "Panem is accusative singular of panis, bread. It is the direct object of the imperative da, give, which takes an accusative of the thing given. Nostrum and supersubstantialem agree with panem in case, number, and gender, so the whole phrase Panem nostrum supersubstantialem stands as one accusative unit before the verb. Nobis is dative, the persons to whom the bread is given. The Vulgate's supersubstantialem renders a Greek word for which the older Latin tradition also had quotidianum, daily; the Vulgate keeps supersubstantialem here."
      }
    ],
    steps: [
      {
        title: "Find the governing verb",
        body: "Locate the imperative that the accusative depends on.",
        lines: [
          {
            form: "Panem",
            sound: "PAH-nem",
            gloss: "Bread",
            note: "Accusative singular of panis; the ending -em marks the case."
          },
          {
            form: "da",
            sound: "dah",
            gloss: "give",
            note: "Second person singular imperative of do, dare; governs the accusative."
          },
          {
            form: "nobis",
            sound: "NOH-bees",
            gloss: "to us",
            note: "Dative plural of the pronoun nos; the recipients."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is panem, and which verb governs it?",
        answer: "Panem is accusative singular, the direct object of the imperative da, give."
      }
    ]
  },
  {
    slug: "wb-mat-16-petram",
    title: "The case of petram",
    aim: "Ask the case of petram after super.",
    practices: [
      "Matthew 16:18",
      "What case is petram, and why?"
    ],
    passage: {
      reference: "Matthew 16:18",
      href: "/word/read?book=Matthew&chapter=16&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Accusative after super",
        body: "Petram is accusative singular of petra, rock. The preposition super here takes the accusative, and with a verb of building it means upon or on. Hanc is the accusative singular feminine demonstrative agreeing with petram, so the phrase super hanc petram means upon this rock. The accusative after super commonly expresses place over or onto which something is placed; the ablative after super would express position already above. Here the building is set upon the rock, and the accusative is used. Ædificabo is future active indicative, first person singular."
      }
    ],
    steps: [
      {
        title: "Identify the preposition and its case",
        body: "Super governs the following noun; note which case it takes.",
        lines: [
          {
            form: "super",
            sound: "SOO-per",
            gloss: "upon",
            note: "Preposition; here construed with the accusative."
          },
          {
            form: "hanc petram",
            sound: "ahnk PEH-tram",
            gloss: "this rock",
            note: "Both accusative singular feminine; hanc agrees with petram."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is petram, and why?",
        answer: "Petram is accusative singular because the preposition super here takes the accusative, expressing that upon which the building is set."
      }
    ]
  },
  {
    slug: "wb-mat-26-transeat",
    title: "The mood of transeat",
    aim: "Ask the mood of transeat in the prayer at Gethsemane.",
    practices: [
      "Matthew 26:39",
      "What mood is transeat, and what condition stands before it?"
    ],
    passage: {
      reference: "Matthew 26:39",
      href: "/word/read?book=Matthew&chapter=26&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Subjunctive in a wish under a condition",
        body: "Transeat is third person singular present active subjunctive of transeo, pass by. It is not a statement of fact but a wish or petition: may this cup pass. The wish is framed by the condition si possibile est, if it is possible. The subjunctive in the main clause expresses what is desired, while the si clause states the condition under which the prayer is made. Calix iste is nominative, the subject of transeat; a me is ablative with a, expressing separation, away from me. Verumtamen introduces the correction that follows."
      }
    ],
    steps: [
      {
        title: "Identify the mood",
        body: "The verb form itself shows mood, person, and number.",
        lines: [
          {
            form: "transeat",
            sound: "TRAN-seh-aht",
            gloss: "may it pass",
            note: "Present active subjunctive, third person singular of transeo."
          },
          {
            form: "calix iste",
            sound: "KAH-leeks EES-teh",
            gloss: "this cup",
            note: "Nominative singular, the subject of transeat."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is transeat, and what condition stands before it?",
        answer: "Transeat is present subjunctive, expressing a wish; it is framed by si possibile est, if it is possible."
      }
    ]
  },
  {
    slug: "wb-mat-28-nomine",
    title: "The case of nomine",
    aim: "Ask the case and number of nomine in the baptismal formula.",
    practices: [
      "Matthew 28:19",
      "What case and number is nomine, and which preposition governs it?"
    ],
    passage: {
      reference: "Matthew 28:19",
      href: "/word/read?book=Matthew&chapter=28&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "One form, one question",
        body: "The ablative noun in this verse is governed by the preposition in, which with the ablative marks the sphere or element in which the action takes place. The form nomine is third declension, neuter, and here singular. Because the ending -e is shared by several forms, the preposition alone tells you the case; the number must be judged from the sense, since baptism is administered in the one name of Father, Son, and Holy Spirit. Note that the three genitives that follow depend on nomine, each naming a person of the Trinity."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the line and answer the question.",
        lines: [
          {
            form: "in nomine",
            sound: "een NOH-mee-neh",
            gloss: "in the name",
            note: "Preposition in with the ablative."
          },
          {
            form: "baptizantes",
            sound: "bahp-tee-DZAHN-tehs",
            gloss: "baptizing",
            note: "Present participle, nominative plural, agreeing with the implied subject of docete."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case and number is nomine, and which preposition governs it?",
        answer: "Ablative singular, governed by in. The preposition fixes the case; the singular number is clear from the sense, since the name is one."
      }
    ]
  },
  {
    slug: "wb-rom-3-gratis",
    title: "What is gratis?",
    aim: "Ask what part of speech gratis is in Romans 3:24.",
    practices: [
      "Romans 3:24",
      "What part of speech is gratis, and what does it say about justification?"
    ],
    passage: {
      reference: "Romans 3:24",
      href: "/word/read?book=Romans&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "An adverb of cost",
        body: "The word gratis is an adverb, originally an ablative plural of a noun meaning thanks or favor, used here in the sense of freely or for nothing. It modifies the participle justificati, telling how the justification takes place. The verse then supplies the ground with per gratiam ipsius, so the adverb and the prepositional phrase work together: freely, by his grace. Do not confuse gratis with the noun gratia that follows; the two are related in origin but distinct in form and function here."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the line and answer the question.",
        lines: [
          {
            form: "Justificati gratis",
            sound: "yoo-stee-fee-KAH-tee GRAH-tees",
            gloss: "justified freely",
            note: "Passive participle with an adverb of manner."
          },
          {
            form: "per gratiam ipsius",
            sound: "pehr GRAH-tsee-ahm EEP-see-oos",
            gloss: "through his grace",
            note: "The ground of the free justification."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What part of speech is gratis, and what does it say about justification?",
        answer: "It is an adverb meaning freely, for nothing. It modifies justificati and states that justification is given without cost, the ground being supplied by per gratiam ipsius."
      }
    ]
  },
  {
    slug: "wb-rom-5-in-quo",
    title: "The form of in quo",
    aim: "Ask what the form in quo can and cannot settle.",
    practices: [
      "Romans 5:12",
      "What gender and number is quo, and does the form settle its antecedent?"
    ],
    passage: {
      reference: "Romans 5:12",
      href: "/word/read?book=Romans&chapter=5&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "A form that underdetermines",
        body: "The relative quo here is ablative singular, but the ending is masculine or neuter, so the form alone does not decide. It could point back to one man or to sin, both available to a masculine or neuter quo; it cannot point to death, which is feminine. Only the sense and the argument of the passage decide. The preposition in with the ablative gives the sphere: in whom, or in what, all sinned. Because the Latin form is ambiguous, the reader must weigh the antecedents rather than assume the grammar has settled the question."
      }
    ],
    steps: [
      {
        title: "Workbench",
        body: "Read the line and answer the question.",
        lines: [
          {
            form: "in quo",
            sound: "een KWOH",
            gloss: "in whom / in which",
            note: "Relative pronoun, ablative singular, gender not marked by the ending."
          },
          {
            form: "omnes peccaverunt",
            sound: "OHM-nehs pehk-kah-VEH-roont",
            gloss: "all sinned",
            note: "The clause the relative introduces."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What gender and number is quo, and does the form settle its antecedent?",
        answer: "Ablative singular, masculine or neuter. The form does not settle the antecedent: it can be one man or sin. Death is feminine and cannot be the antecedent; the sense must decide."
      }
    ]
  },
  {
    slug: "wb-rom-6-stipendia",
    title: "The case of stipendia",
    aim: "Ask the case and number of stipendia.",
    practices: [
      "Romans 6:23",
      "What case and number is stipendia, and what is its function?"
    ],
    passage: {
      reference: "Romans 6:23",
      href: "/word/read?book=Romans&chapter=6&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "A verbless clause",
        body: "Stipendia is a neuter plural noun of the second declension, here in the nominative, subject of a clause whose verb is simply not written: the Vulgate sets the two halves of the verse side by side without a copula. Stipendia enim peccati, mors means the wages of sin are death, with mors as the predicate noun. The second half, Gratia autem Dei, vita æterna, works the same way, and the contrast is carried by enim and autem rather than by any verb. Note that the Latin has no punctuation mark of equality; the reader supplies the sense."
      }
    ],
    steps: [
      {
        title: "Parse the noun",
        body: "Look at the form and its ending before you translate.",
        lines: [
          {
            form: "Stipendia",
            sound: "stee-PEHN-dee-ah",
            gloss: "wages",
            note: "Neuter plural, nominative; the subject of the clause."
          },
          {
            form: "peccati",
            sound: "peh-KAH-tee",
            gloss: "of sin",
            note: "Genitive singular, limiting stipendia."
          },
          {
            form: "mors",
            sound: "mors",
            gloss: "death",
            note: "Feminine singular, nominative; stands as the predicate."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case and number is stipendia, and what is its function?",
        answer: "Neuter plural nominative, the subject of its clause; the verb to be is understood."
      }
    ]
  },
  {
    slug: "wb-rom-8-aguntur",
    title: "The voice of aguntur",
    aim: "Ask the voice of aguntur in Romans 8:14.",
    practices: [
      "Romans 8:14",
      "What voice, person, and number is aguntur?"
    ],
    passage: {
      reference: "Romans 8:14",
      href: "/word/read?book=Romans&chapter=8&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "A passive with active sense",
        body: "Aguntur is the third person plural present indicative passive of ago, agere, to drive or lead. Its ending -untur marks it as passive, and its subject is the unexpressed they supplied by the relative clause: quicumque Spiritu Dei aguntur, whoever are led by the Spirit of God. The ablative Spiritu Dei names the agent without a preposition, a construction common with divine agency; prose usually uses a or ab for a personal agent. The passive here is not a misfortune but a description of being moved; the following ii sunt filii Dei names the result. Do not confuse aguntur with the active agunt."
      }
    ],
    steps: [
      {
        title: "Identify the form",
        body: "Read the ending before the stem.",
        lines: [
          {
            form: "aguntur",
            sound: "ah-GOON-toor",
            gloss: "are led",
            note: "Third person plural present passive indicative of ago."
          },
          {
            form: "Spiritu Dei",
            sound: "SPEE-ree-too DEH-ee",
            gloss: "by the Spirit of God",
            note: "Ablative of agent, without a preposition."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What voice, person, and number is aguntur?",
        answer: "Passive, third person plural, present indicative."
      }
    ]
  },
  {
    slug: "wb-gen-1-fiat",
    title: "The mood of Fiat",
    aim: "Ask the mood of Fiat in Genesis 1:3.",
    practices: [
      "Genesis 1:3",
      "What mood and person is Fiat, and why that mood?"
    ],
    passage: {
      reference: "Genesis 1:3",
      href: "/word/read?book=Genesis&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "A jussive subjunctive",
        body: "Fiat is the third person singular present subjunctive of fio, fieri, to be made or become. Latin has no ordinary third-person imperative, so a command is often expressed by the present subjunctive: Fiat lux, let light be made. This is the jussive or volitive subjunctive, the mood of an order given to a third person. The same form serves as the passive of facio, so the sense is let it be made rather than simply let it be. The next clause, Et facta est lux, reports the fulfillment with the perfect indicative, answering the command with a statement of fact."
      }
    ],
    steps: [
      {
        title: "Parse the verb",
        body: "Note the person and mood before translating.",
        lines: [
          {
            form: "Fiat",
            sound: "FEE-aht",
            gloss: "let it be made",
            note: "Third person singular present subjunctive of fio; jussive."
          },
          {
            form: "lux",
            sound: "looks",
            gloss: "light",
            note: "Feminine singular nominative, the subject of Fiat."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood and person is Fiat, and why that mood?",
        answer: "Third person singular present subjunctive, jussive; Latin uses the subjunctive for commands to a third person."
      }
    ]
  },
  {
    slug: "wb-gen-3-pulvis",
    title: "The cases of pulvis and pulverem",
    aim: "Ask why the same noun appears in two cases in Genesis 3:19.",
    practices: [
      "Genesis 3:19",
      "What case is pulvis, and what governs it?"
    ],
    passage: {
      reference: "Genesis 3:19",
      href: "/word/read?book=Genesis&chapter=3&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "One noun, two cases",
        body: "Pulvis is a third-declension noun of the consonant type. Its nominative is pulvis; the accusative is pulverem, from a different stem. Here the first occurrence, pulvis, is the predicate nominative after es; the subject is the understood tu: dust you are. The second, pulverem, is the object of the preposition in, which with the accusative marks motion toward: into dust you shall return. The Vulgate keeps the same noun in both halves of the sentence so that the return answers the origin. The preposition, not the noun's shape, tells you the case of the second form."
      }
    ],
    steps: [
      {
        title: "Read the line",
        body: "Notice that the same noun appears twice, once before es and once after in.",
        lines: [
          {
            form: "pulvis es",
            sound: "POOL-vees es",
            gloss: "you are dust",
            note: "Pulvis is nominative, the predicate after es."
          },
          {
            form: "in pulverem reverteris",
            sound: "een pool-VEH-rem reh-VER-teh-rees",
            gloss: "you shall return into dust",
            note: "In with the accusative marks motion toward; pulverem is its object."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is pulvis, and what governs it?",
        answer: "Nominative singular, the predicate nominative after es; the subject is the understood tu: pulvis es, dust you are."
      }
    ]
  },
  {
    slug: "wb-psa-22-ipsa",
    title: "What does ipsa agree with?",
    aim: "Ask what ipsa agrees with in Psalm 22:4.",
    practices: [
      "Psalm 22:4 (Vulgate)",
      "What does ipsa agree with, and why?"
    ],
    passage: {
      reference: "Psalm 22:4 (Vulgate)",
      href: "/word/read?book=Psalms&chapter=22&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Agreement of ipsa",
        body: "The Vulgate numbers this psalm 22 where the English Bible numbers it 23. In the line Virga tua, et baculus tuus, ipsa me consolata sunt, the pronoun ipsa is neuter plural, not feminine singular. It sums up the two nouns, virga (feminine) and baculus (masculine), as a pair. The verb consolata sunt is neuter plural and confirms the reading; a feminine singular ipsa would require consolata est. The pronoun and verb therefore agree with the two implements together."
      }
    ],
    steps: [
      {
        title: "Find the candidates",
        body: "List the nouns the pronoun could agree with and note their gender.",
        lines: [
          {
            form: "Virga tua",
            sound: "VEER-gah TOO-ah",
            gloss: "your rod",
            note: "Virga is feminine singular."
          },
          {
            form: "baculus tuus",
            sound: "BAH-koo-loos TOO-oos",
            gloss: "your staff",
            note: "Baculus is masculine singular."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does ipsa agree with, and why?",
        answer: "With virga and baculus taken together. ipsa is neuter plural, and consolata sunt is neuter plural; it is not feminine singular agreeing with virga alone."
      }
    ]
  },
  {
    slug: "wb-isa-7-vocabitur",
    title: "The mood of vocabitur",
    aim: "Ask the mood and voice of vocabitur in Isaiah 7:14.",
    practices: [
      "Isaiah 7:14",
      "What mood, voice, tense, and person is vocabitur?"
    ],
    passage: {
      reference: "Isaiah 7:14",
      href: "/word/read?book=Isaiah&chapter=7&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Future passive",
        body: "Vocabitur is a future indicative passive, third person singular, from voco, vocare. Its ending -bitur marks the future passive of the first and second conjugations; voco is first conjugation. The subject is nomen ejus, name, a neuter singular, which is why the verb is singular. The passive here is often rendered as a simple future in English, his name shall be called, but the Latin form itself is passive: the name will be called. The surrounding verbs concipiet and pariet are future active, so the line moves from the virgin's action to what is done to the child's name."
      }
    ],
    steps: [
      {
        title: "Parse the form",
        body: "Identify the tense, mood, voice, person, and number from the ending.",
        lines: [
          {
            form: "vocabitur",
            sound: "vo-KAH-bee-toor",
            gloss: "shall be called",
            note: "Future indicative passive, third person singular."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood, voice, tense, and person is vocabitur?",
        answer: "Future indicative passive, third person singular, from voco."
      }
    ]
  },
  {
    slug: "wb-rev-1-alpha",
    title: "The case of alpha",
    aim: "Ask why alpha and omega have no case ending.",
    practices: [
      "Revelation 1:8",
      "Why can you not assign a case ending to alpha in this verse?"
    ],
    passage: {
      reference: "Revelation 1:8",
      href: "/word/read?book=Revelation&chapter=1&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Indeclinable Greek letters",
        body: "The words alpha and omega are Greek letter-names taken over into Latin, and Latin does not decline them. In the sentence Ego sum alpha et omega they stand as predicate nominatives after sum, yet they carry no ending to show it. Latin does this with other borrowed indeclinables too: the grammar is carried by position and by the verb, not by a suffix. Compare principium et finis in the same verse, which are true Latin nouns with endings. The absence of an ending is therefore not a mistake but a fact about the word's origin."
      }
    ],
    steps: [
      {
        title: "Read the sentence",
        body: "Find the verb and the predicate.",
        lines: [
          {
            form: "Ego sum alpha et omega",
            sound: "EH-goh soom AL-fah et OH-meh-gah",
            gloss: "I am Alpha and Omega",
            note: "Sum links the subject Ego to the predicates that follow."
          },
          {
            form: "principium et finis",
            sound: "preen-CHEE-pee-oom et FEE-nees",
            gloss: "the beginning and the end",
            note: "Two Latin nouns with endings, unlike the letter-names."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Why can you not assign a case ending to alpha in this verse?",
        answer: "Because alpha is an indeclinable Greek letter-name; Latin gives it no ending, so its role as predicate nominative is shown by the verb sum and by word order, not by morphology."
      }
    ]
  },
  {
    slug: "wb-php-2-semetipsum",
    title: "The form semetipsum",
    aim: "Ask what semetipsum is doing in Philippians 2:7.",
    practices: [
      "Philippians 2:7",
      "What case is semetipsum, and which verb governs it?"
    ],
    passage: {
      reference: "Philippians 2:7",
      href: "/word/read?book=Philippians&chapter=2&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "An emphatic reflexive",
        body: "Semetipsum is a compound reflexive: se plus met plus ipsum. The -met adds emphasis, and ipsum is masculine singular, referring to the implied subject, Christ. It is accusative, the direct object of exinanivit: he emptied himself. The reflexive refers back to the subject of the clause, so it cannot be translated as a plain pronoun. Note that the same verse has accipiens and factus, participles that describe how the emptying happened. The reflexive object and the participles together carry the sense of self-lowering."
      }
    ],
    steps: [
      {
        title: "Find the object",
        body: "Locate the verb and ask what is emptied.",
        lines: [
          {
            form: "semetipsum exinanivit",
            sound: "seh-meh-TEEP-soom ek-see-nah-NEE-veet",
            gloss: "he emptied himself",
            note: "Accusative reflexive object with an emphatic -met."
          },
          {
            form: "formam servi accipiens",
            sound: "FOR-mahm SER-vee ahk-CHEE-pee-ens",
            gloss: "taking the form of a servant",
            note: "Accusative formam is the object of the participle accipiens."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is semetipsum, and which verb governs it?",
        answer: "Accusative, the direct object of exinanivit. The reflexive points back to the subject, so the sense is that he emptied himself, with -met adding emphasis."
      }
    ]
  },
  {
    slug: "wb-1jn-4-caritas",
    title: "The case of caritas",
    aim: "Ask the case of caritas in Deus caritas est.",
    practices: [
      "1 John 4:8",
      "What case is caritas, and why is it not accusative?"
    ],
    passage: {
      reference: "1 John 4:8",
      href: "/word/read?book=1 John&chapter=4&translation=VUL"
    },
    status: "ready",
    stageId: "workbench",
    notes: [
      {
        title: "Predicate nominative after est",
        body: "In Deus caritas est the verb est is a linking verb, so caritas is a predicate nominative, not an accusative object. Linking verbs take a nominative on both sides: Deus is nominative subject, caritas is nominative predicate. The ending -as marks the third declension nominative here, not an accusative plural. Word order puts the predicate after the subject, which is common in Vulgate prose. The sentence is not saying that God loves, but that God is love; the case signals identity, not action."
      }
    ],
    steps: [
      {
        title: "Identify the linking verb",
        body: "Ask whether est here means exists or links.",
        lines: [
          {
            form: "Deus caritas est",
            sound: "DEH-oos KAH-ree-tahs est",
            gloss: "God is love",
            note: "Both Deus and caritas are nominative around the linking verb est."
          },
          {
            form: "Qui non diligit, non novit Deum",
            sound: "kwee nohn DEE-lee-jeet nohn NOH-veet DEH-oom",
            gloss: "He who does not love has not known God",
            note: "Here Deum is accusative, the object of novit, unlike caritas above."
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What case is caritas, and why is it not accusative?",
        answer: "Nominative. Est is a linking verb, so it takes a predicate nominative in the same case as the subject Deus; an accusative would require a transitive verb with a direct object."
      }
    ]
  }
]
