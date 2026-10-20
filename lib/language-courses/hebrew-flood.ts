import type { CourseLesson } from './types'

export const hebrewFloodLessons: CourseLesson[] = [
  {
    slug: "gen5-genealogy",
    title: "The Generations of Adam",
    aim: "Learn that the genealogy repeats וַיְחִי and וַיָּמֹת, ending with Noah.",
    practices: [
      "Say the phrase וַיְחִי אָדָם and notice the verb.",
      "Say the phrase וַיָּמֹת and notice the verb."
    ],
    passage: {
      reference: "Genesis 5:1–32",
      href: "/word/read?book=Genesis&chapter=5&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The Formula",
        body: "The genealogy uses a repeating pattern: וַיְחִי (and he lived), וַיּוֹלֶד (and he fathered), and וַיָּמֹת (and he died). This pattern structures the generations from Adam to Noah."
      }
    ],
    steps: [
      {
        title: "The Repeated Verbs",
        body: "The verbs וַיְחִי and וַיָּמֹת frame each generation. Notice how they repeat.",
        lines: [
          {
            form: "וַיְחִי",
            sound: "va-ye-khi",
            gloss: "and he lived",
            href: "/lexicon/H2421"
          },
          {
            form: "וַיּוֹלֶד",
            sound: "va-yo-led",
            gloss: "and he fathered",
            href: "/lexicon/H3205"
          },
          {
            form: "וַיָּמֹת",
            sound: "va-ya-mot",
            gloss: "and he died",
            href: "/lexicon/H4191"
          }
        ]
      },
      {
        title: "The Closing with Noah",
        body: "The line ends with Noah, who fathered Shem, Ham, and Japheth.",
        lines: [
          {
            form: "וַיְהִי נֹחַ",
            sound: "va-ye-hi no-akh",
            gloss: "and Noah was",
            href: "/lexicon/H1961"
          },
          {
            form: "בֶּן חֲמֵשׁ מֵאוֹת שָׁנָה",
            sound: "ben kha-mesh me-ot sha-na",
            gloss: "a son of five hundred years",
            href: "/lexicon/H1121"
          },
          {
            form: "וַיּוֹלֶד נֹחַ",
            sound: "va-yo-led no-akh",
            gloss: "and Noah fathered",
            href: "/lexicon/H3205"
          },
          {
            form: "אֶת שֵׁם אֶת חָם וְאֶת יָפֶת",
            sound: "et shem et kham ve-et ya-fet",
            gloss: "Shem, Ham, and Japheth",
            href: "/lexicon/H853"
          }
        ]
      },
      {
        title: "The Death Notice",
        body: "Each generation ends with the death notice, except Enoch and Noah.",
        lines: [
          {
            form: "וַיְהִי כָּל יְמֵי לֶמֶךְ",
            sound: "va-ye-hi kol ye-me le-mekh",
            gloss: "and all the days of Lamech were",
            href: "/lexicon/H1961"
          },
          {
            form: "שֶׁבַע וְשִׁבְעִים שָׁנָה וּשְׁבַע מֵאוֹת שָׁנָה",
            sound: "she-va ve-shiv-im sha-na u-she-va me-ot sha-na",
            gloss: "seven and seventy years and seven hundred years",
            href: "/lexicon/H7651"
          },
          {
            form: "וַיָּמֹת",
            sound: "va-ya-mot",
            gloss: "and he died",
            href: "/lexicon/H4191"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What verb repeats to show each generation lived?",
        answer: "וַיְחִי"
      },
      {
        prompt: "What verb repeats to show each generation died?",
        answer: "וַיָּמֹת"
      },
      {
        prompt: "Who are the three sons of Noah listed at the end?",
        answer: "Shem, Ham, and Japheth"
      }
    ]
  },
  {
    slug: "gen6-sons-of-god",
    title: "The Sons of God and the Daughters of Man",
    aim: "Learn that וַיִּרְאוּ and וַיֹּאמֶר carry the story, and לֹא יָדוֹן is the LORD’s verdict.",
    practices: [
      "Say the phrase וַיִּרְאוּ בְנֵי הָאֱלֹהִים and notice the.",
      "Say the phrase לֹא יָדוֹן רוּחִי and notice the negation."
    ],
    passage: {
      reference: "Genesis 6:1–3",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The Verdict",
        body: "The LORD’s speech begins with וַיֹּאמֶר and contains the verdict לֹא יָדוֹן, meaning “shall not judge” or “shall not abide.”"
      }
    ],
    steps: [
      {
        title: "The Seeing",
        body: "The sons of God saw the daughters of man. The verb וַיִּרְאוּ introduces the action.",
        lines: [
          {
            form: "וַיִּרְאוּ",
            sound: "va-yir-u",
            gloss: "and they saw",
            href: "/lexicon/H7200"
          },
          {
            form: "בְנֵי הָאֱלֹהִים",
            sound: "be-ne ha-e-lo-him",
            gloss: "the sons of God",
            href: "/lexicon/H1121"
          },
          {
            form: "אֶת בְּנוֹת הָאָדָם",
            sound: "et be-not ha-a-dam",
            gloss: "the daughters of man",
            href: "/lexicon/H853"
          }
        ]
      },
      {
        title: "The Speaking",
        body: "The LORD said the verdict. The verb וַיֹּאמֶר introduces the speech.",
        lines: [
          {
            form: "וַיֹּאמֶר יְהוָה",
            sound: "va-yo-mer a-do-nai",
            gloss: "and the LORD said",
            href: "/lexicon/H559"
          },
          {
            form: "לֹא יָדוֹן רוּחִי",
            sound: "lo ya-don ru-khi",
            gloss: "my Spirit shall not judge",
            href: "/lexicon/H3808"
          },
          {
            form: "בָאָדָם לְעֹלָם",
            sound: "ba-a-dam le-o-lam",
            gloss: "in man forever",
            href: "/lexicon/H120"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What verb introduces the seeing of the sons of God?",
        answer: "וַיִּרְאוּ"
      },
      {
        prompt: "What verb introduces the LORD’s speech?",
        answer: "וַיֹּאמֶר"
      },
      {
        prompt: "What is the LORD’s verdict about His Spirit?",
        answer: "לֹא יָדוֹן"
      }
    ]
  },
  {
    slug: "gen6-nephilim",
    title: "The Nephilim on the Earth",
    aim: "Learn that הַנְּפִלִים were on the earth, and בָּאוּ is the verb.",
    practices: [
      "Say the phrase הַנְּפִלִים הָיוּ בָאָרֶץ and notice the.",
      "Say the phrase יָבֹאוּ בְּנֵי הָאֱלֹהִים and notice the."
    ],
    passage: {
      reference: "Genesis 6:4",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The Nephilim",
        body: "The Nephilim were on the earth in those days. The verb הָיוּ means “they were.”"
      }
    ],
    steps: [
      {
        title: "The Nephilim Were",
        body: "The Nephilim were on the earth. The verb הָיוּ is the simple past of “to be.”",
        lines: [
          {
            form: "הַנְּפִלִים",
            sound: "ha-ne-fi-lim",
            gloss: "the Nephilim",
            href: "/lexicon/H5303"
          },
          {
            form: "הָיוּ",
            sound: "ha-yu",
            gloss: "they were",
            href: "/lexicon/H1961"
          },
          {
            form: "בָאָרֶץ",
            sound: "ba-a-rets",
            gloss: "on the earth",
            href: "/lexicon/H776"
          }
        ]
      },
      {
        title: "The Coming",
        body: "The sons of God came in to the daughters of man. The verb יָבֹאוּ means “they came.”",
        lines: [
          {
            form: "יָבֹאוּ",
            sound: "ya-vo-u",
            gloss: "they came",
            href: "/lexicon/H935"
          },
          {
            form: "בְּנֵי הָאֱלֹהִים",
            sound: "be-ne ha-e-lo-him",
            gloss: "the sons of God",
            href: "/lexicon/H1121"
          },
          {
            form: "אֶל בְּנוֹת הָאָדָם",
            sound: "el be-not ha-a-dam",
            gloss: "to the daughters of man",
            href: "/lexicon/H413"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Who were on the earth in those days?",
        answer: "הַנְּפִלִים"
      },
      {
        prompt: "What verb means “they were”?",
        answer: "הָיוּ"
      },
      {
        prompt: "What verb means “they came”?",
        answer: "יָבֹאוּ"
      }
    ]
  },
  {
    slug: "gen6-grieved",
    title: "The LORD Saw and Was Grieved",
    aim: "Learn that וַיַּרְא and וַיִּתְעַצֵּב show the LORD saw and was grieved.",
    practices: [
      "Say the phrase וַיַּרְא יְהוָה and notice the verb.",
      "Say the phrase וַיִּתְעַצֵּב אֶל לִבּוֹ and notice the verb."
    ],
    passage: {
      reference: "Genesis 6:5–6",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Seeing and Grieving",
        body: "The LORD saw the wickedness of man and was grieved. The verbs וַיַּרְא and וַיִּתְעַצֵּב are paired."
      }
    ],
    steps: [
      {
        title: "The LORD Saw",
        body: "The LORD saw that the wickedness of man was great. The verb וַיַּרְא means “and he saw.”",
        lines: [
          {
            form: "וַיַּרְא",
            sound: "va-yar",
            gloss: "and he saw",
            href: "/lexicon/H7200"
          },
          {
            form: "יְהוָה",
            sound: "a-do-nai",
            gloss: "the LORD",
            href: "/lexicon/H3068"
          },
          {
            form: "כִּי רַבָּה רָעַת הָאָדָם",
            sound: "ki ra-ba ra-at ha-a-dam",
            gloss: "that the wickedness of man was great",
            href: "/lexicon/H3588"
          }
        ]
      },
      {
        title: "The LORD Was Grieved",
        body: "The LORD was grieved to his heart. The verb וַיִּתְעַצֵּב means “and he was grieved.”",
        lines: [
          {
            form: "וַיִּתְעַצֵּב",
            sound: "va-yit-a-tsev",
            gloss: "and he was grieved",
            href: "/lexicon/H6087"
          },
          {
            form: "אֶל לִבּוֹ",
            sound: "el li-bo",
            gloss: "to his heart",
            href: "/lexicon/H413"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What verb means “and he saw”?",
        answer: "וַיַּרְא"
      },
      {
        prompt: "What verb means “and he was grieved”?",
        answer: "וַיִּתְעַצֵּב"
      },
      {
        prompt: "To what was the LORD grieved?",
        answer: "אֶל לִבּוֹ"
      }
    ]
  },
  {
    slug: "gen6-blot-out",
    title: "Blotting Out and Finding Favor",
    aim: "אֶמְחֶה means I will blot out, and מָצָא חֵן means found favor.",
    practices: [
      "Say אֶמְחֶה aloud: em-kheh, the verb of wiping out.",
      "Notice מָצָא חֵן, found favor, in the eyes of the LORD."
    ],
    passage: {
      reference: "Genesis 6:7–8",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Wiping and Favor",
        body: "The verb מחה pictures wiping away. Noah stands apart: he finds favor. Judgment and grace sit side by side in these verses."
      }
    ],
    steps: [
      {
        title: "The Wiping Out",
        body: "God announces he will blot out the humanity he created. The verb אֶמְחֶה carries the sense of wiping away.",
        lines: [
          {
            form: "אֶמְחֶה",
            sound: "em-kheh",
            gloss: "I will blot out",
            note: "verb of wiping away",
            href: "/lexicon/H4229"
          },
          {
            form: "אֶת הָאָדָם",
            sound: "et ha-a-dam",
            gloss: "man",
            href: "/lexicon/H120"
          },
          {
            form: "אֲשֶׁר בָּרָאתִי",
            sound: "a-sher ba-ra-ti",
            gloss: "whom I created",
            href: "/lexicon/H1254"
          }
        ]
      },
      {
        title: "Favor Found",
        body: "Against this stands Noah, who found favor with the LORD. The phrase מָצָא חֵן is the idiom for finding favor.",
        lines: [
          {
            form: "וְנֹחַ",
            sound: "ve-no-akh",
            gloss: "but Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "מָצָא חֵן",
            sound: "ma-tsa khen",
            gloss: "found favor",
            note: "idiom for favor",
            href: "/lexicon/H2580"
          },
          {
            form: "בְּעֵינֵי יְהוָה",
            sound: "be-ei-nei a-do-nai",
            gloss: "in the eyes of the LORD",
            href: "/lexicon/H5869"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does אֶמְחֶה mean?",
        answer: "I will blot out"
      },
      {
        prompt: "What phrase means found favor?",
        answer: "מָצָא חֵן"
      },
      {
        prompt: "In whose eyes did Noah find favor?",
        answer: "the LORD"
      }
    ]
  },
  {
    slug: "gen6-generations-of-noah",
    title: "Generations of Noah",
    aim: "אֵלֶּה תּוֹלְדֹת introduces a genealogy, and הָלַךְ אֶת־הָאֱלֹהִים means walked with God.",
    practices: [
      "Say אֵלֶּה תּוֹלְדֹת: el-leh tol-dot, the heading of a.",
      "Notice הִתְהַלֶּךְ אֶת הָאֱלֹהִים, walked with God."
    ],
    passage: {
      reference: "Genesis 6:9–10",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "A New Heading",
        body: "The formula אֵלֶּה תּוֹלְדֹת marks a new section. Here it introduces Noah and his sons. Walking with God describes his life."
      }
    ],
    steps: [
      {
        title: "The Heading",
        body: "The section opens with the genealogy formula. תּוֹלְדֹת names the generations that follow.",
        lines: [
          {
            form: "אֵלֶּה",
            sound: "el-leh",
            gloss: "these",
            href: "/lexicon/H428"
          },
          {
            form: "תּוֹלְדֹת",
            sound: "tol-dot",
            gloss: "generations",
            note: "genealogy heading",
            href: "/lexicon/H8435"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "of Noah",
            href: "/lexicon/H5146"
          }
        ]
      },
      {
        title: "Walking with God",
        body: "Noah is called righteous and blameless. Then the text says he walked with God, using הָלַךְ with אֶת.",
        lines: [
          {
            form: "צַדִּיק",
            sound: "tsad-dik",
            gloss: "righteous",
            href: "/lexicon/H6662"
          },
          {
            form: "תָּמִים",
            sound: "ta-mim",
            gloss: "blameless",
            href: "/lexicon/H8549"
          },
          {
            form: "הִתְהַלֶּךְ",
            sound: "hit-ha-lekh",
            gloss: "walked",
            note: "with God",
            href: "/lexicon/H1980"
          },
          {
            form: "אֶת הָאֱלֹהִים",
            sound: "et ha-e-lo-him",
            gloss: "with God",
            href: "/lexicon/H430"
          }
        ]
      },
      {
        title: "Three Sons",
        body: "The genealogy closes by naming Noah's three sons. Each is introduced with the object marker אֶת.",
        lines: [
          {
            form: "וַיּוֹלֶד נֹחַ",
            sound: "va-yo-led no-akh",
            gloss: "Noah fathered",
            href: "/lexicon/H3205"
          },
          {
            form: "שְׁלֹשָׁה בָנִים",
            sound: "she-lo-sha ba-nim",
            gloss: "three sons",
            href: "/lexicon/H7969"
          },
          {
            form: "אֶת שֵׁם",
            sound: "et shem",
            gloss: "Shem",
            href: "/lexicon/H8035"
          },
          {
            form: "אֶת חָם",
            sound: "et kham",
            gloss: "Ham",
            href: "/lexicon/H2526"
          },
          {
            form: "וְאֶת יָפֶת",
            sound: "ve-et ya-fet",
            gloss: "and Japheth",
            href: "/lexicon/H3315"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What formula introduces the genealogy?",
        answer: "אֵלֶּה תּוֹלְדֹת"
      },
      {
        prompt: "With whom did Noah walk?",
        answer: "God"
      },
      {
        prompt: "How many sons did Noah father?",
        answer: "three"
      }
    ]
  },
  {
    slug: "gen6-corrupt",
    title: "The Earth Was Corrupt",
    aim: "The verb שׁחת describes the earth being corrupt and all flesh corrupting its way.",
    practices: [
      "Say וַתִּשָּׁחֵת: vat-tish-sha-khet, the earth was corrupt.",
      "Notice הִשְׁחִית, all flesh had corrupted its way."
    ],
    passage: {
      reference: "Genesis 6:11–12",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Corruption",
        body: "The same root appears in passive and active forms. The earth was corrupted, and all flesh corrupted its way. The repetition drives the point home."
      }
    ],
    steps: [
      {
        title: "The Earth Corrupted",
        body: "The earth is described as corrupt before God. The passive form וַתִּשָּׁחֵת carries the sense was corrupted.",
        lines: [
          {
            form: "וַתִּשָּׁחֵת",
            sound: "vat-tish-sha-khet",
            gloss: "and it was corrupt",
            note: "passive of שׁחת",
            href: "/lexicon/H7843"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          },
          {
            form: "לִפְנֵי הָאֱלֹהִים",
            sound: "lif-nei ha-e-lo-him",
            gloss: "before God",
            href: "/lexicon/H430"
          }
        ]
      },
      {
        title: "All Flesh Corrupted",
        body: "God sees the earth and behold, it was corrupt. The active הִשְׁחִית says all flesh had corrupted its way.",
        lines: [
          {
            form: "וְהִנֵּה",
            sound: "ve-hin-neh",
            gloss: "and behold",
            href: "/lexicon/H2009"
          },
          {
            form: "נִשְׁחָתָה",
            sound: "nish-kha-ta",
            gloss: "it was corrupt",
            href: "/lexicon/H7843"
          },
          {
            form: "הִשְׁחִית",
            sound: "hish-khit",
            gloss: "had corrupted",
            note: "active form",
            href: "/lexicon/H7843"
          },
          {
            form: "כָּל בָּשָׂר",
            sound: "kol ba-sar",
            gloss: "all flesh",
            href: "/lexicon/H1320"
          },
          {
            form: "אֶת דַּרְכּוֹ",
            sound: "et dar-ko",
            gloss: "its way",
            href: "/lexicon/H1870"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַתִּשָּׁחֵת mean?",
        answer: "and it was corrupt"
      },
      {
        prompt: "With what was the earth filled?",
        answer: "violence"
      },
      {
        prompt: "What had all flesh corrupted?",
        answer: "its way"
      }
    ]
  },
  {
    slug: "gen6-end-of-all-flesh",
    title: "The End of All Flesh",
    aim: "קֵץ means end, and מָלְאָה says the earth is filled with violence.",
    practices: [
      "Say קֵץ: kets, the word for end.",
      "Notice מָלְאָה הָאָרֶץ חָמָס, the earth is filled with."
    ],
    passage: {
      reference: "Genesis 6:13",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "An End Declared",
        body: "God tells Noah the end of all flesh has come. The reason given is that the earth is filled with violence. The noun קֵץ names that end."
      }
    ],
    steps: [
      {
        title: "The End Has Come",
        body: "God speaks to Noah of the end of all flesh. The noun קֵץ stands at the head of the sentence.",
        lines: [
          {
            form: "קֵץ",
            sound: "kets",
            gloss: "end",
            note: "of all flesh",
            href: "/lexicon/H7093"
          },
          {
            form: "כָּל בָּשָׂר",
            sound: "kol ba-sar",
            gloss: "all flesh",
            href: "/lexicon/H1320"
          },
          {
            form: "בָּא",
            sound: "ba",
            gloss: "has come",
            href: "/lexicon/H935"
          },
          {
            form: "לְפָנַי",
            sound: "le-fa-nai",
            gloss: "before me",
            href: "/lexicon/H6440"
          }
        ]
      },
      {
        title: "Filled with Violence",
        body: "The reason is that the earth is filled with violence. The verb מָלְאָה means is filled.",
        lines: [
          {
            form: "כִּי",
            sound: "ki",
            gloss: "for",
            href: "/lexicon/H3588"
          },
          {
            form: "מָלְאָה",
            sound: "mal-a",
            gloss: "is filled",
            note: "verb of filling",
            href: "/lexicon/H4390"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          },
          {
            form: "חָמָס",
            sound: "kha-mas",
            gloss: "violence",
            href: "/lexicon/H2555"
          },
          {
            form: "מִפְּנֵיהֶם",
            sound: "mip-nei-hem",
            gloss: "because of them",
            href: "/lexicon/H6440"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does קֵץ mean?",
        answer: "end"
      },
      {
        prompt: "With what is the earth filled?",
        answer: "violence"
      },
      {
        prompt: "To whom did God speak?",
        answer: "Noah"
      }
    ]
  },
  {
    slug: "gen6-ark",
    title: "Make yourself an ark",
    aim: "עֲשֵׂה is a masculine singular imperative, a command to make.",
    practices: [
      "Say עֲשֵׂה and notice it is a command, not a report.",
      "Say תֵּבַת עֲצֵי גֹפֶר and hear the construct chain: ark of."
    ],
    passage: {
      reference: "Genesis 6:14",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The command",
        body: "The first word is a command. The same verb returns later as a simple imperfect, תַּעֲשֶׂה, 'you shall make.' The ark is built to God's word, not by human plan."
      }
    ],
    steps: [
      {
        title: "The command to build",
        body: "The verse opens with an imperative, then names the material. The noun גֹפֶר is rare, found only here in the Hebrew Bible.",
        lines: [
          {
            form: "עֲשֵׂה",
            sound: "a-se",
            gloss: "make",
            note: "imperative",
            href: "/lexicon/H6213"
          },
          {
            form: "תֵּבַת",
            sound: "te-vat",
            gloss: "ark of",
            href: "/lexicon/H8392"
          },
          {
            form: "עֲצֵי",
            sound: "a-tse",
            gloss: "wood of",
            href: "/lexicon/H6086"
          },
          {
            form: "גֹפֶר",
            sound: "go-fer",
            gloss: "gopher",
            href: "/lexicon/H1613"
          }
        ]
      },
      {
        title: "Rooms and covering",
        body: "The command continues with rooms inside and pitch outside. The verb וְכָפַרְתָּ means to cover, and its noun is the pitch itself.",
        lines: [
          {
            form: "קִנִּים",
            sound: "kin-nim",
            gloss: "rooms",
            href: "/lexicon/H7064"
          },
          {
            form: "תַּעֲשֶׂה",
            sound: "ta-a-se",
            gloss: "you shall make",
            href: "/lexicon/H6213"
          },
          {
            form: "וְכָפַרְתָּ",
            sound: "ve-kha-far-ta",
            gloss: "and you shall cover",
            href: "/lexicon/H3722"
          },
          {
            form: "בַּכֹּפֶר",
            sound: "ba-ko-fer",
            gloss: "with the pitch",
            href: "/lexicon/H3724"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What mood is עֲשֵׂה?",
        answer: "Imperative, a command to make."
      },
      {
        prompt: "What does תֵּבָה mean?",
        answer: "Ark."
      },
      {
        prompt: "What is גֹפֶר?",
        answer: "The wood of the ark."
      }
    ]
  },
  {
    slug: "gen6-dimensions",
    title: "Length, breadth, height",
    aim: "אֹרֶךְ, רֹחַב, קֹמָה name the three dimensions of the ark.",
    practices: [
      "Say אֹרֶךְ הַתֵּבָה and hear 'the length of the ark.'",
      "Say צֹהַר תַּעֲשֶׂה and notice the window is commanded."
    ],
    passage: {
      reference: "Genesis 6:15–16",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Measured by cubits",
        body: "Each dimension is followed by אַמָּה, cubit. The numbers come first, then the noun they measure. The window, צֹהַר, is a rare word, elsewhere 'midday.'"
      }
    ],
    steps: [
      {
        title: "The three measures",
        body: "Length, breadth, and height are each stated with a number and the unit אַמָּה. The nouns are singular with a suffix or in construct.",
        lines: [
          {
            form: "אֹרֶךְ",
            sound: "o-rekh",
            gloss: "length of",
            href: "/lexicon/H753"
          },
          {
            form: "הַתֵּבָה",
            sound: "ha-te-va",
            gloss: "the ark",
            href: "/lexicon/H8392"
          },
          {
            form: "רָחְבָּהּ",
            sound: "rokh-bah",
            gloss: "its breadth",
            href: "/lexicon/H7341"
          },
          {
            form: "קוֹמָתָהּ",
            sound: "ko-ma-tah",
            gloss: "its height",
            href: "/lexicon/H6967"
          }
        ]
      },
      {
        title: "Window and door",
        body: "The command names a window and a door in the side. The verb תָּשִׂים means to set or place.",
        lines: [
          {
            form: "צֹהַר",
            sound: "tso-har",
            gloss: "window",
            href: "/lexicon/H6672"
          },
          {
            form: "תַּעֲשֶׂה",
            sound: "ta-a-se",
            gloss: "you shall make",
            href: "/lexicon/H6213"
          },
          {
            form: "וּפֶתַח",
            sound: "u-fe-takh",
            gloss: "and the door of",
            href: "/lexicon/H6607"
          },
          {
            form: "בְּצִדָּהּ",
            sound: "be-tsid-dah",
            gloss: "in its side",
            href: "/lexicon/H6654"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word means 'length'?",
        answer: "אֹרֶךְ."
      },
      {
        prompt: "What does קוֹמָתָהּ mean?",
        answer: "Its height."
      },
      {
        prompt: "What is צֹהַר here?",
        answer: "The window of the ark."
      }
    ]
  },
  {
    slug: "gen6-flood",
    title: "The flood of waters",
    aim: "מַבּוּל is the flood, and לְשַׁחֵת is the verb of destroying.",
    practices: [
      "Say הַמַּבּוּל מַיִם and hear 'the flood of waters.'",
      "Say לְשַׁחֵת כָּל בָּשָׂר and notice the infinitive of."
    ],
    passage: {
      reference: "Genesis 6:17",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Behold, I bring",
        body: "God speaks in the first person: הִנְנִי, 'behold me,' then מֵבִיא, 'bringing.' The flood is brought by God, not merely sent. The purpose is לְשַׁחֵת, to destroy."
      }
    ],
    steps: [
      {
        title: "I am bringing the flood",
        body: "The pronoun וַאֲנִי stands first for emphasis. The participle מֵבִיא carries the action, and הַמַּבּוּל is its object.",
        lines: [
          {
            form: "וַאֲנִי",
            sound: "va-a-ni",
            gloss: "and I",
            href: "/lexicon/H589"
          },
          {
            form: "הִנְנִי",
            sound: "hi-ni",
            gloss: "behold me",
            href: "/lexicon/H2009"
          },
          {
            form: "מֵבִיא",
            sound: "me-vi",
            gloss: "bringing",
            href: "/lexicon/H935"
          },
          {
            form: "הַמַּבּוּל",
            sound: "ham-mab-bul",
            gloss: "the flood",
            href: "/lexicon/H3999"
          }
        ]
      },
      {
        title: "To destroy all flesh",
        body: "The infinitive לְשַׁחֵת states the purpose. The scope is כָּל בָּשָׂר, all flesh, in which is the breath of life.",
        lines: [
          {
            form: "לְשַׁחֵת",
            sound: "le-sha-khet",
            gloss: "to destroy",
            href: "/lexicon/H7843"
          },
          {
            form: "כָּל",
            sound: "kol",
            gloss: "all",
            href: "/lexicon/H3605"
          },
          {
            form: "בָּשָׂר",
            sound: "ba-sar",
            gloss: "flesh",
            href: "/lexicon/H1320"
          },
          {
            form: "רוּחַ",
            sound: "ru-akh",
            gloss: "breath of",
            href: "/lexicon/H7307"
          },
          {
            form: "חַיִּים",
            sound: "khay-yim",
            gloss: "life",
            href: "/lexicon/H2416"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does מַבּוּל mean?",
        answer: "Flood."
      },
      {
        prompt: "What is the verb לְשַׁחֵת?",
        answer: "To destroy."
      },
      {
        prompt: "What does כָּל בָּשָׂר mean?",
        answer: "All flesh."
      }
    ]
  },
  {
    slug: "gen6-covenant",
    title: "I will establish my covenant",
    aim: "וַהֲקִמֹתִי is the verb of establishing, and בְּרִית is covenant.",
    practices: [
      "Say וַהֲקִמֹתִי אֶת בְּרִיתִי and hear 'I will establish my.",
      "Say זָכָר וּנְקֵבָה and notice the pair, male and female."
    ],
    passage: {
      reference: "Genesis 6:18–20",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Covenant and ark",
        body: "The covenant is established before the ark is entered. The same chapter that commands the building also promises the relationship. Those who enter are named one by one."
      }
    ],
    steps: [
      {
        title: "Establishing the covenant",
        body: "The verb וַהֲקִמֹתִי is first person, God speaking. Its object is בְּרִיתִי, 'my covenant,' with the suffix. The partner is אִתָּךְ, 'with you.'",
        lines: [
          {
            form: "וַהֲקִמֹתִי",
            sound: "va-ha-ki-mo-ti",
            gloss: "and I will establish",
            href: "/lexicon/H6965"
          },
          {
            form: "בְּרִיתִי",
            sound: "be-ri-ti",
            gloss: "my covenant",
            href: "/lexicon/H1285"
          },
          {
            form: "אִתָּךְ",
            sound: "it-takh",
            gloss: "with you",
            href: "/lexicon/H854"
          },
          {
            form: "וּבָאתָ",
            sound: "u-va-ta",
            gloss: "and you shall come",
            href: "/lexicon/H935"
          }
        ]
      },
      {
        title: "Two of every sort",
        body: "The command brings pairs into the ark to keep them alive. The phrase זָכָר וּנְקֵבָה names the pair. The verb לְהַחֲיוֹת means to keep alive.",
        lines: [
          {
            form: "שְׁנַיִם",
            sound: "she-na-yim",
            gloss: "two",
            href: "/lexicon/H8147"
          },
          {
            form: "תָּבִיא",
            sound: "ta-vi",
            gloss: "you shall bring",
            href: "/lexicon/H935"
          },
          {
            form: "זָכָר",
            sound: "za-khar",
            gloss: "male",
            href: "/lexicon/H2145"
          },
          {
            form: "וּנְקֵבָה",
            sound: "u-ne-ke-va",
            gloss: "and female",
            href: "/lexicon/H5347"
          },
          {
            form: "לְהַחֲיוֹת",
            sound: "le-ha-kha-yot",
            gloss: "to keep alive",
            href: "/lexicon/H2421"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does בְּרִית mean?",
        answer: "Covenant."
      },
      {
        prompt: "What does וַהֲקִמֹתִי mean?",
        answer: "And I will establish."
      },
      {
        prompt: "How many of each sort are brought in?",
        answer: "Two, male and female."
      }
    ]
  },
  {
    slug: "gen6-noah-did",
    title: "Command and obedience",
    aim: "קַח is the command and וַיַּעַשׂ is the obedience.",
    practices: [
      "Say קַח לְךָ as a sharp command: qakh le-kha.",
      "Notice וַיַּעַשׂ opening the report of what Noah did."
    ],
    passage: {
      reference: "Genesis 6:21–22",
      href: "/word/read?book=Genesis&chapter=6&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "From word to deed",
        body: "The imperative קַח gives the order; the narrative then answers it with וַיַּעַשׂ. The same verb pattern marks obedience to God's speech."
      }
    ],
    steps: [
      {
        title: "The command to take",
        body: "God tells Noah to take food and gather it to himself. The imperative stands first, then the purpose clause follows.",
        lines: [
          {
            form: "קַח",
            sound: "qakh",
            gloss: "take",
            href: "/lexicon/H3947"
          },
          {
            form: "מִכָּל",
            sound: "mi-kol",
            gloss: "from all",
            href: "/lexicon/H3605"
          },
          {
            form: "מַאֲכָל",
            sound: "ma-a-khal",
            gloss: "food",
            href: "/lexicon/H3978"
          },
          {
            form: "אֲשֶׁר",
            sound: "a-sher",
            gloss: "which",
            href: "/lexicon/H834"
          }
        ]
      },
      {
        title: "Noah did so",
        body: "The narrative answers the command with וַיַּעַשׂ. Noah does all that God commanded him.",
        lines: [
          {
            form: "וַיַּעַשׂ",
            sound: "va-ya-as",
            gloss: "and he did",
            href: "/lexicon/H6213"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "כְּכֹל",
            sound: "ke-khol",
            gloss: "according to all",
            href: "/lexicon/H3605"
          },
          {
            form: "צִוָּה",
            sound: "tsiv-va",
            gloss: "he commanded",
            href: "/lexicon/H6680"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word is the command to take?",
        answer: "קַח"
      },
      {
        prompt: "Which word reports that Noah did it?",
        answer: "וַיַּעַשׂ"
      },
      {
        prompt: "Whom did Noah obey?",
        answer: "God (אֱלֹהִים)"
      }
    ]
  },
  {
    slug: "gen7-come-into-the-ark",
    title: "Come into the ark",
    aim: "בֹּא is the imperative and צַדִּיק describes Noah.",
    practices: [
      "Say בֹּא אַתָּה as a command: bo at-ta.",
      "Notice צַדִּיק standing after רָאִיתִי."
    ],
    passage: {
      reference: "Genesis 7:1",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "A command and a verdict",
        body: "The LORD speaks first with an imperative, then gives the reason. The adjective צַדִּיק names what he has seen in Noah."
      }
    ],
    steps: [
      {
        title: "The call to enter",
        body: "The LORD addresses Noah and commands him to enter the ark with his household.",
        lines: [
          {
            form: "וַיֹּאמֶר",
            sound: "va-yo-mer",
            gloss: "and he said",
            href: "/lexicon/H559"
          },
          {
            form: "יְהוָה",
            sound: "a-do-nai",
            gloss: "the LORD",
            href: "/lexicon/H3068"
          },
          {
            form: "לְנֹחַ",
            sound: "le-no-akh",
            gloss: "to Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "בֹּא",
            sound: "bo",
            gloss: "come",
            href: "/lexicon/H935"
          }
        ]
      },
      {
        title: "The reason given",
        body: "The LORD states that he has seen Noah righteous before him in this generation.",
        lines: [
          {
            form: "רָאִיתִי",
            sound: "ra-i-ti",
            gloss: "I have seen",
            href: "/lexicon/H7200"
          },
          {
            form: "צַדִּיק",
            sound: "tsad-diq",
            gloss: "righteous",
            href: "/lexicon/H6662"
          },
          {
            form: "לְפָנַי",
            sound: "le-fa-nai",
            gloss: "before me",
            href: "/lexicon/H6440"
          },
          {
            form: "בַּדּוֹר",
            sound: "bad-dor",
            gloss: "in the generation",
            href: "/lexicon/H1755"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word is the command to enter?",
        answer: "בֹּא"
      },
      {
        prompt: "Which word describes Noah as righteous?",
        answer: "צַדִּיק"
      },
      {
        prompt: "Before whom was Noah righteous?",
        answer: "Before the LORD (לְפָנַי)"
      }
    ]
  },
  {
    slug: "gen7-clean-animals",
    title: "Clean and seven",
    aim: "טְהֹרָה means clean, and שִׁבְעָה שִׁבְעָה is seven and seven.",
    practices: [
      "Say הַטְּהוֹרָה with a spirant he: hat-te-ho-ra.",
      "Notice the doubled שִׁבְעָה שִׁבְעָה in the phrase."
    ],
    passage: {
      reference: "Genesis 7:2–3",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Pairs and sevens",
        body: "The clean animals are taken seven and seven; the unclean only two. The adjective טְהֹרָה marks the clean kind."
      }
    ],
    steps: [
      {
        title: "The clean animals",
        body: "From all the clean beasts, Noah is to take seven and seven, male and wife.",
        lines: [
          {
            form: "הַבְּהֵמָה",
            sound: "hab-be-he-ma",
            gloss: "the beast",
            href: "/lexicon/H929"
          },
          {
            form: "הַטְּהוֹרָה",
            sound: "hat-te-ho-ra",
            gloss: "the clean",
            href: "/lexicon/H2889"
          },
          {
            form: "תִּקַּח",
            sound: "tiq-qakh",
            gloss: "you shall take",
            href: "/lexicon/H3947"
          },
          {
            form: "שִׁבְעָה",
            sound: "shiv-a",
            gloss: "seven",
            href: "/lexicon/H7651"
          },
          {
            form: "שִׁבְעָה",
            sound: "shiv-a",
            gloss: "seven",
            href: "/lexicon/H7651"
          }
        ]
      },
      {
        title: "The unclean and the birds",
        body: "The beasts that are not clean are taken two by two, and the birds of the heavens seven and seven.",
        lines: [
          {
            form: "לֹא",
            sound: "lo",
            gloss: "not",
            href: "/lexicon/H3808"
          },
          {
            form: "טְהֹרָה",
            sound: "te-ho-ra",
            gloss: "clean",
            href: "/lexicon/H2889"
          },
          {
            form: "שְׁנַיִם",
            sound: "she-na-yim",
            gloss: "two",
            href: "/lexicon/H8147"
          },
          {
            form: "מֵעוֹף",
            sound: "me-of",
            gloss: "from the birds",
            href: "/lexicon/H5775"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word means clean?",
        answer: "טְהֹרָה"
      },
      {
        prompt: "How many clean animals are taken?",
        answer: "Seven and seven (שִׁבְעָה שִׁבְעָה)"
      },
      {
        prompt: "How many unclean animals are taken?",
        answer: "Two (שְׁנַיִם)"
      }
    ]
  },
  {
    slug: "gen7-seven-days",
    title: "Rain and obedience",
    aim: "אָנֹכִי מַמְטִיר states the LORD's future, and וַיַּעַשׂ states Noah's obedience.",
    practices: [
      "Say אָנֹכִי מַמְטִיר: a-no-khi mam-tir.",
      "Notice וַיַּעַשׂ again answering the LORD's command."
    ],
    passage: {
      reference: "Genesis 7:4–6",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Promise and response",
        body: "The LORD announces rain and blotting out; the narrative then records Noah's doing. The verb מַמְטִיר pictures the rain as still to come."
      }
    ],
    steps: [
      {
        title: "The LORD will rain",
        body: "The LORD says that in seven days he will rain on the earth forty days and nights.",
        lines: [
          {
            form: "אָנֹכִי",
            sound: "a-no-khi",
            gloss: "I",
            href: "/lexicon/H595"
          },
          {
            form: "מַמְטִיר",
            sound: "mam-tir",
            gloss: "causing rain",
            href: "/lexicon/H4305"
          },
          {
            form: "עַל",
            sound: "al",
            gloss: "upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          },
          {
            form: "אַרְבָּעִים",
            sound: "ar-ba-im",
            gloss: "forty",
            href: "/lexicon/H705"
          }
        ]
      },
      {
        title: "Noah did all",
        body: "Noah does all that the LORD commanded him.",
        lines: [
          {
            form: "וַיַּעַשׂ",
            sound: "va-ya-as",
            gloss: "and he did",
            href: "/lexicon/H6213"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "כְּכֹל",
            sound: "ke-khol",
            gloss: "according to all",
            href: "/lexicon/H3605"
          },
          {
            form: "צִוָּהוּ",
            sound: "tsiv-va-hu",
            gloss: "he commanded him",
            href: "/lexicon/H6680"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which word states that the LORD will rain?",
        answer: "מַמְטִיר"
      },
      {
        prompt: "Which word reports Noah's obedience?",
        answer: "וַיַּעַשׂ"
      },
      {
        prompt: "How many days and nights will it rain?",
        answer: "Forty (אַרְבָּעִים)"
      }
    ]
  },
  {
    slug: "gen7-entered",
    title: "The main verb and the command",
    aim: "Recognize that וַיָּבֹא carries the main action while כַּאֲשֶׁר צִוָּה marks obedience.",
    practices: [
      "Say וַיָּבֹא and notice the waw-consecutive opening the.",
      "Say כַּאֲשֶׁר צִוָּה and hear the command clause."
    ],
    passage: {
      reference: "Genesis 7:7–9",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Story verb",
        body: "The narrative advances on וַיָּבֹא. The closing clause כַּאֲשֶׁר צִוָּה אֱלֹהִים reports that what happened matched the command."
      }
    ],
    steps: [
      {
        title: "Entering the ark",
        body: "The waw-consecutive verb leads the sentence, then the names follow.",
        lines: [
          {
            form: "וַיָּבֹא",
            sound: "va-ya-vo",
            gloss: "and he came",
            href: "/lexicon/H935"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "אֶל",
            sound: "el",
            gloss: "to",
            href: "/lexicon/H413"
          },
          {
            form: "הַתֵּבָה",
            sound: "ha-te-va",
            gloss: "the ark",
            href: "/lexicon/H8392"
          }
        ]
      },
      {
        title: "As commanded",
        body: "The comparative clause names God as the one who gave the order.",
        lines: [
          {
            form: "כַּאֲשֶׁר",
            sound: "ka-a-sher",
            gloss: "as",
            href: "/lexicon/H834"
          },
          {
            form: "צִוָּה",
            sound: "tsiv-va",
            gloss: "he commanded",
            href: "/lexicon/H6680"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[object marker]",
            href: "/lexicon/H853"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb carries the main narrative action?",
        answer: "וַיָּבֹא"
      },
      {
        prompt: "What does כַּאֲשֶׁר introduce?",
        answer: "the obedience clause, 'as' God commanded"
      },
      {
        prompt: "Who commanded Noah?",
        answer: "אֱלֹהִים, God"
      }
    ]
  },
  {
    slug: "gen7-flood-came",
    title: "The story verb and the breaking deep",
    aim: "Notice that וַיְהִי advances the story while נִבְקְעוּ reports the fountains splitting open.",
    practices: [
      "Say וַיְהִי and hear the narrative opening.",
      "Say נִבְקְעוּ and notice the niphal breaking open."
    ],
    passage: {
      reference: "Genesis 7:10–12",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Two verbs",
        body: "וַיְהִי sets the scene in motion. Then נִבְקְעוּ describes the deep's fountains bursting, a passive-looking niphal."
      }
    ],
    steps: [
      {
        title: "The flood arrives",
        body: "The story verb opens the sentence, followed by the waters of the flood.",
        lines: [
          {
            form: "וַיְהִי",
            sound: "va-ye-hi",
            gloss: "and it happened",
            href: "/lexicon/H1961"
          },
          {
            form: "לְשִׁבְעַת",
            sound: "le-shiv-at",
            gloss: "for seven",
            href: "/lexicon/H7651"
          },
          {
            form: "הַיָּמִים",
            sound: "hai-ya-mim",
            gloss: "the days",
            href: "/lexicon/H3117"
          },
          {
            form: "וּמֵי",
            sound: "u-mei",
            gloss: "and the waters of",
            href: "/lexicon/H4325"
          },
          {
            form: "הַמַּבּוּל",
            sound: "ham-mab-bul",
            gloss: "the flood",
            href: "/lexicon/H3999"
          }
        ]
      },
      {
        title: "Fountains break open",
        body: "The niphal verb reports what happened to the springs of the great deep.",
        lines: [
          {
            form: "נִבְקְעוּ",
            sound: "niv-ke-u",
            gloss: "they were split open",
            href: "/lexicon/H1234"
          },
          {
            form: "כָּל",
            sound: "kol",
            gloss: "all",
            href: "/lexicon/H3605"
          },
          {
            form: "מַעְיְנֹת",
            sound: "ma-yi-not",
            gloss: "springs of",
            href: "/lexicon/H4599"
          },
          {
            form: "תְּהוֹם",
            sound: "te-hom",
            gloss: "the deep",
            href: "/lexicon/H8415"
          },
          {
            form: "רַבָּה",
            sound: "rab-ba",
            gloss: "great",
            href: "/lexicon/H7227"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb opens the narrative sentence?",
        answer: "וַיְהִי"
      },
      {
        prompt: "What does נִבְקְעוּ describe?",
        answer: "the fountains of the great deep splitting open"
      },
      {
        prompt: "How long did the rain fall?",
        answer: "forty days and forty nights"
      }
    ]
  },
  {
    slug: "gen7-shut-him-in",
    title: "The LORD shut him in",
    aim: "See that וַיִּסְגֹּר names the LORD as the one who closed the door.",
    practices: [
      "Say וַיִּסְגֹּר and notice the closing action.",
      "Say יְהוָה and read it as a-do-nai."
    ],
    passage: {
      reference: "Genesis 7:13–16",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The final verb",
        body: "After the obedience clause, the narrative ends with the LORD acting. The verb וַיִּסְגֹּר has the LORD as its subject, and בַּעֲדוֹ means behind him."
      }
    ],
    steps: [
      {
        title: "As God commanded",
        body: "The entering crowd came in just as God had ordered Noah.",
        lines: [
          {
            form: "בָּאוּ",
            sound: "ba-u",
            gloss: "they came",
            href: "/lexicon/H935"
          },
          {
            form: "כַּאֲשֶׁר",
            sound: "ka-a-sher",
            gloss: "as",
            href: "/lexicon/H834"
          },
          {
            form: "צִוָּה",
            sound: "tsiv-va",
            gloss: "he commanded",
            href: "/lexicon/H6680"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          }
        ]
      },
      {
        title: "The LORD closes",
        body: "The last verb turns from the creatures to the LORD himself.",
        lines: [
          {
            form: "וַיִּסְגֹּר",
            sound: "va-yis-gor",
            gloss: "and he shut",
            href: "/lexicon/H5462"
          },
          {
            form: "יְהוָה",
            sound: "a-do-nai",
            gloss: "the LORD",
            href: "/lexicon/H3068"
          },
          {
            form: "בַּעֲדוֹ",
            sound: "ba-a-do",
            gloss: "behind him",
            href: "/lexicon/H1157"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Who is the subject of וַיִּסְגֹּר?",
        answer: "יְהוָה, the LORD"
      },
      {
        prompt: "How is יְהוָה read aloud?",
        answer: "a-do-nai"
      },
      {
        prompt: "What does בַּעֲדוֹ mean here?",
        answer: "behind him"
      }
    ]
  },
  {
    slug: "gen7-waters-prevailed",
    title: "The waters prevailed",
    aim: "Notice that וַיִּגְבְּרוּ and וַיְכֻסּוּ report the waters growing strong and the mountains being covered.",
    practices: [
      "Say וַיִּגְבְּרוּ and hear the waters prevailing.",
      "Say וַיְכֻסּוּ and notice the mountains being covered."
    ],
    passage: {
      reference: "Genesis 7:17–20",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Prevailing waters",
        body: "The verb גָּבְרוּ recurs to stress the waters' strength. The pual וַיְכֻסּוּ then reports the mountains as covered."
      }
    ],
    steps: [
      {
        title: "Waters grow strong",
        body: "The waw-consecutive verb describes the waters prevailing over the earth.",
        lines: [
          {
            form: "וַיִּגְבְּרוּ",
            sound: "va-yig-be-ru",
            gloss: "and they prevailed",
            href: "/lexicon/H1396"
          },
          {
            form: "הַמַּיִם",
            sound: "ham-ma-yim",
            gloss: "the waters",
            href: "/lexicon/H4325"
          },
          {
            form: "מְאֹד",
            sound: "me-od",
            gloss: "greatly",
            href: "/lexicon/H3966"
          },
          {
            form: "עַל",
            sound: "al",
            gloss: "upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          }
        ]
      },
      {
        title: "Mountains covered",
        body: "The pual verb reports the high mountains as covered by the water.",
        lines: [
          {
            form: "וַיְכֻסּוּ",
            sound: "va-ye-khus-su",
            gloss: "and they were covered",
            href: "/lexicon/H3680"
          },
          {
            form: "כָּל",
            sound: "kol",
            gloss: "all",
            href: "/lexicon/H3605"
          },
          {
            form: "הֶהָרִים",
            sound: "he-ha-rim",
            gloss: "the mountains",
            href: "/lexicon/H2022"
          },
          {
            form: "הַגְּבֹהִים",
            sound: "hag-ge-vo-him",
            gloss: "the high",
            href: "/lexicon/H1364"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which verb says the waters prevailed?",
        answer: "וַיִּגְבְּרוּ"
      },
      {
        prompt: "What does וַיְכֻסּוּ report?",
        answer: "the mountains were covered"
      },
      {
        prompt: "How deep above the mountains did the waters prevail?",
        answer: "fifteen cubits"
      }
    ]
  },
  {
    slug: "gen7-all-flesh-died",
    title: "All flesh died",
    aim: "The waw-consecutive verbs וַיִּגְוַע and וַיִּמַח carry the death of all flesh.",
    practices: [
      "Say וַיִּגְוַע כָּל בָּשָׂר slowly, noticing the qamats.",
      "Notice that וַיִּמַח and וַיִּמָּחוּ differ only by the."
    ],
    passage: {
      reference: "Genesis 7:21–23",
      href: "/word/read?book=Genesis&chapter=7&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Two verbs of ending",
        body: "The narrative moves from expiring to wiping out. The same root מחה appears first active, then passive, as the flood reverses creation."
      }
    ],
    steps: [
      {
        title: "Every creature expires",
        body: "The verb וַיִּגְוַע opens the list of the dead. It is singular with the collective כָּל בָּשָׂר.",
        lines: [
          {
            form: "וַיִּגְוַע",
            sound: "va-yig-va",
            gloss: "and he expired",
            href: "/lexicon/H1478"
          },
          {
            form: "כָּל",
            sound: "kol",
            gloss: "all",
            href: "/lexicon/H3605"
          },
          {
            form: "בָּשָׂר",
            sound: "ba-sar",
            gloss: "flesh",
            href: "/lexicon/H1320"
          },
          {
            form: "הָרֹמֵשׂ",
            sound: "ha-ro-mes",
            gloss: "that creeps",
            href: "/lexicon/H7430"
          }
        ]
      },
      {
        title: "Wiped from the ground",
        body: "God blots out the whole standing creation. The passive וַיִּמָּחוּ closes the account of the flood's work.",
        lines: [
          {
            form: "וַיִּמַח",
            sound: "va-yi-makh",
            gloss: "and he blotted out",
            href: "/lexicon/H4229"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[object marker]",
            href: "/lexicon/H853"
          },
          {
            form: "כָּל",
            sound: "kol",
            gloss: "all",
            href: "/lexicon/H3605"
          },
          {
            form: "הַיְקוּם",
            sound: "hay-kum",
            gloss: "the living substance",
            href: "/lexicon/H3351"
          },
          {
            form: "וַיִּמָּחוּ",
            sound: "va-yim-ma-khu",
            gloss: "and they were blotted out",
            href: "/lexicon/H4229"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיִּגְוַע mean here?",
        answer: "expired, died"
      },
      {
        prompt: "Which verb is passive, וַיִּמַח or וַיִּמָּחוּ?",
        answer: "וַיִּמָּחוּ"
      },
      {
        prompt: "What is the gloss of בָּשָׂר?",
        answer: "flesh"
      }
    ]
  },
  {
    slug: "gen7-hundred-fifty-days",
    title: "God remembered Noah",
    aim: "וַיִּזְכֹּר is God's remembering, and וַיַּעֲבֵר is the wind passing over the earth.",
    practices: [
      "Say וַיִּזְכֹּר אֱלֹהִים and notice the holem under the.",
      "Notice the hireq-yod in וַיַּעֲבֵר, giving the sound -i-."
    ],
    passage: {
      reference: "Genesis 7:24–8:2",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Turning point",
        body: "The flood's triumph ends when God remembers. The causative וַיַּעֲבֵר sends a wind that makes the waters subside."
      }
    ],
    steps: [
      {
        title: "Remembered in the ark",
        body: "God remembers Noah and every beast with him. The verb וַיִּזְכֹּר governs the whole list of the ark's occupants.",
        lines: [
          {
            form: "וַיִּזְכֹּר",
            sound: "va-yiz-kor",
            gloss: "and he remembered",
            href: "/lexicon/H2142"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[object marker]",
            href: "/lexicon/H853"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "בַּתֵּבָה",
            sound: "ba-te-va",
            gloss: "in the ark",
            href: "/lexicon/H8392"
          }
        ]
      },
      {
        title: "Wind over the earth",
        body: "God makes a wind pass over the earth. The waters then subside, and the rain is restrained.",
        lines: [
          {
            form: "וַיַּעֲבֵר",
            sound: "va-ya-a-ver",
            gloss: "and he made pass",
            href: "/lexicon/H5674"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          },
          {
            form: "רוּחַ",
            sound: "ru-akh",
            gloss: "wind",
            href: "/lexicon/H7307"
          },
          {
            form: "עַל",
            sound: "al",
            gloss: "upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Who remembers Noah?",
        answer: "God (אֱלֹהִים)"
      },
      {
        prompt: "What does וַיַּעֲבֵר mean?",
        answer: "and he made pass"
      },
      {
        prompt: "What is the gloss of רוּחַ here?",
        answer: "wind"
      }
    ]
  },
  {
    slug: "gen8-waters-receded",
    title: "The ark rested",
    aim: "וַיָּשֻׁבוּ is the waters returning, and וַתָּנַח is the ark coming to rest.",
    practices: [
      "Say וַיָּשֻׁבוּ הַמַּיִם and notice the shureq in the final.",
      "Notice the patah under the nun in וַתָּנַח."
    ],
    passage: {
      reference: "Genesis 8:3–5",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Going and returning",
        body: "The waters go and return, steadily decreasing. Then the ark rests on the mountains of Ararat."
      }
    ],
    steps: [
      {
        title: "Waters return",
        body: "The waters turn back from the earth continually. The infinitive absolute הָלוֹךְ וָשׁוֹב marks the steady motion.",
        lines: [
          {
            form: "וַיָּשֻׁבוּ",
            sound: "va-ya-shu-vu",
            gloss: "and they returned",
            href: "/lexicon/H7725"
          },
          {
            form: "הַמַּיִם",
            sound: "ham-ma-yim",
            gloss: "the waters",
            href: "/lexicon/H4325"
          },
          {
            form: "מֵעַל",
            sound: "me-al",
            gloss: "from upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          }
        ]
      },
      {
        title: "Ark comes to rest",
        body: "In the seventh month the ark rests on the mountains. The verb וַתָּנַח is feminine, agreeing with תֵּבָה.",
        lines: [
          {
            form: "וַתָּנַח",
            sound: "vat-ta-nakh",
            gloss: "and it rested",
            href: "/lexicon/H5117"
          },
          {
            form: "הַתֵּבָה",
            sound: "hat-te-va",
            gloss: "the ark",
            href: "/lexicon/H8392"
          },
          {
            form: "עַל",
            sound: "al",
            gloss: "upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָרֵי",
            sound: "ha-re",
            gloss: "the mountains of",
            href: "/lexicon/H2022"
          },
          {
            form: "אֲרָרָט",
            sound: "a-ra-rat",
            gloss: "Ararat",
            href: "/lexicon/H780"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיָּשֻׁבוּ mean?",
        answer: "and they returned"
      },
      {
        prompt: "Where does the ark rest?",
        answer: "on the mountains of Ararat"
      },
      {
        prompt: "What is the gloss of וַתָּנַח?",
        answer: "and it rested"
      }
    ]
  },
  {
    slug: "gen8-raven-and-dove",
    title: "Raven and dove",
    aim: "וַיְשַׁלַּח is the sending out, and הָיָה with a participle describes going to and fro.",
    practices: [
      "Say וַיְשַׁלַּח אֶת הָעֹרֵב and notice the dagesh in the.",
      "Notice the infinitive absolute יָצוֹא paired with וָשׁוֹב."
    ],
    passage: {
      reference: "Genesis 8:6–9",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Sent and returning",
        body: "Noah sends a raven, which goes out and returns. Then he sends a dove to see whether the waters have lightened."
      }
    ],
    steps: [
      {
        title: "The raven sent",
        body: "Noah opens the window and sends the raven. It goes out and back until the waters dry from the earth.",
        lines: [
          {
            form: "וַיְשַׁלַּח",
            sound: "va-ye-shal-lakh",
            gloss: "and he sent",
            href: "/lexicon/H7971"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[object marker]",
            href: "/lexicon/H853"
          },
          {
            form: "הָעֹרֵב",
            sound: "ha-o-rev",
            gloss: "the raven",
            href: "/lexicon/H6158"
          },
          {
            form: "יָצוֹא",
            sound: "ya-tso",
            gloss: "going out",
            href: "/lexicon/H3318"
          },
          {
            form: "וָשׁוֹב",
            sound: "va-shov",
            gloss: "and returning",
            href: "/lexicon/H7725"
          }
        ]
      },
      {
        title: "The dove sent",
        body: "Noah sends the dove to see if the waters have lightened. She finds no resting place and returns to the ark.",
        lines: [
          {
            form: "וַיְשַׁלַּח",
            sound: "va-ye-shal-lakh",
            gloss: "and he sent",
            href: "/lexicon/H7971"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[object marker]",
            href: "/lexicon/H853"
          },
          {
            form: "הַיּוֹנָה",
            sound: "hay-yo-na",
            gloss: "the dove",
            href: "/lexicon/H3123"
          },
          {
            form: "לִרְאוֹת",
            sound: "lir-ot",
            gloss: "to see",
            href: "/lexicon/H7200"
          },
          {
            form: "הֲקַלּוּ",
            sound: "ha-kal-lu",
            gloss: "had they lightened",
            href: "/lexicon/H7043"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "Which bird is sent first?",
        answer: "the raven (הָעֹרֵב)"
      },
      {
        prompt: "What does וַיְשַׁלַּח mean?",
        answer: "and he sent"
      },
      {
        prompt: "What is the gloss of הַיּוֹנָה?",
        answer: "the dove"
      }
    ]
  },
  {
    slug: "gen8-olive-leaf",
    title: "The dove and the olive leaf",
    aim: "Notice that the narrative wayyiqtol verbs carry the action forward, as in וַיָּחֶל and וַתָּבֹא.",
    practices: [
      "Say וַיָּחֶל and וַתָּבֹא aloud, hearing the.",
      "Notice how וַיֵּדַע follows the same narrative pattern."
    ],
    passage: {
      reference: "Genesis 8:10–12",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Narrative verbs",
        body: "The waw-consecutive with imperfect form is the standard Hebrew way of narrating past events. Gesenius-Kautzsch-Cowley treats this as the regular narrative tense. Each new scene opens with such a verb."
      }
    ],
    steps: [
      {
        title: "Waiting and sending",
        body: "Noah waits another seven days and sends the dove again. The verb וַיָּחֶל opens the scene, and וַיֹּסֶף adds the sending.",
        lines: [
          {
            form: "וַיָּחֶל",
            sound: "va-ya-khel",
            gloss: "and he waited",
            href: "/lexicon/H2342"
          },
          {
            form: "עוֹד",
            sound: "od",
            gloss: "still",
            href: "/lexicon/H5750"
          },
          {
            form: "שִׁבְעַת",
            sound: "shiv-at",
            gloss: "seven",
            href: "/lexicon/H7651"
          },
          {
            form: "יָמִים",
            sound: "ya-mim",
            gloss: "days",
            href: "/lexicon/H3117"
          }
        ]
      },
      {
        title: "The dove returns",
        body: "The dove comes back in the evening with a fresh olive leaf. The verb וַתָּבֹא carries the return, and Noah knows the waters have gone down.",
        lines: [
          {
            form: "וַתָּבֹא",
            sound: "va-ta-vo",
            gloss: "and she came",
            href: "/lexicon/H935"
          },
          {
            form: "אֵלָיו",
            sound: "e-lav",
            gloss: "to him",
            href: "/lexicon/H413"
          },
          {
            form: "הַיּוֹנָה",
            sound: "hay-yo-na",
            gloss: "the dove",
            href: "/lexicon/H3123"
          },
          {
            form: "עֲלֵה",
            sound: "a-le",
            gloss: "leaf of",
            href: "/lexicon/H5929"
          },
          {
            form: "זַיִת",
            sound: "za-yit",
            gloss: "olive",
            href: "/lexicon/H2132"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיָּחֶל mean here?",
        answer: "and he waited"
      },
      {
        prompt: "What does וַתָּבֹא mean?",
        answer: "and she came"
      },
      {
        prompt: "What did the dove carry in her mouth?",
        answer: "a fresh olive leaf"
      }
    ]
  },
  {
    slug: "gen8-waters-dried",
    title: "The waters dried",
    aim: "Notice that חָרְבוּ states the waters drying, while וַיַּרְא states Noah seeing.",
    practices: [
      "Say חָרְבוּ and וַיַּרְא aloud, marking the qamats and.",
      "Notice that חָרְבוּ appears twice, once of the waters and."
    ],
    passage: {
      reference: "Genesis 8:13–14",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Seeing and drying",
        body: "The verb וַיַּרְא introduces Noah's look from the opened ark. The same root חרב describes both the receding waters and the dry ground. The second month brings the final drying."
      }
    ],
    steps: [
      {
        title: "The waters dry",
        body: "In the six hundred and first year the waters dry from off the earth. The verb חָרְבוּ states the drying, and Noah removes the covering.",
        lines: [
          {
            form: "חָרְבוּ",
            sound: "khar-vu",
            gloss: "they were dried",
            href: "/lexicon/H2717"
          },
          {
            form: "הַמַּיִם",
            sound: "ham-ma-yim",
            gloss: "the waters",
            href: "/lexicon/H4325"
          },
          {
            form: "מֵעַל",
            sound: "me-al",
            gloss: "from upon",
            href: "/lexicon/H5921"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          }
        ]
      },
      {
        title: "Noah looks out",
        body: "Noah removes the ark's covering and looks. The verb וַיַּרְא introduces what he sees: the face of the ground is dry.",
        lines: [
          {
            form: "וַיָּסַר",
            sound: "va-ya-sar",
            gloss: "and he removed",
            href: "/lexicon/H5493"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "וַיַּרְא",
            sound: "va-yar",
            gloss: "and he saw",
            href: "/lexicon/H7200"
          },
          {
            form: "פְּנֵי",
            sound: "pe-ne",
            gloss: "the face of",
            href: "/lexicon/H6440"
          },
          {
            form: "הָאֲדָמָה",
            sound: "ha-a-da-ma",
            gloss: "the ground",
            href: "/lexicon/H127"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does חָרְבוּ mean?",
        answer: "they were dried"
      },
      {
        prompt: "What does וַיַּרְא mean?",
        answer: "and he saw"
      },
      {
        prompt: "What did Noah remove from the ark?",
        answer: "the covering"
      }
    ]
  },
  {
    slug: "gen8-go-out",
    title: "Go out",
    aim: "Notice that צֵא is the imperative 'go out', and the command widens to those with Noah.",
    practices: [
      "Say צֵא and הוֹצֵא aloud, hearing the tsere in the first.",
      "Notice that both commands are addressed to Noah alone."
    ],
    passage: {
      reference: "Genesis 8:15–19",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Two imperatives",
        body: "The first command sends Noah out of the ark. The second, with a causative stem, commands him to bring the creatures out with him. The same root יצא underlies both."
      }
    ],
    steps: [
      {
        title: "The command to go out",
        body: "God speaks to Noah and commands him to leave the ark with his household. The imperative צֵא is the simple 'go out'.",
        lines: [
          {
            form: "צֵא",
            sound: "tse",
            gloss: "go out",
            href: "/lexicon/H3318"
          },
          {
            form: "מִן",
            sound: "min",
            gloss: "from",
            href: "/lexicon/H4480"
          },
          {
            form: "הַתֵּבָה",
            sound: "hat-te-va",
            gloss: "the ark",
            href: "/lexicon/H8392"
          },
          {
            form: "אַתָּה",
            sound: "at-ta",
            gloss: "you",
            href: "/lexicon/H859"
          }
        ]
      },
      {
        title: "The command widens",
        body: "The command to leave is not for Noah alone. The living things with him are named, and they are to swarm and multiply on the earth.",
        lines: [
          {
            form: "אִתָּךְ",
            sound: "it-takh",
            gloss: "with you",
            href: "/lexicon/H854"
          },
          {
            form: "וְשָׁרְצוּ",
            sound: "ve-shar-tsu",
            gloss: "and let them swarm",
            href: "/lexicon/H8317"
          },
          {
            form: "בָּאָרֶץ",
            sound: "ba-a-rets",
            gloss: "on the earth",
            href: "/lexicon/H776"
          },
          {
            form: "וּפָרוּ",
            sound: "u-fa-ru",
            gloss: "and be fruitful",
            href: "/lexicon/H6509"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does צֵא mean?",
        answer: "go out"
      },
      {
        prompt: "What are the living things to do on the earth?",
        answer: "Swarm and be fruitful."
      },
      {
        prompt: "Who was commanded to leave the ark?",
        answer: "Noah and his household"
      }
    ]
  },
  {
    slug: "gen8-altar",
    title: "Noah builds an altar",
    aim: "Notice that וַיִּבֶן is Noah building, and וַיַּעַל is the offering going up.",
    practices: [
      "Say וַיִּבֶן and וַיַּעַל aloud, hearing the hireq in the.",
      "Notice that לַיהוָה is read a-do-nai."
    ],
    passage: {
      reference: "Genesis 8:20",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Building and offering",
        body: "Noah builds an altar to the LORD and takes clean animals and birds. The verb וַיַּעַל pictures the burnt offering going up. The altar is named at start and end."
      }
    ],
    steps: [
      {
        title: "Building the altar",
        body: "Noah builds an altar to the LORD. The verb וַיִּבֶן states the building, and the name לַיהוָה is read a-do-nai.",
        lines: [
          {
            form: "וַיִּבֶן",
            sound: "va-yi-ven",
            gloss: "and he built",
            href: "/lexicon/H1129"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "מִזְבֵּחַ",
            sound: "miz-be-akh",
            gloss: "an altar",
            href: "/lexicon/H4196"
          },
          {
            form: "לַיהוָה",
            sound: "la-do-nai",
            gloss: "to the LORD",
            href: "/lexicon/H3068"
          }
        ]
      },
      {
        title: "Offering on the altar",
        body: "Noah takes clean animals and clean birds and offers burnt offerings. The verb וַיַּעַל carries the offering up on the altar.",
        lines: [
          {
            form: "וַיִּקַּח",
            sound: "va-yi-kakh",
            gloss: "and he took",
            href: "/lexicon/H3947"
          },
          {
            form: "הַטְּהוֹרָה",
            sound: "hat-te-ho-ra",
            gloss: "the clean",
            href: "/lexicon/H2889"
          },
          {
            form: "וַיַּעַל",
            sound: "va-ya-al",
            gloss: "and he offered up",
            href: "/lexicon/H5927"
          },
          {
            form: "עֹלֹת",
            sound: "o-lot",
            gloss: "burnt offerings",
            href: "/lexicon/H5930"
          },
          {
            form: "בַּמִּזְבֵּחַ",
            sound: "bam-miz-be-akh",
            gloss: "on the altar",
            href: "/lexicon/H4196"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיִּבֶן mean?",
        answer: "and he built"
      },
      {
        prompt: "What does וַיַּעַל mean here?",
        answer: "and he offered up"
      },
      {
        prompt: "How is לַיהוָה read aloud?",
        answer: "a-do-nai"
      }
    ]
  },
  {
    slug: "gen8-never-again",
    title: "The LORD Smelled and Said Never Again",
    aim: "Recognize that וַיָּרַח reports the LORD smelling, and לֹא אֹסִף carries the promise of no more.",
    practices: [
      "Say וַיָּרַח יְהוָה and notice the waw-consecutive opening.",
      "Say לֹא אֹסִף עוֹד and hear the doubled negative sense of."
    ],
    passage: {
      reference: "Genesis 8:21–22",
      href: "/word/read?book=Genesis&chapter=8&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "The pleasing aroma",
        body: "The noun הַנִּיחֹחַ names the soothing smell. The same phrase recurs in the flood and sacrifice accounts, marking acceptance rather than mere scent."
      }
    ],
    steps: [
      {
        title: "The LORD smells",
        body: "The verb וַיָּרַח introduces the divine response to Noah's offering. Its object is the soothing aroma, the sacrifice's pleasing scent.",
        lines: [
          {
            form: "וַיָּרַח",
            sound: "va-ya-rakh",
            gloss: "and he smelled",
            note: "waw-consecutive, qamats under waw",
            href: "/lexicon/H7306"
          },
          {
            form: "יְהוָה",
            sound: "a-do-nai",
            gloss: "the LORD",
            note: "read as a-do-nai",
            href: "/lexicon/H3068"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "רֵיחַ",
            sound: "re-akh",
            gloss: "aroma of",
            href: "/lexicon/H7381"
          },
          {
            form: "הַנִּיחֹחַ",
            sound: "ha-ni-kho-akh",
            gloss: "the soothing",
            href: "/lexicon/H5207"
          }
        ]
      },
      {
        title: "The promise of no more",
        body: "The LORD speaks to his heart, resolving not to curse the ground again. The idiom לֹא אֹסִף with an infinitive means 'I will not add to do,' that is, never again.",
        lines: [
          {
            form: "לֹא",
            sound: "lo",
            gloss: "not",
            href: "/lexicon/H3808"
          },
          {
            form: "אֹסִף",
            sound: "o-sif",
            gloss: "I will add",
            note: "holem here is o",
            href: "/lexicon/H3254"
          },
          {
            form: "לְקַלֵּל",
            sound: "le-kal-lel",
            gloss: "to curse",
            note: "dagesh forte not doubled",
            href: "/lexicon/H7043"
          },
          {
            form: "עוֹד",
            sound: "od",
            gloss: "again",
            href: "/lexicon/H5750"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיָּרַח mean here?",
        answer: "The LORD smelled"
      },
      {
        prompt: "What does לֹא אֹסִף express?",
        answer: "Never again"
      },
      {
        prompt: "Whom does the LORD address in his heart?",
        answer: "His own heart"
      }
    ]
  },
  {
    slug: "gen9-be-fruitful",
    title: "Blessed and Told to Be Fruitful",
    aim: "See that וַיְבָרֶךְ gives the blessing and פְּרוּ is a plural imperative.",
    practices: [
      "Say וַיְבָרֶךְ אֱלֹהִים and notice the blessing verb.",
      "Say פְּרוּ וּרְבוּ וּמִלְאוּ as three commands in a row."
    ],
    passage: {
      reference: "Genesis 9:1–3",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Commands to Noah's sons",
        body: "The imperatives are plural, addressed to Noah and his sons together. The same trio of verbs echoes the creation mandate in Genesis 1."
      }
    ],
    steps: [
      {
        title: "God blesses Noah",
        body: "The waw-consecutive verb וַיְבָרֶךְ opens the scene with divine blessing. Its objects are Noah and his sons, marked by אֶת.",
        lines: [
          {
            form: "וַיְבָרֶךְ",
            sound: "va-va-rekh",
            gloss: "and he blessed",
            note: "final kaf is kh",
            href: "/lexicon/H1288"
          },
          {
            form: "אֱלֹהִים",
            sound: "e-lo-him",
            gloss: "God",
            href: "/lexicon/H430"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "נֹחַ",
            sound: "no-akh",
            gloss: "Noah",
            href: "/lexicon/H5146"
          },
          {
            form: "וְאֶת",
            sound: "ve-et",
            gloss: "and [obj.]",
            href: "/lexicon/H853"
          }
        ]
      },
      {
        title: "Be fruitful and multiply",
        body: "The command פְּרוּ is a plural imperative from the root for bearing fruit. It is joined by וּרְבוּ and וּמִלְאוּ, forming a threefold charge.",
        lines: [
          {
            form: "פְּרוּ",
            sound: "pe-ru",
            gloss: "be fruitful",
            note: "vocal shewa is short e",
            href: "/lexicon/H6509"
          },
          {
            form: "וּרְבוּ",
            sound: "ur-vu",
            gloss: "and multiply",
            href: "/lexicon/H7235"
          },
          {
            form: "וּמִלְאוּ",
            sound: "u-mil-u",
            gloss: "and fill",
            href: "/lexicon/H4390"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "הָאָרֶץ",
            sound: "ha-a-rets",
            gloss: "the earth",
            href: "/lexicon/H776"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיְבָרֶךְ mean?",
        answer: "And he blessed"
      },
      {
        prompt: "What kind of verb is פְּרוּ?",
        answer: "A plural imperative"
      },
      {
        prompt: "Whom does God bless?",
        answer: "Noah and his sons"
      }
    ]
  },
  {
    slug: "gen9-blood",
    title: "Your Blood and the One Who Sheds",
    aim: "Notice that דָּמְכֶם is 'your blood' and שׁוֹפֵךְ is the one who sheds blood.",
    practices: [
      "Say דִּמְכֶם לְנַפְשֹׁתֵיכֶם and hear the suffix 'your.'",
      "Say שֹׁפֵךְ דַּם הָאָדָם and notice the participle."
    ],
    passage: {
      reference: "Genesis 9:4–6",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Blood and life",
        body: "The passage ties blood to life and to accountability. The noun דָּם carries the suffix 'your' in דִּמְכֶם, marking the hearers directly."
      }
    ],
    steps: [
      {
        title: "Your blood I require",
        body: "The LORD demands a reckoning for the blood of his hearers. The suffixed form דִּמְכֶם means 'your blood,' and אֶדְרֹשׁ is 'I will require.'",
        lines: [
          {
            form: "וְאַךְ",
            sound: "ve-akh",
            gloss: "and surely",
            href: "/lexicon/H389"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "דִּמְכֶם",
            sound: "dim-khem",
            gloss: "your blood",
            note: "final kaf is kh",
            href: "/lexicon/H1818"
          },
          {
            form: "לְנַפְשֹׁתֵיכֶם",
            sound: "le-naf-sho-te-khem",
            gloss: "for your lives",
            href: "/lexicon/H5315"
          },
          {
            form: "אֶדְרֹשׁ",
            sound: "ed-rosh",
            gloss: "I will require",
            href: "/lexicon/H1875"
          }
        ]
      },
      {
        title: "The one who sheds",
        body: "The participle שֹׁפֵךְ names the person who pours out blood. The verse then states that his own blood will be poured out, using the passive יִשָּׁפֵךְ.",
        lines: [
          {
            form: "שֹׁפֵךְ",
            sound: "sho-fekh",
            gloss: "one shedding",
            note: "final kaf is kh",
            href: "/lexicon/H8210"
          },
          {
            form: "דַּם",
            sound: "dam",
            gloss: "blood of",
            href: "/lexicon/H1818"
          },
          {
            form: "הָאָדָם",
            sound: "ha-a-dam",
            gloss: "man",
            href: "/lexicon/H120"
          },
          {
            form: "בָּאָדָם",
            sound: "ba-a-dam",
            gloss: "by man",
            href: "/lexicon/H120"
          },
          {
            form: "דָּמוֹ",
            sound: "da-mo",
            gloss: "his blood",
            href: "/lexicon/H1818"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does דִּמְכֶם mean?",
        answer: "Your blood"
      },
      {
        prompt: "What does שֹׁפֵךְ mean?",
        answer: "One who sheds"
      },
      {
        prompt: "What is required for blood?",
        answer: "A reckoning"
      }
    ]
  },
  {
    slug: "gen9-covenant",
    title: "I Establish My Covenant",
    aim: "See that וַהֲקִמֹתִי establishes the covenant and בְּרִית is its name.",
    practices: [
      "Say וַהֲקִמֹתִי אֶת בְּרִיתִי and notice the covenant noun.",
      "Say בְּרִיתִי אִתְּכֶם and hear the suffix 'my.'"
    ],
    passage: {
      reference: "Genesis 9:7–11",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Covenant with all flesh",
        body: "The covenant is made with Noah, his offspring, and every living creature. The word בְּרִיתִי carries the suffix 'my,' marking it as God's own covenant."
      }
    ],
    steps: [
      {
        title: "I am establishing",
        body: "The LORD announces the covenant with הִנְנִי מֵקִים, a participle of establishing. The noun בְּרִיתִי is the covenant itself, given with the preposition אִתְּכֶם, 'with you.'",
        lines: [
          {
            form: "הִנְנִי",
            sound: "hin-ni",
            gloss: "behold, I",
            href: "/lexicon/H2005"
          },
          {
            form: "מֵקִים",
            sound: "me-kim",
            gloss: "establishing",
            href: "/lexicon/H6965"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "בְּרִיתִי",
            sound: "be-ri-ti",
            gloss: "my covenant",
            href: "/lexicon/H1285"
          },
          {
            form: "אִתְּכֶם",
            sound: "it-khem",
            gloss: "with you",
            note: "final kaf is kh",
            href: "/lexicon/H854"
          }
        ]
      },
      {
        title: "I will establish it",
        body: "The verb וַהֲקִמֹתִי turns the announcement into a promise: 'I will establish.' The covenant stands with the hearers, and never again will all flesh be cut off by floodwaters.",
        lines: [
          {
            form: "וַהֲקִמֹתִי",
            sound: "va-ha-ki-mo-ti",
            gloss: "and I will establish",
            note: "hateph patah is a",
            href: "/lexicon/H6965"
          },
          {
            form: "אֶת",
            sound: "et",
            gloss: "[obj.]",
            href: "/lexicon/H853"
          },
          {
            form: "בְּרִיתִי",
            sound: "be-ri-ti",
            gloss: "my covenant",
            href: "/lexicon/H1285"
          },
          {
            form: "אִתְּכֶם",
            sound: "it-khem",
            gloss: "with you",
            href: "/lexicon/H854"
          },
          {
            form: "וְלֹא",
            sound: "ve-lo",
            gloss: "and not",
            href: "/lexicon/H3808"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַהֲקִמֹתִי mean?",
        answer: "And I will establish"
      },
      {
        prompt: "What is בְּרִיתִי?",
        answer: "My covenant"
      },
      {
        prompt: "With whom is the covenant made?",
        answer: "With Noah, his offspring, and every living creature"
      }
    ]
  },
  {
    slug: "gen9-bow-in-the-cloud",
    title: "The bow in the cloud",
    aim: "Recognize אוֹת as the sign and קֶשֶׁת as the bow set in the cloud.",
    practices: [
      "Say קַשְׁתִּי and notice the tsere in the first syllable.",
      "Say הַקֶּשֶׁת and notice the segol under the first letter."
    ],
    passage: {
      reference: "Genesis 9:12–17",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Sign and bow",
        body: "אוֹת means a sign; קֶשֶׁת means a bow. The bow in the cloud becomes the sign of the covenant. The same two words frame the passage."
      }
    ],
    steps: [
      {
        title: "The sign given",
        body: "God names the sign of the covenant he gives between himself and every living creature.",
        lines: [
          {
            form: "זֹאת אוֹת הַבְּרִית",
            sound: "zot ot hab-be-rit",
            gloss: "this is the sign of the covenant",
            href: "/lexicon/H226"
          },
          {
            form: "אֲשֶׁר אֲנִי נֹתֵן",
            sound: "a-sher a-ni no-ten",
            gloss: "that I give",
            href: "/lexicon/H5414"
          },
          {
            form: "בֵּינִי וּבֵינֵיכֶם",
            sound: "be-ni u-ve-ne-khem",
            gloss: "between me and you",
            href: "/lexicon/H996"
          },
          {
            form: "לְדֹרֹת עוֹלָם",
            sound: "le-do-rot o-lam",
            gloss: "for everlasting generations",
            href: "/lexicon/H5769"
          }
        ]
      },
      {
        title: "The bow seen",
        body: "The bow is set in the cloud and appears there, and God remembers the covenant when he sees it.",
        lines: [
          {
            form: "אֶת קַשְׁתִּי נָתַתִּי בֶּעָנָן",
            sound: "et kash-ti na-tat-ti be-a-nan",
            gloss: "I have set my bow in the cloud",
            href: "/lexicon/H7198"
          },
          {
            form: "וְהָיְתָה הַקֶּשֶׁת בֶּעָנָן",
            sound: "ve-hay-tah haq-qe-shet be-a-nan",
            gloss: "and the bow shall be in the cloud",
            href: "/lexicon/H7198"
          },
          {
            form: "וּרְאִיתִיהָ לִזְכֹּר בְּרִית עוֹלָם",
            sound: "u-re-i-ti-ha liz-kor be-rit o-lam",
            gloss: "and I will see it, to remember the everlasting covenant",
            href: "/lexicon/H1285"
          },
          {
            form: "בֵּין אֱלֹהִים וּבֵין כָּל נֶפֶשׁ חַיָּה",
            sound: "ben e-lo-him u-ven kol ne-fesh khay-yah",
            gloss: "between God and every living creature",
            href: "/lexicon/H5315"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does אוֹת mean?",
        answer: "a sign"
      },
      {
        prompt: "What does קֶשֶׁת mean?",
        answer: "a bow"
      },
      {
        prompt: "Where is the bow set?",
        answer: "in the cloud"
      }
    ]
  },
  {
    slug: "gen9-noahs-vineyard",
    title: "Noah's vineyard",
    aim: "Notice the wayyiqtol verbs that carry Noah's beginning, his drunkenness, and Ham's seeing.",
    practices: [
      "Say וַיָּחֶל and notice the patah under the first letter.",
      "Say וַיִּשְׁכָּר and notice the hireq under the first."
    ],
    passage: {
      reference: "Genesis 9:18–23",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Three verbs",
        body: "The narrative moves by wayyiqtol verbs: Noah begins, he becomes drunk, and Ham sees. Each verb carries the action forward. The last verb, רָאוּ, is negated for the brothers."
      }
    ],
    steps: [
      {
        title: "Noah begins",
        body: "Noah begins as a man of the soil and plants a vineyard, then drinks and becomes drunk.",
        lines: [
          {
            form: "וַיָּחֶל נֹחַ אִישׁ הָאֲדָמָה",
            sound: "va-ya-khel no-akh ish ha-a-da-ma",
            gloss: "Noah began, a man of the soil",
            href: "/lexicon/H2490"
          },
          {
            form: "וַיִּטַּע כָּרֶם",
            sound: "va-yit-ta ka-rem",
            gloss: "and he planted a vineyard",
            href: "/lexicon/H3754"
          },
          {
            form: "וַיֵּשְׁתְּ מִן הַיַּיִן",
            sound: "va-ye-shet min hai-ya-yin",
            gloss: "and he drank of the wine",
            href: "/lexicon/H3196"
          },
          {
            form: "וַיִּשְׁכָּר",
            sound: "va-yish-kar",
            gloss: "and he became drunk",
            href: "/lexicon/H7937"
          }
        ]
      },
      {
        title: "Ham sees",
        body: "Ham sees his father's nakedness and tells his brothers, but Shem and Japheth cover it without looking.",
        lines: [
          {
            form: "וַיַּרְא חָם",
            sound: "va-yar kham",
            gloss: "and Ham saw",
            href: "/lexicon/H7200"
          },
          {
            form: "אֵת עֶרְוַת אָבִיו",
            sound: "et er-vat a-viv",
            gloss: "the nakedness of his father",
            href: "/lexicon/H6172"
          },
          {
            form: "וַיַּגֵּד לִשְׁנֵי אֶחָיו",
            sound: "va-yag-ged lish-ne e-khav",
            gloss: "and he told his two brothers",
            href: "/lexicon/H251"
          },
          {
            form: "וְעֶרְוַת אֲבִיהֶם לֹא רָאוּ",
            sound: "ve-er-vat a-vi-hem lo ra-u",
            gloss: "and their father's nakedness they did not see",
            href: "/lexicon/H7200"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיִּשְׁכָּר mean?",
        answer: "and he became drunk"
      },
      {
        prompt: "Who saw his father's nakedness?",
        answer: "Ham"
      },
      {
        prompt: "What did Noah plant?",
        answer: "a vineyard"
      }
    ]
  },
  {
    slug: "gen9-curse-and-blessing",
    title: "Curse and blessing",
    aim: "Recognize אָרוּר as cursed and בָּרוּךְ as blessed in Noah's words.",
    practices: [
      "Say אָרוּר and notice the qamats under the first letter.",
      "Say בָּרוּךְ and notice the shureq in the last syllable."
    ],
    passage: {
      reference: "Genesis 9:24–27",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Two words",
        body: "אָרוּר and בָּרוּךְ are passive participles used as pronouncements. One falls on Canaan; the other rises to the LORD, the God of Shem. The same chapter holds both."
      }
    ],
    steps: [
      {
        title: "Noah wakes",
        body: "Noah wakes from his wine and knows what his youngest son has done, then speaks.",
        lines: [
          {
            form: "וַיִּיקֶץ נֹחַ מִיֵּינוֹ",
            sound: "va-yi-kets no-akh mi-ye-no",
            gloss: "and Noah awoke from his wine",
            href: "/lexicon/H3364"
          },
          {
            form: "וַיֵּדַע אֵת אֲשֶׁר עָשָׂה",
            sound: "va-ye-da et a-sher a-sah",
            gloss: "and he knew what he had done",
            href: "/lexicon/H3045"
          },
          {
            form: "בְּנוֹ הַקָּטָן",
            sound: "be-no haq-qa-tan",
            gloss: "his youngest son",
            href: "/lexicon/H6996"
          }
        ]
      },
      {
        title: "Curse and blessing",
        body: "Canaan is cursed as a servant, while blessing is given to the LORD, the God of Shem.",
        lines: [
          {
            form: "אָרוּר כְּנָעַן",
            sound: "a-rur ke-na-an",
            gloss: "cursed be Canaan",
            href: "/lexicon/H3667"
          },
          {
            form: "עֶבֶד עֲבָדִים יִהְיֶה",
            sound: "e-ved a-va-dim yih-yeh",
            gloss: "a servant of servants he shall be",
            href: "/lexicon/H5650"
          },
          {
            form: "בָּרוּךְ יְהֹוָה אֱלֹהֵי שֵׁם",
            sound: "ba-rukh a-do-nai e-lo-he shem",
            gloss: "blessed be the LORD, the God of Shem",
            href: "/lexicon/H1288"
          },
          {
            form: "וִיהִי כְנַעַן עֶבֶד",
            sound: "vi-hi khe-na-an e-ved",
            gloss: "and let Canaan be a servant",
            href: "/lexicon/H5650"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does אָרוּר mean?",
        answer: "cursed"
      },
      {
        prompt: "What does בָּרוּךְ mean?",
        answer: "blessed"
      },
      {
        prompt: "Who is cursed in Noah's words?",
        answer: "Canaan"
      }
    ]
  },
  {
    slug: "gen9-noah-died",
    title: "Noah's years",
    aim: "Notice וַיְחִי and וַיָּמֹת as the verbs that close Noah's life.",
    practices: [
      "Say וַיְחִי and notice the silent shewa under the first.",
      "Say וַיָּמֹת and notice the holem in the last syllable."
    ],
    passage: {
      reference: "Genesis 9:28–29",
      href: "/word/read?book=Genesis&chapter=9&translation=ESV"
    },
    status: "ready",
    notes: [
      {
        title: "Living and dying",
        body: "The closing verses count Noah's years after the flood and then his whole life. The last verb is וַיָּמֹת, and he died. The account ends there."
      }
    ],
    steps: [
      {
        title: "After the flood",
        body: "Noah lives three hundred fifty years after the flood.",
        lines: [
          {
            form: "וַיְחִי נֹחַ אַחַר הַמַּבּוּל",
            sound: "va-ye-khi no-akh a-khar ham-mab-bul",
            gloss: "and Noah lived after the flood",
            href: "/lexicon/H2421"
          },
          {
            form: "שְׁלֹשׁ מֵאוֹת שָׁנָה",
            sound: "she-losh me-ot sha-nah",
            gloss: "three hundred years",
            href: "/lexicon/H3967"
          },
          {
            form: "וַחֲמִשִּׁים שָׁנָה",
            sound: "va-kha-mish-shim sha-nah",
            gloss: "and fifty years",
            href: "/lexicon/H2572"
          }
        ]
      },
      {
        title: "All his days",
        body: "All the days of Noah come to nine hundred fifty years, and then he dies.",
        lines: [
          {
            form: "וַיִּהְיוּ כָּל יְמֵי נֹחַ",
            sound: "va-yih-yu kol ye-me no-akh",
            gloss: "and all the days of Noah were",
            href: "/lexicon/H3117"
          },
          {
            form: "תְּשַׁע מֵאוֹת שָׁנָה",
            sound: "te-sha me-ot sha-nah",
            gloss: "nine hundred years",
            href: "/lexicon/H8672"
          },
          {
            form: "וַיָּמֹת",
            sound: "va-ya-mot",
            gloss: "and he died",
            href: "/lexicon/H4191"
          }
        ]
      }
    ],
    checks: [
      {
        prompt: "What does וַיְחִי mean?",
        answer: "and he lived"
      },
      {
        prompt: "What does וַיָּמֹת mean?",
        answer: "and he died"
      },
      {
        prompt: "How many years did Noah live in all?",
        answer: "nine hundred fifty years"
      }
    ]
  },
]
