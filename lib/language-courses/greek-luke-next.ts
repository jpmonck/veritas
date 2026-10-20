import type { CourseLesson } from './types'

export const greekLukeNextLessons: CourseLesson[] = [
  {
    slug: "luke3-fifteenth-year",
    title: "The Word of God Came",
    aim: "ἐγένετο is the main verb: the word of God came to John.",
    practices: [
      "Say ἐγένετο ῥῆμα θεοῦ, stressing the main verb.",
      "Notice the string of genitives and participles that dates."
    ],
    passage: {
      reference: "Luke 3:1–2",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "A dated word",
        body: "Luke piles up rulers and regions before the main verb. All of it sets the time. Then ἐγένετο carries the sentence: the word of God came."
      }
    ],
    steps: [
      {
        title: "The long date",
        body: "Genitive absolutes and participles stack up the reign and the rulers. They set the scene but do not finish the sentence.",
        lines: [
          {
            form: "Ἐν ἔτει δὲ πεντεκαιδεκάτῳ",
            sound: "en ET-ay de pen-te-kye-de-KA-to",
            gloss: "in the fifteenth year",
            href: "/lexicon/G2094"
          },
          {
            form: "τῆς ἡγεμονίας Τιβερίου Καίσαρος",
            sound: "tays hay-ge-mo-NEE-as ti-be-REE-oo KYE-sa-ros",
            gloss: "of the reign of Tiberius Caesar",
            href: "/lexicon/G2231"
          },
          {
            form: "ἡγεμονεύοντος Ποντίου Πιλάτου",
            sound: "hay-ge-mew-ON-tos pon-TEE-oo pee-LA-too",
            gloss: "Pontius Pilate being governor",
            href: "/lexicon/G4091"
          }
        ]
      },
      {
        title: "The main verb",
        body: "After all the dating, ἐγένετο arrives as the main verb. The word of God comes to John in the wilderness.",
        lines: [
          {
            form: "ἐγένετο ῥῆμα θεοῦ",
            sound: "e-GE-ne-to RHAY-ma the-OO",
            gloss: "the word of God came",
            href: "/lexicon/G1096"
          },
          {
            form: "ἐπὶ Ἰωάννην τὸν Ζαχαρίου υἱὸν",
            sound: "e-PEE ee-o-AN-nayn ton za-kha-REE-oo hwee-ON",
            gloss: "to John the son of Zechariah",
            href: "/lexicon/G2491"
          },
          {
            form: "ἐν τῇ ἐρήμῳ",
            sound: "en tay e-RAY-mo",
            gloss: "in the wilderness",
            href: "/lexicon/G2048"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word is the main verb of the sentence?",
        answer: "ἐγένετο"
      },
      {
        prompt: "To whom did the word of God come?",
        answer: "John the son of Zechariah"
      },
      {
        prompt: "Where did the word come to him?",
        answer: "in the wilderness"
      }
    ]
  },
  {
    slug: "luke3-baptism-of-repentance",
    title: "A Baptism of Repentance",
    aim: "ἦλθεν is the aorist main verb; κηρύσσων is a participle, not a second main verb.",
    practices: [
      "Say ἦλθεν εἰς πᾶσαν τὴν περίχωρον, then κηρύσσων βάπτισμα.",
      "Notice the two εἰς phrases: into the region, for."
    ],
    passage: {
      reference: "Luke 3:3",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "One aorist and a participle",
        body: "ἦλθεν states the coming as a single event and is the main verb. κηρύσσων is a present participle riding on it, not a second main verb. The baptism is defined by its purpose, εἰς ἄφεσιν."
      }
    ],
    steps: [
      {
        title: "He came",
        body: "The aorist ἦλθεν is the main verb of motion. It takes the whole region around the Jordan as its goal.",
        lines: [
          {
            form: "καὶ ἦλθεν εἰς πᾶσαν τὴν περίχωρον",
            sound: "kye AYL-then ees PA-san tayn pe-REE-kho-ron",
            gloss: "and he came into all the region",
            href: "/lexicon/G2064"
          },
          {
            form: "τοῦ Ἰορδάνου",
            sound: "too ee-or-DA-noo",
            gloss: "of the Jordan",
            href: "/lexicon/G2446"
          }
        ]
      },
      {
        title: "The participle",
        body: "κηρύσσων is a present participle, not a main verb. It names the herald’s message and its goal.",
        lines: [
          {
            form: "κηρύσσων βάπτισμα μετανοίας",
            sound: "kay-ROOS-sone BAP-tis-ma me-ta-NEE-as",
            gloss: "proclaiming a baptism of repentance",
            href: "/lexicon/G908"
          },
          {
            form: "εἰς ἄφεσιν ἁμαρτιῶν",
            sound: "ees A-fe-sin ha-mar-tee-ON",
            gloss: "for the forgiveness of sins",
            href: "/lexicon/G859"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What is the aorist main verb of motion?",
        answer: "ἦλθεν"
      },
      {
        prompt: "What did he proclaim?",
        answer: "a baptism of repentance"
      },
      {
        prompt: "For what purpose?",
        answer: "for the forgiveness of sins"
      }
    ]
  },
  {
    slug: "luke3-voice-in-the-wilderness",
    title: "It Is Written",
    aim: "γέγραπται is perfect, it is written; φωνὴ βοῶντος is the voice.",
    practices: [
      "Say γέγραπται ἐν βίβλῳ λόγων Ἠσαΐου, keeping the perfect.",
      "Say φωνὴ βοῶντος ἐν τῇ ἐρήμῳ, joining the participle to its."
    ],
    passage: {
      reference: "Luke 3:4–6",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Written and crying",
        body: "The perfect γέγραπται presents Scripture as already written and standing. The genitive participle βοῶντος describes the voice. The quotation then calls for preparation."
      }
    ],
    steps: [
      {
        title: "The written word",
        body: "γέγραπται is perfect: it stands written. It introduces the book of the words of Isaiah the prophet.",
        lines: [
          {
            form: "ὡς γέγραπται ἐν βίβλῳ λόγων Ἠσαΐου",
            sound: "hose GE-grap-tay en BEE-blo LO-gone ay-sa-EE-oo",
            gloss: "as it is written in the book of the words of Isaiah",
            href: "/lexicon/G1125"
          },
          {
            form: "τοῦ προφήτου",
            sound: "too pro-FAY-too",
            gloss: "the prophet",
            href: "/lexicon/G4396"
          }
        ]
      },
      {
        title: "The voice",
        body: "φωνὴ is the subject; βοῶντος in the genitive names whose voice it is. The wilderness is where it cries.",
        lines: [
          {
            form: "φωνὴ βοῶντος ἐν τῇ ἐρήμῳ",
            sound: "fo-NAY bo-ON-tos en tay e-RAY-mo",
            gloss: "the voice of one crying in the wilderness",
            href: "/lexicon/G5456"
          },
          {
            form: "ἑτοιμάσατε τὴν ὁδὸν κυρίου",
            sound: "he-toy-MA-sa-te tayn ho-DON koo-REE-oo",
            gloss: "prepare the way of the Lord",
            href: "/lexicon/G2090"
          },
          {
            form: "εὐθείας ποιεῖτε τὰς τρίβους αὐτοῦ",
            sound: "ew-THAY-as poy-EE-te tas TREE-boos aw-TOO",
            gloss: "make his paths straight",
            href: "/lexicon/G2117"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is γέγραπται, and how do you render it?",
        answer: "perfect: it is written"
      },
      {
        prompt: "Whose voice cries in the wilderness?",
        answer: "the voice of one crying (βοῶντος)"
      },
      {
        prompt: "What are the hearers told to prepare?",
        answer: "the way of the Lord"
      }
    ]
  },
  {
    slug: "luke3-brood-of-vipers",
    title: "He Kept Saying",
    aim: "Ἔλεγεν is imperfect, the main verb of the saying.",
    practices: [
      "Say Ἔλεγεν aloud, stressing the first syllable.",
      "Notice γεννήματα ἐχιδνῶν, the name given to the crowd."
    ],
    passage: {
      reference: "Luke 3:7",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "The Imperfect",
        body: "The imperfect presents the saying as ongoing: he was saying, he kept saying. The crowd's question follows in the same sentence. The address γεννήματα ἐχιδνῶν is blunt and direct."
      }
    ],
    steps: [
      {
        title: "The Ongoing Verb",
        body: "Ἔλεγεν opens the verse and carries the whole saying. Its imperfect form shows repeated or continued speech.",
        lines: [
          {
            form: "Ἔλεγεν",
            sound: "EH-le-gen",
            gloss: "he was saying",
            href: "/lexicon/G3004"
          },
          {
            form: "οὖν",
            sound: "oon",
            gloss: "therefore",
            href: "/lexicon/G3767"
          },
          {
            form: "τοῖς",
            sound: "toys",
            gloss: "to the",
            href: "/lexicon/G3588"
          },
          {
            form: "ὄχλοις",
            sound: "OKH-loys",
            gloss: "crowds",
            href: "/lexicon/G3793"
          }
        ]
      },
      {
        title: "The Name for the Crowd",
        body: "γεννήματα ἐχιδνῶν is a sharp address, offspring of snakes. It names those who came out to be baptized.",
        lines: [
          {
            form: "γεννήματα",
            sound: "gen-NAY-ma-ta",
            gloss: "offspring",
            href: "/lexicon/G1081"
          },
          {
            form: "ἐχιδνῶν",
            sound: "ekh-id-NAWN",
            gloss: "of vipers",
            href: "/lexicon/G2191"
          },
          {
            form: "τίς",
            sound: "teess",
            gloss: "who?",
            href: "/lexicon/G5101"
          },
          {
            form: "ὑπέδειξεν",
            sound: "hoo-PEH-dayk-sen",
            gloss: "warned",
            href: "/lexicon/G5263"
          },
          {
            form: "ὑμῖν",
            sound: "hoo-MEEN",
            gloss: "to you",
            href: "/lexicon/G4771"
          },
          {
            form: "φυγεῖν",
            sound: "foo-GAIN",
            gloss: "to flee",
            href: "/lexicon/G5343"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is Ἔλεγεν?",
        answer: "Imperfect"
      },
      {
        prompt: "What does γεννήματα ἐχιδνῶν mean?",
        answer: "Offspring of vipers"
      },
      {
        prompt: "Which verb means to flee?",
        answer: "φυγεῖν"
      }
    ]
  },
  {
    slug: "luke3-fruits-of-repentance",
    title: "Fruits Worth Repentance",
    aim: "ποιήσατε is an aorist imperative, a sharp command to act.",
    practices: [
      "Say ποιήσατε aloud: poy-AY-sa-te, stress on the second.",
      "Notice the μή before ἄρξησθε: the warning forbids even."
    ],
    passage: {
      reference: "Luke 3:8",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Aorist imperative",
        body: "The aorist imperative views the action as a whole, not as ongoing. Here it gives a decisive command: do this. The present imperative would suggest continued practice instead."
      }
    ],
    steps: [
      {
        title: "The command",
        body: "The crowd is told to produce fruit that matches repentance. The verb is an aorist imperative, so it reads as a direct summons.",
        lines: [
          {
            form: "ποιήσατε",
            sound: "poy-AY-sa-te",
            gloss: "make, do",
            note: "aorist imperative",
            href: "/lexicon/G4160"
          },
          {
            form: "οὖν",
            sound: "OON",
            gloss: "therefore",
            href: "/lexicon/G3767"
          },
          {
            form: "καρποὺς",
            sound: "kar-POOS",
            gloss: "fruits",
            href: "/lexicon/G2590"
          },
          {
            form: "ἀξίους",
            sound: "a-KSEE-oos",
            gloss: "worthy",
            href: "/lexicon/G514"
          },
          {
            form: "τῆς",
            sound: "tays",
            gloss: "of the",
            href: "/lexicon/G3588"
          },
          {
            form: "μετανοίας",
            sound: "me-ta-NOY-as",
            gloss: "repentance",
            href: "/lexicon/G3341"
          }
        ]
      },
      {
        title: "The warning",
        body: "They must not even begin to claim Abraham as father. The verb ἄρξησθε sits under μή, so the warning covers the starting point itself.",
        lines: [
          {
            form: "μὴ",
            sound: "may",
            gloss: "not",
            href: "/lexicon/G3361"
          },
          {
            form: "ἄρξησθε",
            sound: "ARKS-say-sthe",
            gloss: "you begin",
            note: "under μή",
            href: "/lexicon/G757"
          },
          {
            form: "λέγειν",
            sound: "LE-gayn",
            gloss: "to say",
            href: "/lexicon/G3004"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in, among",
            href: "/lexicon/G1722"
          },
          {
            form: "ἑαυτοῖς",
            sound: "he-af-TOYS",
            gloss: "yourselves",
            href: "/lexicon/G1438"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense and mood is ποιήσατε?",
        answer: "Aorist imperative."
      },
      {
        prompt: "Which word does μή negate in the warning?",
        answer: "ἄρξησθε."
      },
      {
        prompt: "What does δύναται mean?",
        answer: "is able"
      }
    ]
  },
  {
    slug: "luke3-axe-at-the-root",
    title: "The Axe Already Laid",
    aim: "ἐκκόπτεται and βάλλεται are present passive verbs.",
    practices: [
      "Say ἐκκόπτεται: ek-KOP-te-tay, stress on the second.",
      "Notice ἤδη at the front: the axe is already there."
    ],
    passage: {
      reference: "Luke 3:9",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Present passive",
        body: "Both verbs are present passive, so the tree is acted upon, not acting. The present tense pictures it as happening now. The passive keeps the focus on the tree being cut and thrown."
      }
    ],
    steps: [
      {
        title: "The axe",
        body: "The axe is already lying at the root of the trees. The image is of judgment ready to strike.",
        lines: [
          {
            form: "ἤδη",
            sound: "AY-day",
            gloss: "already",
            href: "/lexicon/G2235"
          },
          {
            form: "δὲ",
            sound: "de",
            gloss: "and, but",
            href: "/lexicon/G1161"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "also",
            href: "/lexicon/G2532"
          },
          {
            form: "ἡ",
            sound: "hay",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "ἀξίνη",
            sound: "a-KSEE-nay",
            gloss: "axe",
            href: "/lexicon/G513"
          },
          {
            form: "ῥίζαν",
            sound: "HREE-zan",
            gloss: "root",
            href: "/lexicon/G4491"
          }
        ]
      },
      {
        title: "The tree",
        body: "Every tree without good fruit is cut down and thrown into fire. Both verbs are present passive: the tree undergoes the action.",
        lines: [
          {
            form: "ἐκκόπτεται",
            sound: "ek-KOP-te-tay",
            gloss: "is cut down",
            note: "present passive",
            href: "/lexicon/G1581"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "εἰς",
            sound: "ays",
            gloss: "into",
            href: "/lexicon/G1519"
          },
          {
            form: "πῦρ",
            sound: "peer",
            gloss: "fire",
            href: "/lexicon/G4442"
          },
          {
            form: "βάλλεται",
            sound: "BAL-le-tay",
            gloss: "is thrown",
            note: "present passive",
            href: "/lexicon/G906"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What voice are ἐκκόπτεται and βάλλεται?",
        answer: "Passive."
      },
      {
        prompt: "What does ἤδη mean?",
        answer: "already"
      },
      {
        prompt: "What is the root of the trees in Greek?",
        answer: "ῥίζαν"
      }
    ]
  },
  {
    slug: "luke3-two-tunics",
    title: "Two Tunics to Share",
    aim: "ἐπηρώτων is imperfect, while μεταδότω is an aorist imperative.",
    practices: [
      "Say ἐπηρώτων: ep-ay-RO-tone, stress on the third syllable.",
      "Say μεταδότω: me-ta-DO-to, stress on the third syllable."
    ],
    passage: {
      reference: "Luke 3:10–11",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Imperfect and imperative",
        body: "The imperfect ἐπηρώτων shows repeated or ongoing asking. The aorist imperative μεταδότω gives a single, decisive command to share. Contrast the two forms side by side."
      }
    ],
    steps: [
      {
        title: "The asking",
        body: "The crowds kept asking him what they should do. The imperfect verb marks this as repeated or continuing action.",
        lines: [
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "ἐπηρώτων",
            sound: "ep-ay-RO-tone",
            gloss: "they were asking",
            note: "imperfect",
            href: "/lexicon/G1905"
          },
          {
            form: "αὐτὸν",
            sound: "af-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "οἱ",
            sound: "hoy",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "ὄχλοι",
            sound: "OKH-loy",
            gloss: "crowds",
            href: "/lexicon/G3793"
          }
        ]
      },
      {
        title: "The sharing",
        body: "The one with two tunics is commanded to share with the one who has none. The verb is an aorist imperative, a decisive call to act.",
        lines: [
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the one",
            href: "/lexicon/G3588"
          },
          {
            form: "ἔχων",
            sound: "E-khone",
            gloss: "having",
            href: "/lexicon/G2192"
          },
          {
            form: "δύο",
            sound: "DEE-o",
            gloss: "two",
            href: "/lexicon/G1417"
          },
          {
            form: "χιτῶνας",
            sound: "khee-TO-nas",
            gloss: "tunics",
            href: "/lexicon/G5509"
          },
          {
            form: "μεταδότω",
            sound: "me-ta-DO-to",
            gloss: "let him share",
            note: "aorist imperative",
            href: "/lexicon/G3330"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἐπηρώτων?",
        answer: "Imperfect."
      },
      {
        prompt: "What mood is μεταδότω?",
        answer: "Aorist imperative."
      },
      {
        prompt: "What does χιτῶνας mean?",
        answer: "tunics"
      }
    ]
  },
  {
    slug: "luke3-tax-collectors",
    title: "Collect No More",
    aim: "πράσσετε is a present imperative, a standing rule for the tax collectors.",
    practices: [
      "Say πράσσετε: PRAS-se-te, stress on the first syllable.",
      "Notice μηδὲν πλέον: nothing more."
    ],
    passage: {
      reference: "Luke 3:12–13",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Present imperative",
        body: "The present imperative πράσσετε calls for a settled practice, not a one-time act. The aorist ἐπράξατε would view the collecting as a single completed deed. The tense difference matters here."
      }
    ],
    steps: [
      {
        title: "The question",
        body: "Tax collectors came to be baptized and asked what they should do. Their question uses the aorist subjunctive ποιήσωμεν.",
        lines: [
          {
            form: "ἦλθον",
            sound: "AYL-thone",
            gloss: "they came",
            href: "/lexicon/G2064"
          },
          {
            form: "δὲ",
            sound: "de",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "also",
            href: "/lexicon/G2532"
          },
          {
            form: "τελῶναι",
            sound: "te-LO-nay",
            gloss: "tax collectors",
            href: "/lexicon/G5057"
          },
          {
            form: "βαπτισθῆναι",
            sound: "bap-tis-THAY-nay",
            gloss: "to be baptized",
            href: "/lexicon/G907"
          }
        ]
      },
      {
        title: "The answer",
        body: "They are told to collect nothing beyond what was ordered. The present imperative πράσσετε makes this a standing rule of practice.",
        lines: [
          {
            form: "μηδὲν",
            sound: "may-DEN",
            gloss: "nothing",
            href: "/lexicon/G3367"
          },
          {
            form: "πλέον",
            sound: "PLE-on",
            gloss: "more",
            href: "/lexicon/G4119"
          },
          {
            form: "παρὰ",
            sound: "pa-RA",
            gloss: "beyond",
            href: "/lexicon/G3844"
          },
          {
            form: "τὸ",
            sound: "to",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "πράσσετε",
            sound: "PRAS-se-te",
            gloss: "collect, practice",
            note: "present imperative",
            href: "/lexicon/G4238"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is πράσσετε?",
        answer: "Present."
      },
      {
        prompt: "What does μηδὲν πλέον mean?",
        answer: "nothing more"
      },
      {
        prompt: "What does πράσσετε mean here?",
        answer: "Collect, practice."
      }
    ]
  },
  {
    slug: "luke3-soldiers",
    title: "Soldiers Ask What to Do",
    aim: "διασείσητε is aorist subjunctive and ἀρκεῖσθε is a present imperative.",
    practices: [
      "Say μηδένα διασείσητε, hearing the aorist subjunctive after.",
      "Say ἀρκεῖσθε τοῖς ὀψωνίοις ὑμῶν, noticing the present."
    ],
    passage: {
      reference: "Luke 3:14",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Two Moods in One Answer",
        body: "John forbids extortion with an aorist subjunctive after μηδένα. He then commands contentment with a present imperative, ἀρκεῖσθε. The negative looks at the act; the imperative calls for a settled habit."
      }
    ],
    steps: [
      {
        title: "The Soldiers' Question",
        body: "The soldiers join the crowd's question, asking what they should do.",
        lines: [
          {
            form: "ἐπηρώτων",
            sound: "e-pay-ROH-tone",
            gloss: "they were asking",
            href: "/lexicon/G1905"
          },
          {
            form: "δὲ",
            sound: "deh",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "αὐτὸν",
            sound: "ow-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "also",
            href: "/lexicon/G2532"
          },
          {
            form: "στρατευόμενοι",
            sound: "stra-tew-OH-me-noy",
            gloss: "soldiers",
            href: "/lexicon/G4754"
          }
        ]
      },
      {
        title: "The Command to Be Content",
        body: "The negative prohibition uses the aorist subjunctive; the positive command is a present imperative.",
        lines: [
          {
            form: "μηδένα",
            sound: "may-DEH-na",
            gloss: "no one",
            href: "/lexicon/G3367"
          },
          {
            form: "διασείσητε",
            sound: "dee-a-SAY-say-teh",
            gloss: "you should extort",
            href: "/lexicon/G1286"
          },
          {
            form: "ἀρκεῖσθε",
            sound: "ar-KAY-stheh",
            gloss: "be content",
            href: "/lexicon/G714"
          },
          {
            form: "τοῖς",
            sound: "toys",
            gloss: "with the",
            href: "/lexicon/G3588"
          },
          {
            form: "ὀψωνίοις",
            sound: "op-soh-NEE-oys",
            gloss: "wages",
            href: "/lexicon/G3800"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is διασείσητε?",
        answer: "Aorist subjunctive"
      },
      {
        prompt: "What mood is ἀρκεῖσθε?",
        answer: "Present imperative"
      },
      {
        prompt: "What are the soldiers told to be content with?",
        answer: "Their wages (ὀψωνίοις)"
      }
    ]
  },
  {
    slug: "luke3-expectation",
    title: "The People in Expectation",
    aim: "εἴη is optative inside the indirect question about the Christ.",
    practices: [
      "Say μήποτε αὐτὸς εἴη ὁ χριστός, hearing the optative.",
      "Say διαλογιζομένων πάντων ἐν ταῖς καρδίαις αὐτῶν."
    ],
    passage: {
      reference: "Luke 3:15",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "An Expectant Crowd",
        body: "The people are waiting, and all are reasoning in their hearts about John. The optative εἴη states the question softly: perhaps he might be the Christ."
      }
    ],
    steps: [
      {
        title: "Waiting and Reasoning",
        body: "Luke describes the people's anticipation and their inward questioning.",
        lines: [
          {
            form: "Προσδοκῶντος",
            sound: "pros-doh-KOHN-tos",
            gloss: "while expecting",
            href: "/lexicon/G4328"
          },
          {
            form: "δὲ",
            sound: "deh",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "τοῦ",
            sound: "too",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "λαοῦ",
            sound: "lah-OO",
            gloss: "people",
            href: "/lexicon/G2992"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          }
        ]
      },
      {
        title: "The Question About John",
        body: "The indirect question uses the optative εἴη, a softened possibility.",
        lines: [
          {
            form: "περὶ τοῦ Ἰωάννου",
            sound: "pe-REE too ee-o-AH-noo",
            gloss: "about John",
            href: "/lexicon/G2491"
          },
          {
            form: "μήποτε",
            sound: "MAY-po-teh",
            gloss: "perhaps",
            href: "/lexicon/G4218"
          },
          {
            form: "αὐτὸς",
            sound: "ow-TOS",
            gloss: "he",
            href: "/lexicon/G846"
          },
          {
            form: "εἴη",
            sound: "AY-ay",
            gloss: "might be",
            href: "/lexicon/G1510"
          },
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "χριστός",
            sound: "khrees-TOS",
            gloss: "Christ",
            href: "/lexicon/G5547"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is εἴη?",
        answer: "Optative"
      },
      {
        prompt: "About whom were the people questioning?",
        answer: "John (Ἰωάννου)"
      },
      {
        prompt: "What does μήποτε mean?",
        answer: "perhaps"
      }
    ]
  },
  {
    slug: "luke3-mightier-one",
    title: "One Mightier Is Coming",
    aim: "ἰσχυρότερος is comparative, and βαπτίσει is future.",
    practices: [
      "Say ὁ ἰσχυρότερός μου ἔρχεται, hearing the comparative.",
      "Say αὐτὸς ὑμᾶς βαπτίσει ἐν πνεύματι ἁγίῳ καὶ πυρί."
    ],
    passage: {
      reference: "Luke 3:16",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Water and Spirit",
        body: "John baptizes with water, but the coming one is mightier. His baptism will be with the Holy Spirit and fire."
      }
    ],
    steps: [
      {
        title: "John Answers All",
        body: "John speaks to everyone, contrasting his own baptism with the coming one.",
        lines: [
          {
            form: "ἀπεκρίνατο",
            sound: "a-peh-KREE-na-toh",
            gloss: "he answered",
            href: "/lexicon/G611"
          },
          {
            form: "λέγων",
            sound: "LEH-gohn",
            gloss: "saying",
            href: "/lexicon/G3004"
          },
          {
            form: "πᾶσιν",
            sound: "PAH-seen",
            gloss: "to all",
            href: "/lexicon/G3956"
          },
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "Ἰωάννης",
            sound: "ee-oh-AN-nays",
            gloss: "John",
            href: "/lexicon/G2491"
          }
        ]
      },
      {
        title: "The Mightier One",
        body: "The comparative ἰσχυρότερος marks the coming one as stronger; βαπτίσει is future.",
        lines: [
          {
            form: "ἰσχυρότερός",
            sound: "ees-khoo-ROH-teh-ros",
            gloss: "mightier",
            href: "/lexicon/G2478"
          },
          {
            form: "μου",
            sound: "moo",
            gloss: "than me",
            href: "/lexicon/G3165"
          },
          {
            form: "ἔρχεται",
            sound: "ER-kheh-tie",
            gloss: "is coming",
            href: "/lexicon/G2064"
          },
          {
            form: "αὐτὸς",
            sound: "ow-TOS",
            gloss: "he",
            href: "/lexicon/G846"
          },
          {
            form: "βαπτίσει",
            sound: "bap-TEE-say",
            gloss: "will baptize",
            href: "/lexicon/G907"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is ἰσχυρότερος?",
        answer: "Comparative"
      },
      {
        prompt: "What tense is βαπτίσει?",
        answer: "Future"
      },
      {
        prompt: "With what will the mightier one baptize?",
        answer: "Holy Spirit and fire"
      }
    ]
  },
  {
    slug: "luke3-winnowing-fork",
    title: "The Winnowing Fork",
    aim: "διακαθᾶραι is an infinitive, and συναγαγεῖν is an infinitive.",
    practices: [
      "Say διακαθᾶραι τὴν ἅλωνα αὐτοῦ, hearing the infinitive.",
      "Say συναγαγεῖν τὸν σῖτον εἰς τὴν ἀποθήκην αὐτοῦ."
    ],
    passage: {
      reference: "Luke 3:17",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Wheat and Chaff",
        body: "The winnowing fork is already in his hand. The purpose infinitive διακαθᾶραι names the clearing, and the infinitive συναγαγεῖν the gathering of wheat."
      }
    ],
    steps: [
      {
        title: "Fork in Hand",
        body: "The image is of threshing: the fork is held, ready to clear the floor.",
        lines: [
          {
            form: "οὗ",
            sound: "hoo",
            gloss: "whose",
            href: "/lexicon/G3739"
          },
          {
            form: "τὸ",
            sound: "toh",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "πτύον",
            sound: "PTEW-on",
            gloss: "winnowing fork",
            href: "/lexicon/G4425"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "τῇ",
            sound: "tay",
            gloss: "the",
            href: "/lexicon/G3588"
          }
        ]
      },
      {
        title: "Clearing and Gathering",
        body: "The infinitive διακαθᾶραι states the purpose; the infinitive συναγαγεῖν states the result.",
        lines: [
          {
            form: "διακαθᾶραι",
            sound: "dee-a-ka-THAH-rye",
            gloss: "to clear"
          },
          {
            form: "τὴν",
            sound: "tayn",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "ἅλωνα",
            sound: "HAH-loh-na",
            gloss: "threshing floor",
            href: "/lexicon/G257"
          },
          {
            form: "συναγαγεῖν",
            sound: "soo-na-ga-GAIN",
            gloss: "to gather",
            href: "/lexicon/G4863"
          },
          {
            form: "τὸν",
            sound: "ton",
            gloss: "the",
            href: "/lexicon/G3588"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is διακαθᾶραι?",
        answer: "Infinitive"
      },
      {
        prompt: "What form is συναγαγεῖν?",
        answer: "Infinitive"
      },
      {
        prompt: "What is gathered into the barn?",
        answer: "The wheat (τὸν σῖτον)"
      }
    ]
  },
  {
    slug: "luke3-herod-locks-up-john",
    title: "Herod Adds One More",
    aim: "παρακαλῶν is a present participle and εὐηγγελίζετο is imperfect, while προσέθηκεν and κατέκλεισεν are the aorist acts.",
    practices: [
      "Say παρακαλῶν and εὐηγγελίζετο, hearing the ongoing ministry.",
      "Notice the two aorist verbs, προσέθηκεν and κατέκλεισεν."
    ],
    passage: {
      reference: "Luke 3:18–20",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Two Tenses, Two Actions",
        body: "The participle παρακαλῶν and the imperfect εὐηγγελίζετο keep John’s exhorting and preaching going. Herod’s response is told in two aorist acts, προσέθηκεν and κατέκλεισεν: he added this to all, and he shut John in prison."
      }
    ],
    steps: [
      {
        title: "John Keeps Exhorting",
        body: "The participle παρακαλῶν carries the ongoing preaching, and εὐηγγελίζετο is likewise imperfect.",
        lines: [
          {
            form: "Πολλὰ",
            sound: "pol-LA",
            gloss: "many things",
            href: "/lexicon/G4183"
          },
          {
            form: "μὲν",
            sound: "men",
            gloss: "indeed",
            href: "/lexicon/G3303"
          },
          {
            form: "οὖν",
            sound: "oon",
            gloss: "therefore",
            href: "/lexicon/G3767"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "ἕτερα",
            sound: "HE-te-ra",
            gloss: "other things",
            href: "/lexicon/G2087"
          },
          {
            form: "παρακαλῶν",
            sound: "pa-ra-ka-LOHN",
            gloss: "exhorting",
            href: "/lexicon/G3870"
          },
          {
            form: "εὐηγγελίζετο",
            sound: "ef-ayn-ghe-LEE-ze-to",
            gloss: "he was preaching good news",
            href: "/lexicon/G2097"
          }
        ]
      },
      {
        title: "Herod Shuts It Down",
        body: "After the long list of evils, Herod adds this deed to all the rest, and the second aorist states the shutting up.",
        lines: [
          {
            form: "προσέθηκεν",
            sound: "pro-SEH-thay-ken",
            gloss: "he added",
            href: "/lexicon/G4369"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "τοῦτο",
            sound: "TOO-to",
            gloss: "this",
            href: "/lexicon/G3778"
          },
          {
            form: "ἐπὶ",
            sound: "e-PEE",
            gloss: "to",
            href: "/lexicon/G1909"
          },
          {
            form: "πᾶσιν",
            sound: "PA-sin",
            gloss: "all",
            href: "/lexicon/G3956"
          },
          {
            form: "κατέκλεισεν",
            sound: "ka-TEH-kli-sen",
            gloss: "he shut up",
            href: "/lexicon/G2623"
          },
          {
            form: "τὸν Ἰωάννην",
            sound: "ton ee-o-AH-nayn",
            gloss: "John",
            href: "/lexicon/G2491"
          },
          {
            form: "ἐν φυλακῇ",
            sound: "en foo-la-KAY",
            gloss: "in prison",
            href: "/lexicon/G5438"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is εὐηγγελίζετο?",
        answer: "Imperfect"
      },
      {
        prompt: "Which verb means “he shut up”?",
        answer: "κατέκλεισεν"
      },
      {
        prompt: "What does ἐν φυλακῇ mean?",
        answer: "In prison"
      }
    ]
  },
  {
    slug: "luke3-baptized",
    title: "Baptized and Praying",
    aim: "βαπτισθῆναι and βαπτισθέντος are passive forms, and προσευχομένου is a participle.",
    practices: [
      "Say βαπτισθέντος and προσευχομένου, hearing the passive and.",
      "Notice that ἀνεῳχθῆναι is another passive infinitive in the."
    ],
    passage: {
      reference: "Luke 3:21",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Passive and Participle",
        body: "The baptizing is done to the people, so the verb is passive. While Jesus prays, the heavens are opened; the participle προσευχομένου sets that scene."
      }
    ],
    steps: [
      {
        title: "All the People Baptized",
        body: "The infinitive βαπτισθῆναι is passive, and the whole people is its subject.",
        lines: [
          {
            form: "Ἐγένετο",
            sound: "e-GE-ne-to",
            gloss: "it happened",
            href: "/lexicon/G1096"
          },
          {
            form: "δὲ",
            sound: "de",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "τῷ",
            sound: "to",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "βαπτισθῆναι",
            sound: "ba-pti-STHAY-nai",
            gloss: "to be baptized",
            href: "/lexicon/G907"
          }
        ]
      },
      {
        title: "Jesus Praying",
        body: "The participle προσευχομένου describes Jesus at prayer as the heavens open.",
        lines: [
          {
            form: "Ἰησοῦ",
            sound: "ee-ay-SOO",
            gloss: "Jesus",
            href: "/lexicon/G2424"
          },
          {
            form: "βαπτισθέντος",
            sound: "ba-pti-STHEN-tos",
            gloss: "having been baptized",
            href: "/lexicon/G907"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "προσευχομένου",
            sound: "pro-sev-kho-ME-noo",
            gloss: "praying",
            href: "/lexicon/G4336"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What voice is βαπτισθέντος?",
        answer: "Passive"
      },
      {
        prompt: "What form is προσευχομένου?",
        answer: "A participle"
      },
      {
        prompt: "What was opened?",
        answer: "The heaven (τὸν οὐρανὸν)"
      }
    ]
  },
  {
    slug: "luke3-spirit-and-voice",
    title: "Spirit and Voice",
    aim: "καταβῆναι and γενέσθαι are infinitives, and φωνή is the voice from heaven.",
    practices: [
      "Say καταβῆναι and γενέσθαι, both infinitives after.",
      "Notice that the voice is heard, a passive, before it speaks."
    ],
    passage: {
      reference: "Luke 3:22",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "Infinitives and a Passive",
        body: "Two infinitives report what happened: the Spirit descended and a voice came. The passive ἠκούσθη tells that the voice was heard."
      }
    ],
    steps: [
      {
        title: "The Spirit Descends",
        body: "The infinitive καταβῆναι depends on the opening verb, and the Spirit is its subject.",
        lines: [
          {
            form: "καταβῆναι",
            sound: "ka-ta-BAY-nai",
            gloss: "to descend",
            href: "/lexicon/G2597"
          },
          {
            form: "τὸ",
            sound: "to",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "πνεῦμα",
            sound: "PNEV-ma",
            gloss: "Spirit",
            href: "/lexicon/G4151"
          },
          {
            form: "τὸ",
            sound: "to",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "ἅγιον",
            sound: "HA-gi-on",
            gloss: "holy",
            href: "/lexicon/G40"
          }
        ]
      },
      {
        title: "A Voice from Heaven",
        body: "The second infinitive γενέσθαι introduces the voice, and φωνή names what came from heaven.",
        lines: [
          {
            form: "φωνὴν",
            sound: "fo-NAYN",
            gloss: "a voice",
            href: "/lexicon/G5456"
          },
          {
            form: "ἐξ",
            sound: "ex",
            gloss: "from",
            href: "/lexicon/G1537"
          },
          {
            form: "οὐρανοῦ",
            sound: "oo-ra-NOO",
            gloss: "heaven",
            href: "/lexicon/G3772"
          },
          {
            form: "γενέσθαι",
            sound: "ge-NE-sthai",
            gloss: "to come",
            href: "/lexicon/G1096"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is καταβῆναι?",
        answer: "An infinitive"
      },
      {
        prompt: "What does φωνήν mean?",
        answer: "Voice"
      },
      {
        prompt: "What descended like a dove?",
        answer: "The Holy Spirit"
      }
    ]
  },
  {
    slug: "luke3-genealogy",
    title: "Son of Adam, Son of God",
    aim: "ἦν is imperfect, and the son-of chain runs back to Adam, the son of God.",
    practices: [
      "Say ἦν and ὢν, noticing the imperfect and the participle of.",
      "Follow τοῦ υἱός τοῦ through several names, hearing the."
    ],
    passage: {
      reference: "Luke 3:23–38",
      href: "/word/read?book=Luke&chapter=3"
    },
    status: "ready",
    notes: [
      {
        title: "The Chain and Its End",
        body: "The genealogy repeats τοῦ before each name, a steady son-of chain. It closes not with a death notice but with Adam, τοῦ θεοῦ."
      }
    ],
    steps: [
      {
        title: "Jesus Was About Thirty",
        body: "The imperfect ἦν states Jesus’ age, with ὢν as a participle of the same verb.",
        lines: [
          {
            form: "Καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "αὐτὸς",
            sound: "af-TOS",
            gloss: "he",
            href: "/lexicon/G846"
          },
          {
            form: "ἦν",
            sound: "ayn",
            gloss: "was",
            href: "/lexicon/G1510"
          },
          {
            form: "Ἰησοῦς",
            sound: "ee-ay-SOOS",
            gloss: "Jesus",
            href: "/lexicon/G2424"
          },
          {
            form: "ὡσεὶ",
            sound: "ho-SEE",
            gloss: "about",
            href: "/lexicon/G5616"
          },
          {
            form: "τριάκοντα",
            sound: "tree-AH-kon-ta",
            gloss: "thirty",
            href: "/lexicon/G5144"
          }
        ]
      },
      {
        title: "The Son-of Chain",
        body: "Each name is joined by τοῦ, the repeated genitive article, forming the chain.",
        lines: [
          {
            form: "υἱός",
            sound: "hwee-OS",
            gloss: "son",
            href: "/lexicon/G5207"
          },
          {
            form: "Ἰωσὴφ",
            sound: "ee-o-SAYF",
            gloss: "of Joseph",
            href: "/lexicon/G2501"
          },
          {
            form: "τοῦ",
            sound: "too",
            gloss: "of the",
            href: "/lexicon/G3588"
          },
          {
            form: "Ἠλὶ",
            sound: "ay-LEE",
            gloss: "of Heli",
            href: "/lexicon/G2242"
          },
          {
            form: "τοῦ",
            sound: "too",
            gloss: "of the",
            href: "/lexicon/G3588"
          }
        ]
      },
      {
        title: "Back to Adam",
        body: "The chain reaches the first man and ends with God, not with a death notice.",
        lines: [
          {
            form: "Ἀδὰμ",
            sound: "a-DAM",
            gloss: "of Adam",
            href: "/lexicon/G76"
          },
          {
            form: "τοῦ",
            sound: "too",
            gloss: "of the",
            href: "/lexicon/G3588"
          },
          {
            form: "θεοῦ",
            sound: "thay-OO",
            gloss: "of God"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἦν?",
        answer: "Imperfect"
      },
      {
        prompt: "Whose son is the last name in the chain?",
        answer: "God’s (τοῦ θεοῦ)"
      },
      {
        prompt: "How old was Jesus about?",
        answer: "Thirty (τριάκοντα)"
      }
    ]
  },
  {
    slug: "luke4-full-of-the-spirit",
    title: "Full of the Spirit, Led by the Spirit",
    aim: "ἤγετο is imperfect passive, and πλήρης takes the genitive.",
    practices: [
      "Say ἤγετο aloud: AY-geh-to, imperfect passive, \"he was.",
      "Notice πλήρης πνεύματος ἁγίου: the adjective takes a."
    ],
    passage: {
      reference: "Luke 4:1",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Two verbs, one Spirit",
        body: "Jesus returns from the Jordan and is then led in the wilderness. The passive ἤγετο keeps the leading continuous, not a single act. The Spirit who fills also directs."
      }
    ],
    steps: [
      {
        title: "Filled and returning",
        body: "The sentence opens with the name and a description of Jesus. πλήρης is followed by the genitive πνεύματος ἁγίου, naming what fills him.",
        lines: [
          {
            form: "Ἰησοῦς",
            sound: "ee-SOO-s",
            gloss: "Jesus",
            href: "/lexicon/G2424"
          },
          {
            form: "δὲ",
            sound: "deh",
            gloss: "and, but",
            href: "/lexicon/G1161"
          },
          {
            form: "πλήρης",
            sound: "PLAY-rays",
            gloss: "full",
            href: "/lexicon/G4134"
          },
          {
            form: "πνεύματος",
            sound: "PNYOO-mah-tos",
            gloss: "of Spirit",
            href: "/lexicon/G4151"
          },
          {
            form: "ἁγίου",
            sound: "hah-GEE-oo",
            gloss: "of holy",
            href: "/lexicon/G40"
          }
        ]
      },
      {
        title: "Led in the wilderness",
        body: "ἤγετο is imperfect passive: he was being led. The leading is by the Spirit, and its setting is the wilderness.",
        lines: [
          {
            form: "ἤγετο",
            sound: "AY-geh-to",
            gloss: "he was being led",
            href: "/lexicon/G71"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "τῷ",
            sound: "toh",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "πνεύματι",
            sound: "PNYOO-mah-tee",
            gloss: "Spirit",
            href: "/lexicon/G4151"
          },
          {
            form: "ἐρήμῳ",
            sound: "eh-RAY-moh",
            gloss: "wilderness",
            href: "/lexicon/G2048"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense and voice is ἤγετο?",
        answer: "Imperfect passive"
      },
      {
        prompt: "What case does πλήρης take here?",
        answer: "Genitive"
      },
      {
        prompt: "Where was Jesus led?",
        answer: "In the wilderness"
      }
    ]
  },
  {
    slug: "luke4-tempted",
    title: "Tempted Forty Days",
    aim: "πειραζόμενος is a participle, while οὐκ ἔφαγεν is the aorist main verb.",
    practices: [
      "Say πειραζόμενος: pay-rah-ZOH-meh-nos, a present passive.",
      "Notice οὐκ ἔφαγεν οὐδέν: the aorist verb with its negative."
    ],
    passage: {
      reference: "Luke 4:2",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Participle and main verb",
        body: "The participle describes the circumstances of the forty days. The main verb ἔφαγεν states the plain fact: he ate nothing. Hunger comes only after the days are completed."
      }
    ],
    steps: [
      {
        title: "Forty days of testing",
        body: "The time phrase comes first, then the participle πειραζόμενος with its agent ὑπὸ τοῦ διαβόλου. The participle agrees with the subject and describes what was happening.",
        lines: [
          {
            form: "ἡμέρας",
            sound: "hay-MEH-rahs",
            gloss: "days",
            href: "/lexicon/G2250"
          },
          {
            form: "τεσσεράκοντα",
            sound: "tes-seh-RAH-kon-tah",
            gloss: "forty",
            href: "/lexicon/G5062"
          },
          {
            form: "πειραζόμενος",
            sound: "pay-rah-ZOH-meh-nos",
            gloss: "being tempted",
            href: "/lexicon/G3985"
          },
          {
            form: "ὑπὸ",
            sound: "hoo-POH",
            gloss: "by",
            href: "/lexicon/G5259"
          },
          {
            form: "τοῦ",
            sound: "too",
            gloss: "the",
            href: "/lexicon/G3588"
          }
        ]
      },
      {
        title: "He ate nothing",
        body: "οὐκ ἔφαγεν is the aorist main verb, negated. The phrase ἐν ταῖς ἡμέραις ἐκείναις marks the period, and only after it does ἐπείνασεν follow.",
        lines: [
          {
            form: "οὐκ",
            sound: "ook",
            gloss: "not",
            href: "/lexicon/G3756"
          },
          {
            form: "ἔφαγεν",
            sound: "EH-fah-gen",
            gloss: "he ate",
            href: "/lexicon/G5315"
          },
          {
            form: "οὐδὲν",
            sound: "oo-DEN",
            gloss: "nothing",
            href: "/lexicon/G3762"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "ἐκείναις",
            sound: "eh-KAY-nais",
            gloss: "those",
            href: "/lexicon/G1565"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What kind of word is πειραζόμενος?",
        answer: "A participle"
      },
      {
        prompt: "What is the aorist main verb in the second clause?",
        answer: "ἔφαγεν"
      },
      {
        prompt: "When did Jesus become hungry?",
        answer: "When the days were completed"
      }
    ]
  },
  {
    slug: "luke4-stone-to-bread",
    title: "Stone, Bread, and Scripture",
    aim: "ἀπεκρίθη is the aorist main verb, and γέγραπται is perfect.",
    practices: [
      "Say ἀποκριθεὶς: ah-poh-kree-THEES, an aorist passive.",
      "Say γέγραπται: GEH-grap-tai, perfect, \"it stands written.\""
    ],
    passage: {
      reference: "Luke 4:3–4",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Answering with a participle",
        body: "The devil's words come first, with εἶπεν as the main verb. Jesus answers with the participle ἀποκριθεὶς and then cites Scripture. γέγραπται is perfect: the writing stands."
      }
    ],
    steps: [
      {
        title: "The devil speaks",
        body: "εἶπεν introduces the challenge. The condition εἰ υἱὸς εἶ τοῦ θεοῦ leads to the command εἰπὲ τῷ λίθῳ τούτῳ.",
        lines: [
          {
            form: "εἶπεν",
            sound: "EE-pen",
            gloss: "he said",
            href: "/lexicon/G2036"
          },
          {
            form: "δὲ",
            sound: "deh",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "αὐτῷ",
            sound: "ow-TOH",
            gloss: "to him",
            href: "/lexicon/G846"
          },
          {
            form: "ὁ",
            sound: "hoh",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "διάβολος",
            sound: "dee-AH-boh-los",
            gloss: "devil",
            href: "/lexicon/G1228"
          }
        ]
      },
      {
        title: "Jesus answers",
        body: "ἀπεκρίθη is the aorist main verb, not a participle. The quotation follows with ὅτι, and γέγραπται is perfect.",
        lines: [
          {
            form: "ἀπεκρίθη",
            sound: "ah-peh-KREE-thay",
            gloss: "he answered",
            href: "/lexicon/G611"
          },
          {
            form: "πρὸς",
            sound: "pros",
            gloss: "to",
            href: "/lexicon/G4314"
          },
          {
            form: "αὐτὸν",
            sound: "ow-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "γέγραπται",
            sound: "GEH-grap-tai",
            gloss: "it is written",
            href: "/lexicon/G1125"
          },
          {
            form: "ὅτι",
            sound: "HOH-tee",
            gloss: "that",
            href: "/lexicon/G3754"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἀπεκρίθη?",
        answer: "Aorist"
      },
      {
        prompt: "What tense is γέγραπται?",
        answer: "Perfect"
      },
      {
        prompt: "What is the devil told to command the stone to become?",
        answer: "Bread"
      }
    ]
  },
  {
    slug: "luke4-kingdoms",
    title: "Kingdoms Shown in a Moment",
    aim: "ἀναγαγών is a participle, and προσκυνήσῃς is aorist subjunctive.",
    practices: [
      "Say ἀναγαγών: ah-nah-gah-GOHN, an aorist participle.",
      "Say προσκυνήσῃς: pros-koo-NAY-says, aorist subjunctive."
    ],
    passage: {
      reference: "Luke 4:5–7",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Participles leading to a condition",
        body: "The participles ἀναγαγών and δείξας set the scene before the devil speaks. His offer ends with ἐὰν προσκυνήσῃς, an aorist subjunctive in a conditional clause. The glory is offered on a condition."
      }
    ],
    steps: [
      {
        title: "Led up and shown",
        body: "The participle ἀναγαγών describes the devil’s leading before the main verb ἔδειξεν. The kingdoms are shown ἐν στιγμῇ χρόνου, in a moment of time.",
        lines: [
          {
            form: "ἀναγαγὼν",
            sound: "ah-nah-gah-GOHN",
            gloss: "having led up",
            href: "/lexicon/G321"
          },
          {
            form: "αὐτὸν",
            sound: "ow-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "ἔδειξεν",
            sound: "EH-deyk-sen",
            gloss: "he showed",
            href: "/lexicon/G1166"
          },
          {
            form: "πάσας",
            sound: "PAH-sahs",
            gloss: "all",
            href: "/lexicon/G3956"
          },
          {
            form: "βασιλείας",
            sound: "bah-see-LEE-ahs",
            gloss: "kingdoms",
            href: "/lexicon/G932"
          }
        ]
      },
      {
        title: "The condition",
        body: "The offer is stated with δώσω and the authority and glory. The condition uses ἐὰν with the aorist subjunctive προσκυνήσῃς, and the result is ἔσται.",
        lines: [
          {
            form: "προσκυνήσῃς",
            sound: "pros-koo-NAY-says",
            gloss: "you worship",
            href: "/lexicon/G4352"
          },
          {
            form: "σοὶ",
            sound: "soy",
            gloss: "to you",
            href: "/lexicon/G4771"
          },
          {
            form: "δώσω",
            sound: "DOH-soh",
            gloss: "I will give",
            href: "/lexicon/G1325"
          },
          {
            form: "ἐξουσίαν",
            sound: "ex-oo-SEE-an",
            gloss: "authority",
            href: "/lexicon/G1849"
          },
          {
            form: "ταύτην",
            sound: "TOW-tayn",
            gloss: "this",
            href: "/lexicon/G3778"
          },
          {
            form: "ἅπασαν",
            sound: "HAH-pah-sahn",
            gloss: "all",
            href: "/lexicon/G537"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What kind of word is ἀναγαγών?",
        answer: "A participle"
      },
      {
        prompt: "What mood is προσκυνήσῃς?",
        answer: "Aorist subjunctive"
      },
      {
        prompt: "What does the devil promise if Jesus worships him?",
        answer: "All this authority and glory will be his"
      }
    ]
  },
  {
    slug: "luke4-worship-the-lord",
    title: "Answering with a participle",
    aim: "ἀποκριθεὶς is a participle, and προσκυνήσεις is future.",
    practices: [
      "Say ἀποκριθεὶς aloud, then notice it agrees with the one.",
      "Say προσκυνήσεις and hear the future ending -σεις."
    ],
    passage: {
      reference: "Luke 4:8",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Two verb shapes",
        body: "The answering is a participle, an accompanying action. The worship is future, a command looking forward. Machen treats both forms early. Read each aloud before parsing."
      }
    ],
    steps: [
      {
        title: "The answering participle",
        body: "The participle comes first and names the one who answers. It is not the main verb.",
        lines: [
          {
            form: "ἀποκριθεὶς",
            sound: "a-po-kri-THAYS",
            gloss: "having answered",
            href: "/lexicon/G611"
          },
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "Ἰησοῦς",
            sound: "ee-SOOce",
            gloss: "Jesus",
            href: "/lexicon/G2424"
          },
          {
            form: "εἶπεν",
            sound: "AY-pen",
            gloss: "he said",
            href: "/lexicon/G2036"
          }
        ]
      },
      {
        title: "The future worship",
        body: "The future form carries the force of a command here. Note the ending -σεις.",
        lines: [
          {
            form: "κύριον",
            sound: "KOO-ree-on",
            gloss: "Lord",
            href: "/lexicon/G2962"
          },
          {
            form: "τὸν",
            sound: "ton",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "θεόν",
            sound: "theh-ON",
            gloss: "God",
            href: "/lexicon/G2316"
          },
          {
            form: "σου",
            sound: "soo",
            gloss: "your",
            href: "/lexicon/G4771"
          },
          {
            form: "προσκυνήσεις",
            sound: "pros-koo-NAY-sace",
            gloss: "you shall worship",
            href: "/lexicon/G4352"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is ἀποκριθεὶς?",
        answer: "A participle"
      },
      {
        prompt: "What tense is προσκυνήσεις?",
        answer: "Future"
      },
      {
        prompt: "Which word means 'God'?",
        answer: "θεόν"
      }
    ]
  },
  {
    slug: "luke4-pinnacle",
    title: "Aorist and perfect together",
    aim: "ἤγαγεν is aorist, βάλε is an aorist imperative, and γέγραπται is perfect.",
    practices: [
      "Say ἤγαγεν and βάλε, hearing the aorist forms side by side.",
      "Say γέγραπται and notice the perfect reduplication."
    ],
    passage: {
      reference: "Luke 4:9–11",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Three verb shapes",
        body: "The leading and the throwing are aorist, one a statement and one a command. The writing stands perfect, a finished word still in force. Read each aloud before parsing."
      }
    ],
    steps: [
      {
        title: "Leading and throwing",
        body: "The aorist narrates the leading; the imperative commands the throw. Both are aorist.",
        lines: [
          {
            form: "Ἤγαγεν",
            sound: "AY-ga-gen",
            gloss: "he led",
            href: "/lexicon/G71"
          },
          {
            form: "δὲ",
            sound: "deh",
            gloss: "and",
            href: "/lexicon/G1161"
          },
          {
            form: "αὐτὸν",
            sound: "af-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "εἰς",
            sound: "ace",
            gloss: "into",
            href: "/lexicon/G1519"
          },
          {
            form: "Ἰερουσαλὴμ",
            sound: "ee-e-roo-sa-LAYM",
            gloss: "Jerusalem",
            href: "/lexicon/G2419"
          },
          {
            form: "βάλε",
            sound: "BA-le",
            gloss: "throw",
            href: "/lexicon/G906"
          }
        ]
      },
      {
        title: "The perfect writing",
        body: "The perfect γέγραπται presents a word already written and standing.",
        lines: [
          {
            form: "γέγραπται",
            sound: "GEH-grap-tay",
            gloss: "it is written",
            href: "/lexicon/G1125"
          },
          {
            form: "γὰρ",
            sound: "gar",
            gloss: "for",
            href: "/lexicon/G1063"
          },
          {
            form: "ὅτι",
            sound: "HO-tee",
            gloss: "that",
            href: "/lexicon/G3754"
          },
          {
            form: "τοῖς",
            sound: "tace",
            gloss: "to the",
            href: "/lexicon/G3588"
          },
          {
            form: "ἀγγέλοις",
            sound: "an-GEH-loce",
            gloss: "angels",
            href: "/lexicon/G32"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἤγαγεν?",
        answer: "Aorist"
      },
      {
        prompt: "What form is βάλε?",
        answer: "Aorist imperative"
      },
      {
        prompt: "What tense is γέγραπται?",
        answer: "Perfect"
      }
    ]
  },
  {
    slug: "luke4-do-not-test",
    title: "Answering and saying",
    aim: "ἀποκριθεὶς is a participle, and εἴρηται is perfect.",
    practices: [
      "Say ἀποκριθεὶς and notice it agrees with Jesus.",
      "Say εἴρηται and hear the perfect reduplication."
    ],
    passage: {
      reference: "Luke 4:12",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Participle and perfect",
        body: "The answering is a participle, an accompanying action. The saying is perfect, a word already spoken and standing. Read both aloud before parsing."
      }
    ],
    steps: [
      {
        title: "The answering participle",
        body: "The participle comes first and names the one who answers. It is not the main verb.",
        lines: [
          {
            form: "Καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "ἀποκριθεὶς",
            sound: "a-po-kri-THAYS",
            gloss: "having answered",
            href: "/lexicon/G611"
          },
          {
            form: "εἶπεν",
            sound: "AY-pen",
            gloss: "he said",
            href: "/lexicon/G2036"
          },
          {
            form: "αὐτῷ",
            sound: "af-TOH",
            gloss: "to him",
            href: "/lexicon/G846"
          }
        ]
      },
      {
        title: "The perfect saying",
        body: "The perfect εἴρηται presents a word already spoken and still standing.",
        lines: [
          {
            form: "ὅτι",
            sound: "HO-tee",
            gloss: "that",
            href: "/lexicon/G3754"
          },
          {
            form: "εἴρηται",
            sound: "AY-ray-tie",
            gloss: "it is said",
            href: "/lexicon/G2046"
          },
          {
            form: "οὐκ",
            sound: "ook",
            gloss: "not",
            href: "/lexicon/G3756"
          },
          {
            form: "ἐκπειράσεις",
            sound: "ek-pay-RA-sace",
            gloss: "you shall test",
            href: "/lexicon/G1598"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is ἀποκριθεὶς?",
        answer: "A participle"
      },
      {
        prompt: "What tense is εἴρηται?",
        answer: "Perfect"
      },
      {
        prompt: "Which word means 'you shall test'?",
        answer: "ἐκπειράσεις"
      }
    ]
  },
  {
    slug: "luke4-return-to-galilee",
    title: "Finishing and returning",
    aim: "συντελέσας is a participle, while ἀπέστη and ὑπέστρεψεν are aorist mains.",
    practices: [
      "Say συντελέσας and notice it is a participle, not the main.",
      "Say ἀπέστη and ὑπέστρεψεν, hearing two aorist mains."
    ],
    passage: {
      reference: "Luke 4:13–15",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Participle and mains",
        body: "The finishing is a participle, an accompanying action. The departing and returning are aorist main verbs. Read each aloud before parsing."
      }
    ],
    steps: [
      {
        title: "The finishing participle",
        body: "The participle names the completed action that sets up the main verb.",
        lines: [
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "συντελέσας",
            sound: "soon-teh-LEH-sas",
            gloss: "having finished",
            href: "/lexicon/G4931"
          },
          {
            form: "πάντα",
            sound: "PAN-ta",
            gloss: "every",
            href: "/lexicon/G3956"
          },
          {
            form: "πειρασμὸν",
            sound: "pay-ras-MON",
            gloss: "temptation",
            href: "/lexicon/G3986"
          }
        ]
      },
      {
        title: "The aorist mains",
        body: "The departing and the returning are both aorist main verbs.",
        lines: [
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "διάβολος",
            sound: "thee-A-bo-los",
            gloss: "devil",
            href: "/lexicon/G1228"
          },
          {
            form: "ἀπέστη",
            sound: "a-PEH-stay",
            gloss: "he departed",
            href: "/lexicon/G868"
          },
          {
            form: "ἀπ᾽",
            sound: "ap",
            gloss: "from",
            href: "/lexicon/G575"
          },
          {
            form: "αὐτοῦ",
            sound: "af-TOO",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "ὑπέστρεψεν",
            sound: "hoo-PES-tre-psen",
            gloss: "he returned",
            href: "/lexicon/G5290"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is συντελέσας?",
        answer: "A participle"
      },
      {
        prompt: "What tense is ἀπέστη?",
        answer: "Aorist"
      },
      {
        prompt: "What tense is ὑπέστρεψεν?",
        answer: "Aorist"
      }
    ]
  },
  {
    slug: "luke4-nazareth-scroll",
    title: "He Came to Nazareth",
    aim: "ἦλθεν and εἰσῆλθεν are aorist verbs, and ἀνέστη is aorist.",
    practices: [
      "Say ἦλθεν and εἰσῆλθεν aloud, hearing the aorist endings.",
      "Notice ἀνέστη beside ἀναγνῶναι: one finite verb, one."
    ],
    passage: {
      reference: "Luke 4:16–17",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Aorist Narrative",
        body: "Luke strings aorists together to move the scene: he came, he entered, he stood up. Each reports a single act, not a lingering state. The reading infinitive ἀναγνῶναι names the purpose of standing."
      }
    ],
    steps: [
      {
        title: "Coming and Entering",
        body: "Two aorist verbs carry Jesus into the synagogue. The first names the town, the second the building.",
        lines: [
          {
            form: "ἦλθεν",
            sound: "AYL-then",
            gloss: "he came",
            note: "aorist of ἔρχομαι",
            href: "/lexicon/G2064"
          },
          {
            form: "εἰσῆλθεν",
            sound: "ace-AY-then",
            gloss: "he entered",
            note: "aorist of εἰσέρχομαι",
            href: "/lexicon/G1525"
          },
          {
            form: "εἰς",
            sound: "ace",
            gloss: "into",
            href: "/lexicon/G1519"
          },
          {
            form: "τὴν",
            sound: "tayn",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "συναγωγὴν",
            sound: "soo-nah-go-GAYN",
            gloss: "synagogue",
            href: "/lexicon/G4864"
          }
        ]
      },
      {
        title: "Standing to Read",
        body: "The aorist ἀνέστη reports the single act of standing. The infinitive that follows gives the purpose.",
        lines: [
          {
            form: "ἀνέστη",
            sound: "ah-NESS-tay",
            gloss: "he stood up",
            note: "aorist of ἀνίστημι",
            href: "/lexicon/G450"
          },
          {
            form: "ἀναγνῶναι",
            sound: "ah-nah-GNO-nig",
            gloss: "to read aloud",
            note: "aorist infinitive",
            href: "/lexicon/G314"
          },
          {
            form: "καὶ",
            sound: "kye",
            gloss: "and",
            href: "/lexicon/G2532"
          },
          {
            form: "ἐπεδόθη",
            sound: "eh-peh-DO-thay",
            gloss: "was given",
            note: "aorist passive",
            href: "/lexicon/G1929"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἦλθεν?",
        answer: "Aorist."
      },
      {
        prompt: "What tense is εἰσῆλθεν?",
        answer: "Aorist."
      },
      {
        prompt: "What form is ἀνέστη?",
        answer: "Aorist active."
      }
    ]
  },
  {
    slug: "luke4-anointed",
    title: "Anointed and Sent",
    aim: "ἔχρισέν and ἀπέσταλκέν are perfect verbs, while κηρύξαι and ἀποστεῖλαι are infinitives.",
    practices: [
      "Say ἔχρισέν and ἀπέσταλκέν, noting the perfect's doubled.",
      "Say κηρύξαι and ἀποστεῖλαι as infinitives of purpose."
    ],
    passage: {
      reference: "Luke 4:18–19",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Perfect and Purpose",
        body: "The two perfects state completed acts with lasting result: anointing and sending. The infinitives then name what the anointed, sent one is to do. Robertson notes the perfect's emphasis on abiding effect."
      }
    ],
    steps: [
      {
        title: "Completed Acts",
        body: "The perfects stand first, grounding the mission in what has already been done.",
        lines: [
          {
            form: "ἔχρισέν",
            sound: "EH-khree-sen",
            gloss: "he anointed",
            note: "perfect of χρίω",
            href: "/lexicon/G5548"
          },
          {
            form: "με",
            sound: "meh",
            gloss: "me",
            href: "/lexicon/G3165"
          },
          {
            form: "ἀπέσταλκέν",
            sound: "ah-PESS-tahl-ken",
            gloss: "he has sent",
            note: "perfect of ἀποστέλλω",
            href: "/lexicon/G649"
          },
          {
            form: "με",
            sound: "meh",
            gloss: "me",
            href: "/lexicon/G3165"
          }
        ]
      },
      {
        title: "Infinitives of Mission",
        body: "Two infinitives spell out the sending: to herald and to set free.",
        lines: [
          {
            form: "κηρύξαι",
            sound: "kay-ROOK-sig",
            gloss: "to proclaim",
            note: "aorist infinitive",
            href: "/lexicon/G2784"
          },
          {
            form: "αἰχμαλώτοις",
            sound: "aikh-mah-LO-tace",
            gloss: "to captives",
            href: "/lexicon/G164"
          },
          {
            form: "ἄφεσιν",
            sound: "AH-feh-sin",
            gloss: "release",
            href: "/lexicon/G859"
          },
          {
            form: "ἀποστεῖλαι",
            sound: "ah-po-STAY-lig",
            gloss: "to send out",
            note: "aorist infinitive",
            href: "/lexicon/G649"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἔχρισέν?",
        answer: "Perfect."
      },
      {
        prompt: "What tense is ἀπέσταλκέν?",
        answer: "Perfect."
      },
      {
        prompt: "What form is κηρύξαι?",
        answer: "Aorist infinitive."
      }
    ]
  },
  {
    slug: "luke4-eyes-fixed",
    title: "Eyes Fixed on Him",
    aim: "πτύξας is a participle, ἤρξατο is aorist, and ἐθαύμαζον is imperfect.",
    practices: [
      "Say πτύξας and ἀποδοὺς as aorist participles of attendant.",
      "Say ἐθαύμαζον slowly, hearing the imperfect's ongoing sense."
    ],
    passage: {
      reference: "Luke 4:20–22",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Participle, Aorist, Imperfect",
        body: "The participles πτύξας and ἀποδοὺς describe actions accompanying the main verb. ἤρξατο is aorist, a single start. ἐθαύμαζον is imperfect, an ongoing marveling."
      }
    ],
    steps: [
      {
        title: "Rolling and Giving Back",
        body: "Two aorist participles frame the closing of the book before the main verb.",
        lines: [
          {
            form: "πτύξας",
            sound: "PTEEK-sahs",
            gloss: "having rolled up",
            note: "aorist participle",
            href: "/lexicon/G4428"
          },
          {
            form: "τὸ",
            sound: "to",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "βιβλίον",
            sound: "bib-LEE-on",
            gloss: "scroll",
            href: "/lexicon/G975"
          },
          {
            form: "ἀποδοὺς",
            sound: "ah-po-DOOS",
            gloss: "having given back",
            note: "aorist participle",
            href: "/lexicon/G591"
          }
        ]
      },
      {
        title: "Beginning and Marveling",
        body: "ἤρξατο marks a single beginning; ἐθαύμαζον marks continuing wonder.",
        lines: [
          {
            form: "ἤρξατο",
            sound: "AYR-ksah-to",
            gloss: "he began",
            note: "aorist of ἄρχω",
            href: "/lexicon/G757"
          },
          {
            form: "λέγειν",
            sound: "LEH-gayn",
            gloss: "to say",
            href: "/lexicon/G3004"
          },
          {
            form: "ἐθαύμαζον",
            sound: "eh-THAU-mah-zon",
            gloss: "they were marveling",
            note: "imperfect",
            href: "/lexicon/G2296"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is πτύξας?",
        answer: "Aorist participle."
      },
      {
        prompt: "What tense is ἤρξατο?",
        answer: "Aorist."
      },
      {
        prompt: "What tense is ἐθαύμαζον?",
        answer: "Imperfect."
      }
    ]
  },
  {
    slug: "luke4-physician",
    title: "Physician, Heal Yourself",
    aim: "ποίησον is an aorist imperative, and δεκτός means acceptable.",
    practices: [
      "Say ποίησον and θεράπευσον as aorist imperatives.",
      "Notice δεκτός standing beside προφήτης."
    ],
    passage: {
      reference: "Luke 4:23–24",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Commands and Acceptance",
        body: "The aorist imperatives θεράπευσον and ποίησον give sharp, single commands. δεκτός is an adjective of acceptance, here denied to a prophet at home."
      }
    ],
    steps: [
      {
        title: "The Proverb's Commands",
        body: "Two aorist imperatives put the challenge in direct speech.",
        lines: [
          {
            form: "ἰατρέ",
            sound: "ee-ah-TREH",
            gloss: "physician",
            href: "/lexicon/G2395"
          },
          {
            form: "θεράπευσον",
            sound: "theh-RAH-peu-son",
            gloss: "heal",
            note: "aorist imperative",
            href: "/lexicon/G2323"
          },
          {
            form: "σεαυτόν",
            sound: "seh-au-TON",
            gloss: "yourself",
            href: "/lexicon/G4771"
          },
          {
            form: "ποίησον",
            sound: "POY-ay-son",
            gloss: "do",
            note: "aorist imperative",
            href: "/lexicon/G4160"
          }
        ]
      },
      {
        title: "Not Acceptable",
        body: "The saying turns on the adjective δεκτός, denied in the prophet's own town.",
        lines: [
          {
            form: "οὐδεὶς",
            sound: "oo-DACE",
            gloss: "no one",
            href: "/lexicon/G3762"
          },
          {
            form: "προφήτης",
            sound: "pro-FAY-tace",
            gloss: "prophet",
            href: "/lexicon/G4396"
          },
          {
            form: "δεκτός",
            sound: "dek-TOSS",
            gloss: "acceptable",
            href: "/lexicon/G1184"
          },
          {
            form: "ἐστιν",
            sound: "ESS-tin",
            gloss: "is",
            href: "/lexicon/G1510"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is ποίησον?",
        answer: "Aorist imperative."
      },
      {
        prompt: "What does δεκτός mean?",
        answer: "Acceptable."
      },
      {
        prompt: "What form is θεράπευσον?",
        answer: "Aorist imperative."
      }
    ]
  },
  {
    slug: "luke4-widow-and-naaman",
    title: "Shut and Sent",
    aim: "ἐκλείσθη and ἐπέμφθη are aorist passive verbs.",
    practices: [
      "Say ἐκλείσθη, noticing the -θη- passive ending.",
      "Say ἐπέμφθη, then compare it with the active ἔπεμψεν."
    ],
    passage: {
      reference: "Luke 4:25–27",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Passive -θη-",
        body: "Both verbs end in -θη, the aorist passive marker. The subject receives the action: the sky was shut, Elijah was sent. Machen lists this form among the aorist passives."
      }
    ],
    steps: [
      {
        title: "The shut sky",
        body: "The heavens were closed for three years and six months. The verb is aorist passive, so the sky is what was shut.",
        lines: [
          {
            form: "ἐκλείσθη",
            sound: "ek-LEE-sthay",
            gloss: "was shut",
            href: "/lexicon/G2808"
          },
          {
            form: "ὁ",
            sound: "ho",
            gloss: "the",
            href: "/lexicon/G3588"
          },
          {
            form: "οὐρανὸς",
            sound: "oo-ra-NOS",
            gloss: "sky",
            href: "/lexicon/G3772"
          },
          {
            form: "ἔτη",
            sound: "EH-tay",
            gloss: "years",
            href: "/lexicon/G2094"
          },
          {
            form: "τρία",
            sound: "TREE-ah",
            gloss: "three",
            href: "/lexicon/G5140"
          }
        ]
      },
      {
        title: "The sent prophet",
        body: "Elijah was not sent to any of them. Again the verb is aorist passive, and the dative phrase names the exception.",
        lines: [
          {
            form: "ἐπέμφθη",
            sound: "e-PEMF-thay",
            gloss: "was sent",
            href: "/lexicon/G3992"
          },
          {
            form: "Ἠλίας",
            sound: "ay-LEE-as",
            gloss: "Elijah",
            href: "/lexicon/G2243"
          },
          {
            form: "πρὸς",
            sound: "pros",
            gloss: "to",
            href: "/lexicon/G4314"
          },
          {
            form: "γυναῖκα",
            sound: "goo-NIG-kah",
            gloss: "a woman",
            href: "/lexicon/G1135"
          },
          {
            form: "χήραν",
            sound: "KHAY-ran",
            gloss: "a widow",
            href: "/lexicon/G5503"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What kind of verb is ἐκλείσθη?",
        answer: "Aorist passive"
      },
      {
        prompt: "What kind of verb is ἐπέμφθη?",
        answer: "Aorist passive"
      },
      {
        prompt: "Who was sent to the widow of Zarephath?",
        answer: "Elijah"
      }
    ]
  },
  {
    slug: "luke4-passed-through",
    title: "Filled and Passing",
    aim: "ἐπλήσθησαν is aorist passive, ἐξέβαλον is aorist, and διελθὼν is a participle.",
    practices: [
      "Say ἐπλήσθησαν, hearing the -θη- passive ending.",
      "Say διελθὼν and notice the -ών participle ending."
    ],
    passage: {
      reference: "Luke 4:28–30",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Three verb shapes",
        body: "The crowd was filled (aorist passive), then they drove him out (aorist). He passed through as a participle, the action that closes the scene."
      }
    ],
    steps: [
      {
        title: "Filled with wrath",
        body: "All in the synagogue were filled. The aorist passive verb takes its subject from the crowd, and θυμοῦ names what filled them.",
        lines: [
          {
            form: "ἐπλήσθησαν",
            sound: "e-PLEE-sthay-san",
            gloss: "were filled",
            href: "/lexicon/G4130"
          },
          {
            form: "πάντες",
            sound: "PAN-tes",
            gloss: "all",
            href: "/lexicon/G3956"
          },
          {
            form: "θυμοῦ",
            sound: "thoo-MOO",
            gloss: "of wrath",
            href: "/lexicon/G2372"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "τῇ",
            sound: "tay",
            gloss: "the",
            href: "/lexicon/G3588"
          }
        ]
      },
      {
        title: "Driven out, passing through",
        body: "They drove him out with an aorist verb. Then he passed through their midst, the participle describing how he went.",
        lines: [
          {
            form: "ἐξέβαλον",
            sound: "ex-EH-ba-lon",
            gloss: "they drove out",
            href: "/lexicon/G1544"
          },
          {
            form: "αὐτὸν",
            sound: "af-TON",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "διελθὼν",
            sound: "dee-el-THONE",
            gloss: "having passed through",
            href: "/lexicon/G1330"
          },
          {
            form: "διὰ",
            sound: "dee-AH",
            gloss: "through",
            href: "/lexicon/G1223"
          },
          {
            form: "μέσου",
            sound: "MEH-soo",
            gloss: "midst",
            href: "/lexicon/G3319"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What kind of verb is ἐπλήσθησαν?",
        answer: "Aorist passive"
      },
      {
        prompt: "What kind of verb is ἐξέβαλον?",
        answer: "Aorist"
      },
      {
        prompt: "What kind of word is διελθὼν?",
        answer: "A participle"
      }
    ]
  },
  {
    slug: "luke4-capernaum",
    title: "Down and Teaching",
    aim: "κατῆλθεν is aorist, while ἦν διδάσκων is an imperfect periphrastic.",
    practices: [
      "Say κατῆλθεν, noticing the aorist ending -εν.",
      "Say ἦν διδάσκων as two words, an imperfect with a."
    ],
    passage: {
      reference: "Luke 4:31–32",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Periphrastic imperfect",
        body: "The imperfect ἦν with the participle διδάσκων makes one continuous past action: he was teaching. Robertson calls this a periphrastic construction."
      }
    ],
    steps: [
      {
        title: "He went down",
        body: "The aorist κατῆλθεν reports the journey as a single event. The destination is named with εἰς and the city.",
        lines: [
          {
            form: "κατῆλθεν",
            sound: "kat-AYL-then",
            gloss: "he went down",
            href: "/lexicon/G2718"
          },
          {
            form: "εἰς",
            sound: "ece",
            gloss: "to",
            href: "/lexicon/G1519"
          },
          {
            form: "Καφαρναοὺμ",
            sound: "ka-far-na-OOM",
            gloss: "Capernaum",
            href: "/lexicon/G2584"
          },
          {
            form: "πόλιν",
            sound: "PO-lin",
            gloss: "a city",
            href: "/lexicon/G4172"
          },
          {
            form: "τῆς",
            sound: "tays",
            gloss: "of the",
            href: "/lexicon/G3588"
          }
        ]
      },
      {
        title: "He was teaching",
        body: "The imperfect ἦν and the participle διδάσκων together describe ongoing teaching. The Sabbath phrase follows.",
        lines: [
          {
            form: "ἦν",
            sound: "ane",
            gloss: "he was",
            href: "/lexicon/G1510"
          },
          {
            form: "διδάσκων",
            sound: "dee-DAS-kone",
            gloss: "teaching",
            href: "/lexicon/G1321"
          },
          {
            form: "αὐτοὺς",
            sound: "af-TOOS",
            gloss: "them",
            href: "/lexicon/G846"
          },
          {
            form: "ἐν",
            sound: "en",
            gloss: "in",
            href: "/lexicon/G1722"
          },
          {
            form: "τοῖς",
            sound: "toys",
            gloss: "the",
            href: "/lexicon/G3588"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is κατῆλθεν?",
        answer: "Aorist"
      },
      {
        prompt: "What two words make the periphrastic imperfect?",
        answer: "ἦν and διδάσκων"
      },
      {
        prompt: "What does ἦν διδάσκων mean together?",
        answer: "He was teaching"
      }
    ]
  },
  {
    slug: "luke4-unclean-spirit",
    title: "Cried, Rebuked, Came Out",
    aim: "ἀνέκραξεν, ἐπετίμησεν, and ἐξῆλθεν are all aorist verbs.",
    practices: [
      "Say ἀνέκραξεν, noticing the aorist ending -εν.",
      "Say ἐπετίμησεν and ἐξῆλθεν, both aorist."
    ],
    passage: {
      reference: "Luke 4:33–37",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Aorist sequence",
        body: "The three aorists report the scene in order: the spirit cried out, Jesus rebuked it, and it came out. Each verb views its action as a single event."
      }
    ],
    steps: [
      {
        title: "The cry",
        body: "The man with the unclean spirit cried out with a loud voice. The aorist ἀνέκραξεν presents the cry as one act.",
        lines: [
          {
            form: "ἀνέκραξεν",
            sound: "a-NEH-krax-en",
            gloss: "he cried out",
            href: "/lexicon/G349"
          },
          {
            form: "φωνῇ",
            sound: "fo-NAY",
            gloss: "with a voice",
            href: "/lexicon/G5456"
          },
          {
            form: "μεγάλῃ",
            sound: "meh-GA-lay",
            gloss: "loud",
            href: "/lexicon/G3173"
          },
          {
            form: "πνεῦμα",
            sound: "PNOO-mah",
            gloss: "a spirit",
            href: "/lexicon/G4151"
          },
          {
            form: "ἀκαθάρτου",
            sound: "a-ka-THAR-too",
            gloss: "unclean",
            href: "/lexicon/G169"
          }
        ]
      },
      {
        title: "Rebuked and out",
        body: "Jesus rebuked the spirit with an aorist verb, and it came out with another. The command ἔξελθε stands between them.",
        lines: [
          {
            form: "ἐπετίμησεν",
            sound: "e-peh-TEE-may-sen",
            gloss: "he rebuked",
            href: "/lexicon/G2008"
          },
          {
            form: "αὐτῷ",
            sound: "af-TOE",
            gloss: "him",
            href: "/lexicon/G846"
          },
          {
            form: "ἔξελθε",
            sound: "EX-el-theh",
            gloss: "come out",
            href: "/lexicon/G1831"
          },
          {
            form: "ἐξῆλθεν",
            sound: "ex-AYLT-hen",
            gloss: "it came out",
            href: "/lexicon/G1831"
          },
          {
            form: "ἀπ᾽",
            sound: "ap",
            gloss: "from",
            href: "/lexicon/G575"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What tense is ἀνέκραξεν?",
        answer: "Aorist"
      },
      {
        prompt: "What tense is ἐπετίμησεν?",
        answer: "Aorist"
      },
      {
        prompt: "What tense is ἐξῆλθεν?",
        answer: "Aorist"
      }
    ]
  },
  {
    slug: "luke4-simons-mother-in-law",
    title: "Standing Over the Fever",
    aim: "ἐπιστὰς is an aorist participle, ἐπετίμησεν is aorist, and ἀναστᾶσα is an aorist participle.",
    practices: [
      "Say ἐπιστὰς and notice it is a participle, not a main verb.",
      "Say ἐπετίμησεν and ἀνέστη, both aorist."
    ],
    passage: {
      reference: "Luke 4:38–39",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Aorist participles and verbs",
        body: "The participle ἐπιστὰς sets the scene before the main verb. The aorist ἐπετίμησεν then reports the rebuke as a single act. The aorist ἀναστᾶσα follows the healing, and the imperfect διηκόνει shows the serving that went on."
      }
    ],
    steps: [
      {
        title: "He stood over her",
        body: "The participle ἐπιστὰς describes Jesus standing over her before he acts. Its form is aorist, so the standing is viewed as one event.",
        lines: [
          {
            form: "ἐπιστὰς",
            sound: "e-pi-STATS",
            gloss: "having stood over",
            href: "/lexicon/G2186"
          },
          {
            form: "ἐπάνω",
            sound: "e-PA-no",
            gloss: "above",
            href: "/lexicon/G1883"
          },
          {
            form: "αὐτῆς",
            sound: "aw-TAYS",
            gloss: "of her",
            href: "/lexicon/G846"
          }
        ]
      },
      {
        title: "He rebuked and she arose",
        body: "The aorist ἐπετίμησεν reports the rebuke of the fever. Then the aorist ἀναστᾶσα marks her rising as a single act.",
        lines: [
          {
            form: "ἐπετίμησεν",
            sound: "e-pe-TEE-may-sen",
            gloss: "he rebuked",
            href: "/lexicon/G2008"
          },
          {
            form: "τῷ πυρετῷ",
            sound: "to poo-re-TO",
            gloss: "to the fever",
            href: "/lexicon/G4446"
          },
          {
            form: "ἀναστᾶσα",
            sound: "a-na-STA-sa",
            gloss: "having risen",
            href: "/lexicon/G450"
          },
          {
            form: "διηκόνει",
            sound: "dee-ay-KO-nay",
            gloss: "she was serving",
            href: "/lexicon/G1247"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What kind of word is ἐπιστὰς?",
        answer: "An aorist participle"
      },
      {
        prompt: "What tense is ἐπετίμησεν?",
        answer: "Aorist"
      },
      {
        prompt: "What form is ἀναστᾶσα?",
        answer: "An aorist participle"
      }
    ]
  },
  {
    slug: "luke4-other-towns",
    title: "He Laid Hands on Each",
    aim: "ἐπιτιθεὶς is a participle, ἐθεράπευεν and ἐξήρχετο are imperfect, and εἶπεν is aorist.",
    practices: [
      "Say ἐπετίθει and ἐξήρχετο, both imperfect.",
      "Say εἶπεν and notice the aorist."
    ],
    passage: {
      reference: "Luke 4:40–44",
      href: "/word/read?book=Luke&chapter=4"
    },
    status: "ready",
    notes: [
      {
        title: "Imperfect and aorist",
        body: "The imperfect ἐπετίθει pictures hands laid on one after another. The imperfect ἐξήρχετο pictures demons coming out over time. The aorist εἶπεν then states his word as one act."
      }
    ],
    steps: [
      {
        title: "Laying hands on each",
        body: "The participle ἐπιτιθεὶς leads into the imperfect ἐθεράπευεν. The laying on of hands and the healing are both shown as ongoing.",
        lines: [
          {
            form: "ἐπιτιθεὶς",
            sound: "e-pee-tee-THEESS",
            gloss: "laying on",
            href: "/lexicon/G2007"
          },
          {
            form: "ἑνὶ ἑκάστῳ",
            sound: "he-NEE he-KAS-to",
            gloss: "to each one",
            href: "/lexicon/G1520"
          },
          {
            form: "τὰς χεῖρας",
            sound: "tas KHAY-ras",
            gloss: "the hands",
            href: "/lexicon/G5495"
          },
          {
            form: "ἐθεράπευεν",
            sound: "e-the-RA-pew-en",
            gloss: "he was healing",
            href: "/lexicon/G2323"
          }
        ]
      },
      {
        title: "Demons came out",
        body: "The imperfect ἐξήρχετο describes demons coming out from many. Then the aorist εἶπεν introduces his word about the other towns.",
        lines: [
          {
            form: "ἐξήρχετο",
            sound: "ex-AYR-khe-to",
            gloss: "it was coming out",
            href: "/lexicon/G1831"
          },
          {
            form: "δαιμόνια",
            sound: "dai-MO-ni-a",
            gloss: "demons",
            href: "/lexicon/G1140"
          },
          {
            form: "εἶπεν",
            sound: "AY-pen",
            gloss: "he said",
            href: "/lexicon/G2036"
          },
          {
            form: "ταῖς ἑτέραις",
            sound: "tais he-TE-rais",
            gloss: "to the other",
            href: "/lexicon/G2087"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What form is ἐπιτιθεὶς?",
        answer: "A participle"
      },
      {
        prompt: "What tense is ἐξήρχετο?",
        answer: "Imperfect"
      },
      {
        prompt: "What tense is εἶπεν?",
        answer: "Aorist"
      }
    ]
  },
]
