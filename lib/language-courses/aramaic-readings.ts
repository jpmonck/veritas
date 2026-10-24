import type { CourseLesson } from './types'

export const aramaicSceneLessons: CourseLesson[] = [
  {
    slug: "tell-the-dream",
    title: "Tell the dream",
    aim: "Hear the command אֱמַר, with a patah where Hebrew puts a holem.",
    practices: ["אֱמַר, tell", "חֶלְמָא, the dream"],
    passage: { reference: "Daniel 2:4", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is Tell the dream.",
        lines: [
          { form: "אֱמַר חֶלְמָא", sound: "e-mar khel-ma", gloss: "Tell the dream." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֱמַר", sound: "e-mar", gloss: "tell, say", note: "Imperative. Patah under the mem." },
          { form: "חֶלְמָא", sound: "khel-ma", gloss: "the dream", note: "Emphatic. The Hebrew look-alike is חֲלוֹם." },
          { form: "לְעַבְדָךְ", sound: "le-av-dakh", gloss: "to your servant", note: "The vowels in the margin. The consonants written in the line are plural, and the reader’s English says servants." },
          { form: "נְחַוֵּא", sound: "ne-khav-ve", gloss: "we will show" },
        ],
      },
      {
        title: "The command has a patah",
        body: "אֱמַר is the imperative \"tell\" or \"say.\" The Hebrew imperative of this verb is אֱמֹר, spelled with a holem. Aramaic instead uses a patah: e-mar, not e-mor. חֶלְמָא means \"the dream,\" emphatic, so the line reads \"tell the dream.\" The words that follow ask that it be told to the servants and promise \"we will show the interpretation.\" The vowels printed for \"the servants\" are לְעַבְדָךְ, \"to your servant.\" The consonants in the line are plural, and the reader's English follows those consonants: \"your servants.\"",
      },
      {
        title: 'Say it again',
        body: "Say אֱמַר חֶלְמָא again, with a patah in the command.",
        lines: [
          { form: "אֱמַר חֶלְמָא", sound: "e-mar khel-ma", gloss: "Tell the dream." },
        ],
      },
    ],
    checks: [
      { prompt: "How does the Aramaic command differ from Hebrew אֱמֹר?", answer: "It has a patah: אֱמַר. The Hebrew command has a holem." },
      { prompt: "What does חֶלְמָא mean?", answer: "The dream." },
      { prompt: "Why does the English say servants?", answer: "The consonants written in the line are plural. The margin vowels are singular, to your servant." },
    ],
  },
  {
    slug: "answered-and-said",
    title: "The king answered and said",
    aim: "Hear two participles do the work of a past sentence.",
    practices: ["עָנֵה, answering", "וְאָמַר, and saying"],
    passage: { reference: "Daniel 2:5", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is The king answered and said.",
        lines: [
          { form: "עָנֵה מַלְכָּא וְאָמַר", sound: "a-neh mal-ka ve-a-mar", gloss: "The king answered and said." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "עָנֵה", sound: "a-neh", gloss: "answering", note: "A participle." },
          { form: "וְאָמַר", sound: "ve-a-mar", gloss: "and saying", note: "Also a participle. It looks like the Hebrew perfect אָמַר." },
          { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king" },
        ],
      },
      {
        title: "Participles for a past scene",
        body: "עָנֵה and וְאָמַר are participles: answering and saying. Aramaic often narrates a past scene this way. The reader’s English is answered and said. Hebrew narrates this kind of scene with וַיַּעַן וַיֹּאמֶר. וְאָמַר looks like the Hebrew perfect he said. In this formula it is a participle beside עָנֵה. You will meet the pair again and again.",
      },
      {
        title: 'Say it again',
        body: "Say עָנֵה מַלְכָּא וְאָמַר again, as one past sentence.",
        lines: [
          { form: "עָנֵה מַלְכָּא וְאָמַר", sound: "a-neh mal-ka ve-a-mar", gloss: "The king answered and said." },
        ],
      },
    ],
    checks: [
      { prompt: "What form are עָנֵה and וְאָמַר?", answer: "Participles: answering and saying." },
      { prompt: "What is the reader’s English?", answer: "The king answered and said." },
      { prompt: "What is the Hebrew look-alike of the formula?", answer: "וַיַּעַן וַיֹּאמֶר." },
    ],
  },
  {
    slug: "if-you-do-not",
    title: "If you do not",
    aim: "Hear הֵן as if, where Hebrew הֵן means behold.",
    practices: ["הֵן, if", "לָא, not"],
    passage: { reference: "Daniel 2:5", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is if not.",
        lines: [
          { form: "הֵן לָא", sound: "hayn la", gloss: "if not" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "הֵן", sound: "hayn", gloss: "if", note: "Hebrew הֵן means behold." },
          { form: "לָא", sound: "la", gloss: "not" },
          { form: "תְהוֹדְעוּנַּנִי", sound: "te-ho-de-u-na-ni", gloss: "you make known to me" },
          { form: "מִלְּתָא", sound: "mil-le-ta", gloss: "the word, the matter", note: "Emphatic." },
        ],
      },
      {
        title: "הֵן means if",
        body: "הֵן in Aramaic is if. In Hebrew, הֵן is behold. That one letter is a sign you have left Hebrew. הֵן לָא is if not. The long verb after it is you make known to me. With the dream and its interpretation, the reader’s English is if you do not make known to me the dream and its interpretation. The threat that follows can wait. The new point is the if.",
      },
      {
        title: 'Say it again',
        body: "Say הֵן לָא again, and hear if not.",
        lines: [
          { form: "הֵן לָא", sound: "hayn la", gloss: "if not" },
        ],
      },
    ],
    checks: [
      { prompt: "What does Aramaic הֵן mean?", answer: "If." },
      { prompt: "What does Hebrew הֵן mean?", answer: "Behold." },
      { prompt: "What is הֵן לָא?", answer: "If not." },
    ],
  },
  {
    slug: "gifts-and-honor",
    title: "Gifts and great honor",
    aim: "Hear the plural ending וּן on you shall receive.",
    practices: ["מַתְּנָן, gifts", "תְּקַבְּלוּן, you shall receive"],
    passage: { reference: "Daniel 2:6", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is gifts and rewards and great honor.",
        lines: [
          { form: "מַתְּנָן וּנְבִזְבָּה וִיקָר שַׂגִּיא", sound: "mat-te-nan u-ne-viz-ba vi-kar sag-gee", gloss: "gifts and rewards and great honor" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "מַתְּנָן", sound: "mat-te-nan", gloss: "gifts" },
          { form: "וִיקָר", sound: "vi-kar", gloss: "and honor" },
          { form: "שַׂגִּיא", sound: "sag-gee", gloss: "great" },
          { form: "תְּקַבְּלוּן", sound: "te-kab-be-lun", gloss: "you shall receive", note: "The plural ending is וּן." },
        ],
      },
      {
        title: "The plural verb ends in nun",
        body: "תְּקַבְּלוּן is you shall receive. The ending וּן is the plural. Hebrew would end the same person in וּ, without that nun. You will hear this nun on many Aramaic plurals, on nouns and on verbs. שַׂגִּיא is great. The line is the king’s promise: gifts and rewards and great honor. The reader’s English says you shall receive them from me.",
      },
      {
        title: 'Say it again',
        body: "Say the gifts, then תְּקַבְּלוּן, and keep the nun.",
        lines: [
          { form: "מַתְּנָן וּנְבִזְבָּה וִיקָר שַׂגִּיא", sound: "mat-te-nan u-ne-viz-ba vi-kar sag-gee", gloss: "gifts and rewards and great honor" },
        ],
      },
    ],
    checks: [
      { prompt: "What ending marks you shall receive as plural?", answer: "וּן. Hebrew would use וּ." },
      { prompt: "What does שַׂגִּיא mean?", answer: "Great." },
      { prompt: "What does the king promise?", answer: "Gifts and rewards and great honor." },
    ],
  },
  {
    slug: "a-second-time",
    title: "A second time",
    aim: "Hear the plural participle end in nun, where Hebrew ends in mem.",
    practices: ["תִנְיָנוּת, a second time", "וְאָמְרִין, and saying"],
    passage: { reference: "Daniel 2:7", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is They answered a second time and said.",
        lines: [
          { form: "עֲנוֹ תִנְיָנוּת וְאָמְרִין", sound: "a-no tin-ya-nut ve-a-me-reen", gloss: "They answered a second time and said." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "עֲנוֹ", sound: "a-no", gloss: "they answered", note: "A past form, they, not the participle of verse 5." },
          { form: "תִנְיָנוּת", sound: "tin-ya-nut", gloss: "a second time" },
          { form: "וְאָמְרִין", sound: "ve-a-me-reen", gloss: "and saying", note: "Plural participle. Hebrew אֹמְרִים ends in mem." },
        ],
      },
      {
        title: "The plural ends in nun",
        body: "The plural participle is וְאָמְרִין, meaning “and saying.” Its ending is ־ין. Hebrew אֹמְרִים ends in ־ים, with mem. The Aramaic plural uses nun. עֲנוֹ means “they answered,” a completed past form. תִנְיָנוּת means “a second time.” In English the reader has “they answered a second time and said.” These are not the two participles from verse 5. The opening word here is a past “they.”",
      },
      {
        title: 'Say it again',
        body: "Say the line again, and hear the nun on וְאָמְרִין.",
        lines: [
          { form: "עֲנוֹ תִנְיָנוּת וְאָמְרִין", sound: "a-no tin-ya-nut ve-a-me-reen", gloss: "They answered a second time and said." },
        ],
      },
    ],
    checks: [
      { prompt: "How does וְאָמְרִין differ from Hebrew אֹמְרִים?", answer: "It ends in nun. The Hebrew plural ends in mem." },
      { prompt: "What does תִנְיָנוּת mean?", answer: "A second time." },
      { prompt: "Is עֲנוֹ the same form as עָנֵה in verse 5?", answer: "No. עֲנוֹ is they answered. עָנֵה is the participle answering." },
    ],
  },
  {
    slug: "you-are-buying-time",
    title: "You are buying time",
    aim: "Hear אֲנָה as I, and אַנְתּוּן as you.",
    practices: ["אֲנָה, I", "אַנְתּוּן, you"],
    passage: { reference: "Daniel 2:8–9", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is I know that.",
        lines: [
          { form: "יָדַע אֲנָה דִּי", sound: "ya-da a-na dee", gloss: "I know that" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֲנָה", sound: "a-na", gloss: "I", note: "The Hebrew look-alike is אֲנִי." },
          { form: "אַנְתּוּן", sound: "an-tun", gloss: "you", note: "Plural. The Hebrew look-alike is אַתֶּם." },
          { form: "עִדָּנָא", sound: "id-da-na", gloss: "the time" },
          { form: "זָבְנִין", sound: "za-ve-neen", gloss: "buying" },
        ],
      },
      {
        title: "I and you",
        body: "אֲנָה means “I.” Hebrew has אֲנִי. אַנְתּוּן means “you,” plural. Hebrew has אַתֶּם. The king’s line is “I know that you are buying time.” עִדָּנָא means “the time,” and זָבְנִין means “buying.” Verse 9 repeats the same “if”: if you do not make the dream known, there is one sentence for them. Keep to the pronouns in this lesson. They come back in every speech.",
      },
      {
        title: 'Say it again',
        body: "Say יָדַע אֲנָה דִּי again: I know that.",
        lines: [
          { form: "יָדַע אֲנָה דִּי", sound: "ya-da a-na dee", gloss: "I know that" },
        ],
      },
    ],
    checks: [
      { prompt: "What is the Hebrew look-alike of אֲנָה?", answer: "אֲנִי, I." },
      { prompt: "What is אַנְתּוּן?", answer: "You, plural. Hebrew אַתֶּם." },
      { prompt: "What does the king know they are doing?", answer: "Buying time." },
    ],
  },
  {
    slug: "there-is-not-a-man",
    title: "There is not a man",
    aim: "Hear אִיתַי as there is, with לָא.",
    practices: ["אִיתַי, there is", "אֲנָשׁ, a man"],
    passage: { reference: "Daniel 2:10", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is there is not a man.",
        lines: [
          { form: "לָא אִיתַי אֲנָשׁ", sound: "la ee-tai a-nash", gloss: "there is not a man" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אִיתַי", sound: "ee-tai", gloss: "there is", note: "The Hebrew look-alike is יֵשׁ." },
          { form: "אֲנָשׁ", sound: "a-nash", gloss: "a man", note: "The Hebrew look-alike is אֱנוֹשׁ." },
          { form: "קֳדָם", sound: "ko-dam", gloss: "before", note: "The Hebrew look-alike for the job is לִפְנֵי. Hebrew קֶדֶם is east, or ancient." },
        ],
      },
      {
        title: "There is, and there is not",
        body: "אִיתַי means “there is.” Hebrew has יֵשׁ. With לָא, the line means “there is not.” לָא אִיתַי אֲנָשׁ means “there is not a man.” The Chaldeans say this before the king: no man on earth can show the king’s matter. קֳדָם means “before,” in the king’s presence. It resembles Hebrew קֶדֶם somewhat, but its function is the function of לִפְנֵי.",
      },
      {
        title: 'Say it again',
        body: "Say לָא אִיתַי אֲנָשׁ again: there is not a man.",
        lines: [
          { form: "לָא אִיתַי אֲנָשׁ", sound: "la ee-tai a-nash", gloss: "there is not a man" },
        ],
      },
    ],
    checks: [
      { prompt: "What does אִיתַי mean?", answer: "There is. Hebrew יֵשׁ." },
      { prompt: "What is לָא אִיתַי?", answer: "There is not." },
      { prompt: "What does קֳדָם mean here?", answer: "Before. Hebrew uses לִפְנֵי for that job." },
    ],
  },
  {
    slug: "the-king-with-he",
    title: "The king, spelled with he",
    aim: "See the emphatic ending written with ה, and still read the king.",
    practices: ["מַלְכָּה, the king", "אֱלָהִין, gods"],
    passage: { reference: "Daniel 2:11", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is the king.",
        lines: [
          { form: "מַלְכָּה", sound: "mal-ka", gloss: "the king" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "מַלְכָּה", sound: "mal-ka", gloss: "the king", note: "Emphatic, spelled with ה." },
          { form: "אֱלָהִין", sound: "e-la-heen", gloss: "gods", note: "Plural in nun. Hebrew אֱלֹהִים ends in mem." },
          { form: "לָהֵן", sound: "la-hen", gloss: "except", note: "Not the if of הֵן." },
        ],
      },
      {
        title: "He can be the emphatic ending",
        body: "מַלְכָּה is the king. The emphatic ending is normally א, yet here it is ה. Do not read it as the Hebrew word מַלְכָּה, queen. It is still king, and the reader’s English is the king. אֱלָהִין is gods, the plural, with nun where Hebrew אֱלֹהִים has mem. לָהֵן in this verse is except, a different word from הֵן, if. The reader’s line is except the gods.",
      },
      {
        title: 'Say it again',
        body: "Say מַלְכָּה and hear the king, then אֱלָהִין, gods.",
        lines: [
          { form: "מַלְכָּה", sound: "mal-ka", gloss: "the king" },
        ],
      },
    ],
    checks: [
      { prompt: "What does מַלְכָּה mean in Daniel 2:11?", answer: "The king. The ה is the emphatic ending." },
      { prompt: "Why not read it as Hebrew queen?", answer: "It is the Aramaic word king, with the emphatic written as ה." },
      { prompt: "What is the Hebrew look-alike of אֱלָהִין?", answer: "אֱלֹהִים. Aramaic ends the plural in nun." },
    ],
  },
  {
    slug: "the-king-was-angry",
    title: "The decree went out",
    aim: "Hear the emphatic plural, the wise men.",
    practices: ["וְדָתָא, and the decree", "חַכִּימַיָּא, the wise men"],
    passage: { reference: "Daniel 2:12–13", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is And the decree went out.",
        lines: [
          { form: "וְדָתָא נֶפְקַת", sound: "ve-da-ta nef-kat", gloss: "And the decree went out." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וְדָתָא", sound: "ve-da-ta", gloss: "and the decree", note: "Emphatic, the decree." },
          { form: "וְחַכִּימַיָּא", sound: "ve-kha-kee-ma-ya", gloss: "and the wise men", note: "Emphatic plural." },
          { form: "וּקְצַף", sound: "u-ke-tsaf", gloss: "and wrath", note: "The Hebrew look-alike is קֶצֶף." },
          { form: "בְּנַס", sound: "be-nas", gloss: "was angry" },
        ],
      },
      {
        title: "The emphatic plural",
        body: "You know the emphatic singular, מַלְכָּא, the king. חַכִּימַיָּא is the wise men, the emphatic plural. Hebrew would say הַחֲכָמִים. וְדָתָא is and the decree. The reader’s English of the scene is that the king was angry and very furious, and the decree went out, and the wise men were about to be killed.",
      },
      {
        title: 'Say it again',
        body: "Say וְדָתָא נֶפְקַת, the decree went out, then חַכִּימַיָּא, the wise men.",
        lines: [
          { form: "וְדָתָא נֶפְקַת", sound: "ve-da-ta nef-kat", gloss: "And the decree went out." },
        ],
      },
    ],
    checks: [
      { prompt: "What is חַכִּימַיָּא?", answer: "The wise men, emphatic plural. Hebrew would say הַחֲכָמִים." },
      { prompt: "What is וְדָתָא?", answer: "And the decree." },
      { prompt: "What was about to happen to the wise men?", answer: "They were about to be killed." },
    ],
  },
  {
    slug: "prudence",
    title: "Prudence and discretion",
    aim: "Hear בֵּאדַיִן as then.",
    practices: ["בֵּאדַיִן, then", "עֵטָא וּטְעֵם, prudence and discretion"],
    passage: { reference: "Daniel 2:14–16", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is Then Daniel replied.",
        lines: [
          { form: "בֵּאדַיִן דָּנִיֵּאל הֲתִיב", sound: "be-a-da-yin da-ni-yel ha-teev", gloss: "Then Daniel replied." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "בֵּאדַיִן", sound: "be-a-da-yin", gloss: "then", note: "Also spelled אֱדַיִן. The Hebrew look-alike for the job is אָז." },
          { form: "עֵטָא", sound: "e-ta", gloss: "counsel, prudence" },
          { form: "וּטְעֵם", sound: "u-te-em", gloss: "and discretion", note: "Hebrew טַעַם is taste. Here the word is discretion." },
        ],
      },
      {
        title: "Then",
        body: "בֵּאדַיִן means then. It opens many sentences, sometimes spelled אֱדַיִן. For that beat in a story Hebrew uses אָז, or a verb with vav. Daniel replied with עֵטָא וּטְעֵם, prudence and discretion, to Arioch. טְעֵם looks like Hebrew טַעַם, taste. In this line it is discretion. He then asks the king for time.",
      },
      {
        title: 'Say it again',
        body: "Say בֵּאדַיִן דָּנִיֵּאל הֲתִיב again: then Daniel replied.",
        lines: [
          { form: "בֵּאדַיִן דָּנִיֵּאל הֲתִיב", sound: "be-a-da-yin da-ni-yel ha-teev", gloss: "Then Daniel replied." },
        ],
      },
    ],
    checks: [
      { prompt: "What does בֵּאדַיִן mean?", answer: "Then." },
      { prompt: "What is the reader’s English of עֵטָא וּטְעֵם?", answer: "Prudence and discretion." },
      { prompt: "What Hebrew word looks like טְעֵם?", answer: "טַעַם, taste. In this line the Aramaic word is discretion." },
    ],
  },
  {
    slug: "the-mystery",
    title: "The mystery was revealed",
    aim: "Hear a passive, was revealed, beside the mystery.",
    practices: ["רָזָה, the mystery", "גֲלִי, was revealed"],
    passage: { reference: "Daniel 2:17–19", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is the mystery was revealed.",
        lines: [
          { form: "רָזָה גֲלִי", sound: "ra-za ge-li", gloss: "the mystery was revealed" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "רָזָה", sound: "ra-za", gloss: "the mystery" },
          { form: "גֲלִי", sound: "ge-li", gloss: "was revealed", note: "Passive. The Hebrew look-alike for the job is נִגְלָה." },
          { form: "אֱלָהּ שְׁמַיָּא", sound: "e-lah she-ma-ya", gloss: "the God of heaven", note: "אֱלָהּ is construct: God of." },
        ],
      },
      {
        title: "Was revealed",
        body: "A passive form of the simple verb is גֲלִי, meaning was revealed. The Hebrew counterpart for this function is a niphal, נִגְלָה. The stem’s name is not needed yet. In the reader’s English the line is the mystery was revealed to Daniel in a vision of the night. The mystery is רָזָה. Earlier, they seek mercy from the God of heaven. אֱלָהּ שְׁמַיָּא is construct plus emphatic: God of heaven, not the emphatic God alone.",
      },
      {
        title: 'Say it again',
        body: "Say רָזָה גֲלִי again: the mystery was revealed.",
        lines: [
          { form: "רָזָה גֲלִי", sound: "ra-za ge-li", gloss: "the mystery was revealed" },
        ],
      },
    ],
    checks: [
      { prompt: "What does גֲלִי mean?", answer: "Was revealed. It is passive." },
      { prompt: "What is רָזָה?", answer: "The mystery." },
      { prompt: "What does אֱלָהּ שְׁמַיָּא mean?", answer: "The God of heaven. אֱלָהּ is the construct, God of." },
    ],
  },
  {
    slug: "blessed-be-the-name",
    title: "Blessed be the name",
    aim: "Hear the verb be, where Hebrew says הָיָה.",
    practices: ["לֶהֱוֵא, let it be", "מְבָרַךְ, blessed"],
    passage: { reference: "Daniel 2:20–23", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is Blessed be the name of God.",
        lines: [
          { form: "לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ", sound: "le-he-ve she-meh dee e-la-ha me-va-rakh", gloss: "Blessed be the name of God" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "לֶהֱוֵא", sound: "le-he-ve", gloss: "let it be", note: "From the verb be. Hebrew הָיָה, and the wish יְהִי." },
          { form: "מְבָרַךְ", sound: "me-va-rakh", gloss: "blessed" },
          { form: "מִן עָלְמָא", sound: "min a-le-ma", gloss: "from the age, forever" },
        ],
      },
      {
        title: "The verb be",
        body: "From the Aramaic verb be comes לֶהֱוֵא, meaning let it be. The Hebrew look-alike is הָיָה, and the Hebrew wish is יְהִי. The line reads let the name of God be blessed. The reader’s English is Blessed be the name of God forever and ever. מִן עָלְמָא וְעַד עָלְמָא means from the age and until the age. You already met the plural לְעָלְמִין, forever, in the greeting. This is the emphatic singular, the age.",
      },
      {
        title: 'Say it again',
        body: "Say לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא again, then add מְבָרַךְ, blessed.",
        lines: [
          { form: "לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ", sound: "le-he-ve she-meh dee e-la-ha me-va-rakh", gloss: "Blessed be the name of God" },
        ],
      },
    ],
    checks: [
      { prompt: "What verb is לֶהֱוֵא from?", answer: "The verb be. Hebrew הָיָה." },
      { prompt: "What is the reader’s English of the blessing?", answer: "Blessed be the name of God." },
      { prompt: "How does עָלְמָא differ from לְעָלְמִין?", answer: "עָלְמָא is the emphatic singular, the age. לְעָלְמִין is the plural, for ages." },
    ],
  },
  {
    slug: "do-not-destroy",
    title: "Do not destroy",
    aim: "Hear אַל as do not, beside לָא as not.",
    practices: ["אַל, do not", "קֳדָם מַלְכָּא, before the king"],
    passage: { reference: "Daniel 2:24–25", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is do not destroy.",
        lines: [
          { form: "אַל תְּהוֹבֵד", sound: "al te-ho-ved", gloss: "do not destroy" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אַל", sound: "al", gloss: "do not", note: "The Hebrew look-alike is אַל, the same job." },
          { form: "תְּהוֹבֵד", sound: "te-ho-ved", gloss: "destroy" },
          { form: "קֳדָם מַלְכָּא", sound: "ko-dam mal-ka", gloss: "before the king" },
        ],
      },
      {
        title: "אַל is do not",
        body: "A statement is negated by לָא: there is not, you shall not. A command is negated by אַל: do not. Hebrew uses אַל the same way. אַל תְּהוֹבֵד means do not destroy. Daniel says it of the wise men of Babylon, and asks to be brought in before the king. קֳדָם מַלְכָּא means before the king.",
      },
      {
        title: 'Say it again',
        body: "Say אַל תְּהוֹבֵד again: do not destroy.",
        lines: [
          { form: "אַל תְּהוֹבֵד", sound: "al te-ho-ved", gloss: "do not destroy" },
        ],
      },
    ],
    checks: [
      { prompt: "When is אַל used, rather than לָא?", answer: "With a command: do not. לָא negates a statement." },
      { prompt: "What is the Hebrew look-alike of אַל?", answer: "אַל, do not." },
      { prompt: "Where does Daniel ask to be brought?", answer: "Before the king, קֳדָם מַלְכָּא." },
    ],
  },
  {
    slug: "a-god-in-heaven",
    title: "A God in heaven",
    aim: "Hear אֱלָהּ without the emphatic ending: a God, there is.",
    practices: ["אִיתַי אֱלָהּ, there is a God", "בִּשְׁמַיָּא, in heaven"],
    passage: { reference: "Daniel 2:26–28", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is there is a God in heaven.",
        lines: [
          { form: "אִיתַי אֱלָהּ בִּשְׁמַיָּא", sound: "ee-tai e-lah bi-she-ma-ya", gloss: "there is a God in heaven" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "בְּרַם", sound: "be-ram", gloss: "but" },
          { form: "אֱלָהּ", sound: "e-lah", gloss: "a God", note: "Absolute, no emphatic א." },
          { form: "בִּשְׁמַיָּא", sound: "bi-she-ma-ya", gloss: "in heaven", note: "Emphatic plural." },
          { form: "הַאִיתָךְ", sound: "ha-ee-takh", gloss: "are you able" },
        ],
      },
      {
        title: "A God, not yet the emphatic",
        body: "The word אֱלָהּ lacks an emphatic א. It means a God, unlike the form אֱלָהָא. The phrase אִיתַי אֱלָהּ בִּשְׁמַיָּא means there is a God in heaven. In English the verse reads but there is a God in heaven who reveals mysteries. It is not something the wise men can show. The king has asked whether Daniel is able. The new point is the absolute אֱלָהּ next to the emphatic form you already know.",
      },
      {
        title: 'Say it again',
        body: "Say אִיתַי אֱלָהּ בִּשְׁמַיָּא again: there is a God in heaven.",
        lines: [
          { form: "אִיתַי אֱלָהּ בִּשְׁמַיָּא", sound: "ee-tai e-lah bi-she-ma-ya", gloss: "there is a God in heaven" },
        ],
      },
    ],
    checks: [
      { prompt: "Why is this אֱלָהּ and not אֱלָהָא?", answer: "This form is absolute: a God. אֱלָהָא is the emphatic." },
      { prompt: "What does אִיתַי אֱלָהּ mean?", answer: "There is a God." },
      { prompt: "What is the reader’s English of the line?", answer: "There is a God in heaven." },
    ],
  },
  {
    slug: "not-by-wisdom",
    title: "Not by wisdom in me",
    aim: "Hear לָא on a phrase: not by wisdom.",
    practices: ["לָא בְחָכְמָה, not by wisdom", "אִיתַי בִּי, that is in me"],
    passage: { reference: "Daniel 2:29–30", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is But as for me, not by wisdom.",
        lines: [
          { form: "וַאֲנָה לָא בְחָכְמָה", sound: "va-a-na la ve-khokh-ma", gloss: "But as for me, not by wisdom" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וַאֲנָה", sound: "va-a-na", gloss: "and I, as for me" },
          { form: "בְחָכְמָה", sound: "ve-khokh-ma", gloss: "by wisdom", note: "The Hebrew look-alike is חָכְמָה." },
          { form: "אִיתַי בִּי", sound: "ee-tai bee", gloss: "there is in me" },
        ],
      },
      {
        title: "Not because of wisdom",
        body: "The phrase לָא בְחָכְמָה means not by wisdom. Daniel says the mystery was not revealed because of the wisdom that is in him. In English the reader has not because of any wisdom that I have. The noun חָכְמָה is the Hebrew look-alike. In the preceding verse אַנְתְּה מַלְכָּא means you, O king: your thoughts on your bed. The pronoun אַנְתְּה means you. The Hebrew look-alike is אַתָּה.",
      },
      {
        title: 'Say it again',
        body: "Say וַאֲנָה לָא בְחָכְמָה again: as for me, not by wisdom.",
        lines: [
          { form: "וַאֲנָה לָא בְחָכְמָה", sound: "va-a-na la ve-khokh-ma", gloss: "But as for me, not by wisdom" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא בְחָכְמָה mean?", answer: "Not by wisdom." },
      { prompt: "What is the Hebrew look-alike of the noun?", answer: "חָכְמָה." },
      { prompt: "What is אַנְתְּה?", answer: "You. Hebrew אַתָּה." },
    ],
  },
  {
    slug: "one-great-image",
    title: "One great image",
    aim: "Hear חַד as one, and פַּרְזֶל as iron beside Hebrew בַּרְזֶל.",
    practices: ["צְלֵם חַד, one image", "פַּרְזֶל, iron"],
    passage: { reference: "Daniel 2:31–33", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is one great image.",
        lines: [
          { form: "צְלֵם חַד שַׂגִּיא", sound: "tse-lem khad sag-gee", gloss: "one great image" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אַנְתְּה", sound: "an-ta", gloss: "you", note: "אַנְתְּה. Hebrew אַתָּה." },
          { form: "חַד", sound: "khad", gloss: "one", note: "The Hebrew look-alike is אֶחָד." },
          { form: "פַרְזֶל", sound: "par-zel", gloss: "iron", note: "The Hebrew look-alike is בַּרְזֶל." },
          { form: "דְהַב", sound: "de-hav", gloss: "gold" },
        ],
      },
      {
        title: "Iron starts with pe",
        body: "The word חַד means one. Its Hebrew look-alike is אֶחָד. The phrase צְלֵם חַד שַׂגִּיא means one great image. Gold, דְהַב, is the head of the image. Iron and clay are the feet. The word פַּרְזֶל means iron. Its Hebrew look-alike is בַּרְזֶל. The first letter is pe in Aramaic but bet in Hebrew. When you see פַּרְזֶל, say iron, and notice that one letter.",
      },
      {
        title: 'Say it again',
        body: "Say צְלֵם חַד שַׂגִּיא, then פַּרְזֶל, iron.",
        lines: [
          { form: "צְלֵם חַד שַׂגִּיא", sound: "tse-lem khad sag-gee", gloss: "one great image" },
        ],
      },
    ],
    checks: [
      { prompt: "What is the Hebrew look-alike of חַד?", answer: "אֶחָד, one." },
      { prompt: "What is the Hebrew look-alike of פַּרְזֶל?", answer: "בַּרְזֶל, iron. Aramaic begins with pe." },
      { prompt: "What did the king see?", answer: "One great image." },
    ],
  },
  {
    slug: "a-stone",
    title: "A stone cut out",
    aim: "Hear לָא בִידַיִן, not by hands.",
    practices: ["אֶבֶן, a stone", "לָא בִידַיִן, not by hands"],
    passage: { reference: "Daniel 2:34–35", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is a stone that was not by hands.",
        lines: [
          { form: "אֶבֶן דִּי לָא בִידַיִן", sound: "e-ven dee la vi-da-yin", gloss: "a stone that was not by hands" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֶבֶן", sound: "e-ven", gloss: "a stone", note: "The Hebrew look-alike is אֶבֶן." },
          { form: "בִידַיִן", sound: "vi-da-yin", gloss: "by hands", note: "Plural in nun. Hebrew יָדַיִם." },
          { form: "הִתְגְּזֶרֶת", sound: "hit-ge-ze-ret", gloss: "was cut out" },
        ],
      },
      {
        title: "Not by hands",
        body: "אֶבֶן means a stone, and it looks the same as Hebrew אֶבֶן. דִּי לָא בִידַיִן means that was not by hands. The reader’s English is a stone was cut out by no human hand. בִידַיִן means by hands, the plural in nun. The stone strikes the image, and the metals become like chaff. The mountain at the end of verse 35 can wait for the reader. The line to say is the stone not cut by hands.",
      },
      {
        title: 'Say it again',
        body: "Say אֶבֶן דִּי לָא בִידַיִן again.",
        lines: [
          { form: "אֶבֶן דִּי לָא בִידַיִן", sound: "e-ven dee la vi-da-yin", gloss: "a stone that was not by hands" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא בִידַיִן mean?", answer: "Not by hands." },
      { prompt: "What is the Hebrew look-alike of אֶבֶן?", answer: "אֶבֶן, a stone." },
      { prompt: "What is the reader’s English of the stone?", answer: "A stone was cut out by no human hand." },
    ],
  },
  {
    slug: "the-head-of-gold",
    title: "The head of gold",
    aim: "Hear דִּי as of in the head of gold.",
    practices: ["אַנְתְּה הוּא, you are", "דַהֲבָא, the gold"],
    passage: { reference: "Daniel 2:36–38", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is you are the head of gold.",
        lines: [
          { form: "אַנְתְּה הוּא רֵאשָׁה דִּי דַהֲבָא", sound: "an-ta hu ray-sha dee da-ha-va", gloss: "you are the head of gold" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אַנְתְּה", sound: "an-ta", gloss: "you" },
          { form: "רֵאשָׁה", sound: "ray-sha", gloss: "the head", note: "Emphatic spelled with ה." },
          { form: "דַהֲבָא", sound: "da-ha-va", gloss: "the gold", note: "Emphatic. Hebrew זָהָב is the look-alike of the meaning." },
          { form: "מֶלֶךְ מַלְכַיָּא", sound: "me-lekh mal-ka-ya", gloss: "king of kings" },
        ],
      },
      {
        title: "Of, again",
        body: "דִּי here means of. רֵאשָׁה דִּי דַהֲבָא is the head of gold. אַנְתְּה הוּא means you are. The reader’s English is you are the head of gold. דַהֲבָא is the gold, emphatic. The Hebrew word for gold is זָהָב, a different shape. רֵאשָׁה uses ה for the emphatic, as מַלְכָּה did: the head, not a Hebrew feminine to puzzle over. Verse 36 has already said this was the dream, and we will tell its interpretation.",
      },
      {
        title: 'Say it again',
        body: "Say אַנְתְּה הוּא רֵאשָׁה דִּי דַהֲבָא again.",
        lines: [
          { form: "אַנְתְּה הוּא רֵאשָׁה דִּי דַהֲבָא", sound: "an-ta hu ray-sha dee da-ha-va", gloss: "you are the head of gold" },
        ],
      },
    ],
    checks: [
      { prompt: "What does דִּי mean in the head of gold?", answer: "Of." },
      { prompt: "What is the Hebrew look-alike for the meaning of דַהֲבָא?", answer: "זָהָב, gold." },
      { prompt: "Who is the head of gold?", answer: "The king. You are the head of gold." },
    ],
  },
  {
    slug: "after-you",
    title: "After you, another kingdom",
    aim: "Hear וּבָתְרָךְ as after you.",
    practices: ["וּבָתְרָךְ, and after you", "מַלְכוּ אָחֳרִי, another kingdom"],
    passage: { reference: "Daniel 2:39–43", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is and after you a kingdom shall arise.",
        lines: [
          { form: "וּבָתְרָךְ תְּקוּם מַלְכוּ", sound: "u-va-ta-rakh te-kum mal-khu", gloss: "and after you a kingdom shall arise" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וּבָתְרָךְ", sound: "u-va-ta-rakh", gloss: "and after you", note: "Hebrew אַחֲרֶיךָ is the look-alike of the job." },
          { form: "אָחֳרִי", sound: "a-kho-ree", gloss: "another" },
          { form: "תַקִּיפָה", sound: "ta-kee-fa", gloss: "strong" },
          { form: "כְּפַרְזְלָא", sound: "ke-far-ze-la", gloss: "as iron", note: "כְּ is as, the same as Hebrew כְּ." },
        ],
      },
      {
        title: "After",
        body: "וּבָתְרָךְ means and after you. Hebrew אַחֲרֶיךָ does that job. The reader’s English is another kingdom inferior to you shall arise after you, and a third kingdom of bronze. Verse 40 calls the fourth kingdom strong as iron. כְּפַרְזְלָא is as iron. כְּ is as, the same preposition as Hebrew. The feet of iron and clay in the next verses are the mix you already saw on the image. Say the after you line, and let the rest of the paragraph wait in the reader.",
      },
      {
        title: 'Say it again',
        body: "Say וּבָתְרָךְ תְּקוּם מַלְכוּ again: after you a kingdom shall arise.",
        lines: [
          { form: "וּבָתְרָךְ תְּקוּם מַלְכוּ", sound: "u-va-ta-rakh te-kum mal-khu", gloss: "and after you a kingdom shall arise" },
        ],
      },
    ],
    checks: [
      { prompt: "What does וּבָתְרָךְ mean?", answer: "And after you." },
      { prompt: "What is the Hebrew look-alike for that job?", answer: "אַחֲרֶיךָ." },
      { prompt: "What is כְּ in כְּפַרְזְלָא?", answer: "As. Strong as iron." },
    ],
  },
  {
    slug: "a-kingdom-forever",
    title: "A kingdom forever",
    aim: "Hear לָא on a kingdom that shall not be destroyed.",
    practices: ["מַלְכוּ דִּי לְעָלְמִין, a kingdom forever", "לָא תִתְחַבַּל, it shall not be destroyed"],
    passage: { reference: "Daniel 2:44–45", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is a kingdom forever that shall not be destroyed.",
        lines: [
          { form: "מַלְכוּ דִּי לְעָלְמִין לָא תִתְחַבַּל", sound: "mal-khu dee le-al-meen la tit-khab-bal", gloss: "a kingdom forever that shall not be destroyed" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֱלָהּ שְׁמַיָּא", sound: "e-lah she-ma-ya", gloss: "the God of heaven" },
          { form: "לְעָלְמִין", sound: "le-al-meen", gloss: "forever" },
          { form: "תִתְחַבַּל", sound: "tit-khab-bal", gloss: "it shall be destroyed" },
          { form: "אֶבֶן", sound: "e-ven", gloss: "a stone" },
        ],
      },
      {
        title: "Shall not be destroyed",
        body: "לָא תִתְחַבַּל means it shall not be destroyed. The לָא on the verb is the “not,” as you know. The kingdom is מַלְכוּ דִּי לְעָלְמִין, a kingdom that is forever. In the days of those kings, the God of heaven sets it up. The reader’s English is: the God of heaven will set up a kingdom that shall never be destroyed. Verse 45 returns to the stone cut from a mountain by no human hand.",
      },
      {
        title: 'Say it again',
        body: "Say מַלְכוּ דִּי לְעָלְמִין לָא תִתְחַבַּל again.",
        lines: [
          { form: "מַלְכוּ דִּי לְעָלְמִין לָא תִתְחַבַּל", sound: "mal-khu dee le-al-meen la tit-khab-bal", gloss: "a kingdom forever that shall not be destroyed" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא תִתְחַבַּל mean?", answer: "It shall not be destroyed." },
      { prompt: "Who sets up the kingdom?", answer: "The God of heaven." },
      { prompt: "What earlier line does לְעָלְמִין echo?", answer: "The greeting, forever." },
    ],
  },
  {
    slug: "god-of-gods",
    title: "Your God is God of gods",
    aim: "Hear the king name Daniel’s God.",
    practices: ["אֱלָהֲכוֹן, your God", "אֱלָהּ אֱלָהִין, God of gods"],
    passage: { reference: "Daniel 2:46–49", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is your God is God of gods.",
        lines: [
          { form: "אֱלָהֲכוֹן הוּא אֱלָהּ אֱלָהִין", sound: "e-la-ha-khon hu e-lah e-la-heen", gloss: "your God is God of gods" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֱלָהֲכוֹן", sound: "e-la-ha-khon", gloss: "your God", note: "The plural your. Hebrew כֶם is the look-alike of the suffix’s job." },
          { form: "אֱלָהִין", sound: "e-la-heen", gloss: "gods" },
          { form: "נְפַל", sound: "ne-fal", gloss: "fell" },
          { form: "סְגִד", sound: "se-gid", gloss: "paid homage, worshiped" },
        ],
      },
      {
        title: "Your, on the noun",
        body: "אֱלָהֲכוֹן means your God. The ending is “your,” plural. For that job, Hebrew uses a suffix such as the one in אֱלֹהֵיכֶם. הוּא is “is,” the little word of identity. אֱלָהּ אֱלָהִין is “God of gods,” construct plus plural. The reader’s English is: truly, your God is God of gods and Lord of kings. The king has fallen on his face and paid homage. The honors in verses 48 and 49 make Daniel chief, and his companions overseers. The line to keep is: your God is God of gods.",
      },
      {
        title: 'Say it again',
        body: "Say אֱלָהֲכוֹן הוּא אֱלָהּ אֱלָהִין again.",
        lines: [
          { form: "אֱלָהֲכוֹן הוּא אֱלָהּ אֱלָהִין", sound: "e-la-ha-khon hu e-lah e-la-heen", gloss: "your God is God of gods" },
        ],
      },
    ],
    checks: [
      { prompt: "What does the ending of אֱלָהֲכוֹן mean?", answer: "Your, plural. Hebrew uses a suffix such as the one in אֱלֹהֵיכֶם." },
      { prompt: "What is אֱלָהּ אֱלָהִין?", answer: "God of gods." },
      { prompt: "What did the king do before he said it?", answer: "He fell on his face and paid homage." },
    ],
  },
  {
    slug: "an-image-of-gold",
    title: "An image of gold",
    aim: "Hear sixty and six, and the image the king made.",
    practices: ["צְלֵם דִּי דְהַב, an image of gold", "שִׁתִּין, sixty"],
    passage: { reference: "Daniel 3:1–3", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is made an image of gold.",
        lines: [
          { form: "עֲבַד צְלֵם דִּי דְהַב", sound: "a-vad tse-lem dee de-hav", gloss: "made an image of gold" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "צְלֵם", sound: "tse-lem", gloss: "an image", note: "The Hebrew look-alike is צֶלֶם." },
          { form: "דְהַב", sound: "de-hav", gloss: "gold" },
          { form: "שִׁתִּין", sound: "shit-teen", gloss: "sixty", note: "Hebrew שִׁשִּׁים ends in mem." },
          { form: "שִׁת", sound: "sheyt", gloss: "six", note: "The Hebrew look-alike is שֵׁשׁ." },
        ],
      },
      {
        title: "Sixty ends in nun",
        body: "שִׁתִּין is sixty. The ending is nun. Hebrew שִׁשִּׁים ends in mem, the same plural difference you have already met. שִׁת is six. The image is sixty cubits high and six cubits wide. צְלֵם דִּי דְהַב is an image of gold. דִּי is “of.” The king made it in the plain of Dura, in the province of Babylon. The officials gathered in the next verses are a list of titles. You do not need every title yet. Say the image, and the sixty.",
      },
      {
        title: 'Say it again',
        body: "Say עֲבַד צְלֵם דִּי דְהַב, then שִׁתִּין, sixty.",
        lines: [
          { form: "עֲבַד צְלֵם דִּי דְהַב", sound: "a-vad tse-lem dee de-hav", gloss: "made an image of gold" },
        ],
      },
    ],
    checks: [
      { prompt: "What does שִׁתִּין mean, and how does it differ from Hebrew?", answer: "Sixty. Hebrew שִׁשִּׁים ends in mem. This ends in nun." },
      { prompt: "What is צְלֵם דִּי דְהַב?", answer: "An image of gold." },
      { prompt: "How high was the image?", answer: "Sixty cubits, and six cubits wide." },
    ],
  },
  {
    slug: "fall-and-worship",
    title: "Fall down and worship",
    aim: "Hear the herald’s command, with the plural nun.",
    practices: ["תִּפְּלוּן, you shall fall", "וְתִסְגְּדוּן, and you shall worship"],
    passage: { reference: "Daniel 3:4–7", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is you shall fall down and worship.",
        lines: [
          { form: "תִּפְּלוּן וְתִסְגְּדוּן", sound: "tip-pe-lun ve-tis-ge-dun", gloss: "you shall fall down and worship" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "תִּפְּלוּן", sound: "tip-pe-lun", gloss: "you shall fall", note: "Plural nun." },
          { form: "וְתִסְגְּדוּן", sound: "ve-tis-ge-dun", gloss: "and you shall worship" },
          { form: "לְצֶלֶם דַּהֲבָא", sound: "le-tse-lem da-ha-va", gloss: "to the image of gold" },
          { form: "אַתּוּן נוּרָא", sound: "a-tun nu-ra", gloss: "the furnace of fire" },
        ],
      },
      {
        title: "You shall, with nun",
        body: "תִּפְּלוּן means you shall fall. וְתִסְגְּדוּן means and you shall worship. Both of them end in וּן. In Hebrew these would end in וּ. The herald speaks it to the peoples: when you hear the music, you shall fall down and worship the image of gold. Anyone who does not is cast into the burning fiery furnace. אַתּוּן נוּרָא is the furnace of fire. The reader’s English is fall down and worship, and be cast into a burning fiery furnace.",
      },
      {
        title: 'Say it again',
        body: "Say תִּפְּלוּן וְתִסְגְּדוּן again, and keep both nuns.",
        lines: [
          { form: "תִּפְּלוּן וְתִסְגְּדוּן", sound: "tip-pe-lun ve-tis-ge-dun", gloss: "you shall fall down and worship" },
        ],
      },
    ],
    checks: [
      { prompt: "What does the ending וּן mark?", answer: "Plural you. Hebrew uses וּ." },
      { prompt: "What must they do when they hear the music?", answer: "Fall down and worship the image of gold." },
      { prompt: "What is the furnace called?", answer: "אַתּוּן נוּרָא, the furnace of fire." },
    ],
  },
  {
    slug: "they-do-not-serve",
    title: "They do not serve your gods",
    aim: "Hear לָא with a participle: they do not serve.",
    practices: ["לָא פָלְחִין, they do not serve", "לָא סָגְדִין, they do not worship"],
    passage: { reference: "Daniel 3:8–12", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is they do not serve.",
        lines: [
          { form: "לָא פָלְחִין", sound: "la fa-le-kheen", gloss: "they do not serve" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "גֻּבְרִין", sound: "guv-reen", gloss: "men", note: "Plural in nun." },
          { form: "יְהוּדָאיִן", sound: "ye-hu-da-een", gloss: "Jews" },
          { form: "פָלְחִין", sound: "fa-le-kheen", gloss: "serving", note: "They do not serve." },
          { form: "סָגְדִין", sound: "sa-ge-deen", gloss: "worshiping" },
        ],
      },
      {
        title: "לָא with the participle",
        body: "פָלְחִין is a plural participle, serving. With לָא it means they do not serve. סָגְדִין is worshiping, and לָא סָגְדִין is they do not worship. The Chaldeans name Shadrach, Meshach, and Abednego. The reader’s English is they do not serve your gods or worship the golden image. גֻּבְרִין is men, the plural in nun. The line to learn is the accusation. The list of officials around it can stay in the reader.",
      },
      {
        title: 'Say it again',
        body: "Say לָא פָלְחִין, they do not serve, then לָא סָגְדִין, they do not worship.",
        lines: [
          { form: "לָא פָלְחִין", sound: "la fa-le-kheen", gloss: "they do not serve" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא פָלְחִין mean?", answer: "They do not serve." },
      { prompt: "What form is פָלְחִין?", answer: "A plural participle, ending in nun." },
      { prompt: "Whom do the Chaldeans accuse?", answer: "Shadrach, Meshach, and Abednego." },
    ],
  },
  {
    slug: "we-will-not-worship",
    title: "We will not worship",
    aim: "Hear לָא נִסְגֻּד, we will not worship, and הֵן as if.",
    practices: ["הֵן, if", "לָא נִסְגֻּד, we will not worship"],
    passage: { reference: "Daniel 3:13–18", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is we will not worship.",
        lines: [
          { form: "לָא נִסְגֻּד", sound: "la nis-gud", gloss: "we will not worship" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וְהֵן", sound: "ve-hayn", gloss: "and if" },
          { form: "נִסְגֻּד", sound: "nis-gud", gloss: "we will worship" },
          { form: "אֱלָהַנָא", sound: "e-la-ha-na", gloss: "our God" },
          { form: "לְשֵׁיזָבוּתַנָא", sound: "le-she-za-vu-ta-na", gloss: "to deliver us" },
        ],
      },
      {
        title: "If not, we will not",
        body: "Verses 13–15 bring the three men before the king and name the furnace. הֵן is if, again. Verse 17 says that if our God is able to deliver us from the furnace, he will. Verse 18 turns: and if not, be it known that we will not serve your gods, and the image of gold we will not worship. לָא נִסְגֻּד is we will not worship. לָא with the verb is the refusal. The reader’s English is but if not, we will not serve your gods or worship the golden image that you have set up.",
      },
      {
        title: 'Say it again',
        body: "Say לָא נִסְגֻּד again: we will not worship.",
        lines: [
          { form: "לָא נִסְגֻּד", sound: "la nis-gud", gloss: "we will not worship" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא נִסְגֻּד mean?", answer: "We will not worship." },
      { prompt: "What does הֵן mean in this speech?", answer: "If." },
      { prompt: "What do they refuse, even if God does not deliver them?", answer: "They will not serve the king’s gods or worship the image." },
    ],
  },
  {
    slug: "four-men",
    title: "Four men, unbound",
    aim: "Hear בַּר as son, in one like a son of the gods.",
    practices: ["אַרְבְּעָה, four", "בַּר, son"],
    passage: { reference: "Daniel 3:19–25", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is four men.",
        lines: [
          { form: "גֻּבְרִין אַרְבְּעָה", sound: "guv-reen ar-be-a", gloss: "four men" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אַרְבְּעָה", sound: "ar-be-a", gloss: "four", note: "The Hebrew look-alike is אַרְבָּעָה." },
          { form: "שְׁרַיִן", sound: "she-ra-yin", gloss: "unbound" },
          { form: "לְבַר אֱלָהִין", sound: "le-var e-la-heen", gloss: "like a son of the gods", note: "בַּר is son. Hebrew בֵּן." },
          { form: "תְּלָתָא", sound: "te-la-ta", gloss: "three" },
        ],
      },
      {
        title: "Son is בַּר",
        body: "בַּר means son. בֵּן is the Hebrew look-alike. לְבַר אֱלָהִין resembles a son of the gods. The reader's English reads the fourth is like a son of the gods. Four men appear to the king, unbound, walking in the fire, with no harm on them. Three had been thrown in. תְּלָתָא means three, and אַרְבְּעָה means four. Verse 19 says the furnace was heated seven times over. The new word to keep is בַּר, son.",
      },
      {
        title: 'Say it again',
        body: "Say גֻּבְרִין אַרְבְּעָה, four men, then לְבַר אֱלָהִין.",
        lines: [
          { form: "גֻּבְרִין אַרְבְּעָה", sound: "guv-reen ar-be-a", gloss: "four men" },
        ],
      },
    ],
    checks: [
      { prompt: "What is the Hebrew look-alike of בַּר?", answer: "בֵּן, son." },
      { prompt: "What does לְבַר אֱלָהִין mean?", answer: "Like a son of the gods." },
      { prompt: "How many does the king see, and how many did he cast in?", answer: "He sees four. He cast in three." },
    ],
  },
  {
    slug: "come-out",
    title: "Come out of the fire",
    aim: "Hear the command come out, and the fire had no power.",
    practices: ["פֻּקוּ, come out", "לָא שְׁלֵט, had no power"],
    passage: { reference: "Daniel 3:26–30", href: "/word/read?book=Daniel&chapter=3&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is come out and come.",
        lines: [
          { form: "פֻּקוּ וֶאֱתוֹ", sound: "pu-ku ve-e-to", gloss: "come out and come" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "פֻּקוּ", sound: "pu-ku", gloss: "come out", note: "A command, plural." },
          { form: "אֱלָהָא עִלָּאָה", sound: "e-la-ha il-la-a", gloss: "the Most High God" },
          { form: "לָא שְׁלֵט נוּרָא", sound: "la she-let nu-ra", gloss: "the fire had no power" },
          { form: "בְּרִיךְ", sound: "be-rikh", gloss: "blessed" },
        ],
      },
      {
        title: "A plural command",
        body: "פֻּקוּ means come out, a command to more than one. וֶאֱתוֹ means and come. The king calls them servants of the Most High God. עִלָּאָה means most high, the emphatic form. The reader's English reads come out, come here. Then the fire had no power over their bodies, the hair was not singed, and the smell of fire had not come on them. לָא שְׁלֵט נוּרָא means the fire had no power. Verse 28 blesses their God, who sent his angel and delivered them.",
      },
      {
        title: 'Say it again',
        body: "Say פֻּקוּ וֶאֱתוֹ again: come out and come.",
        lines: [
          { form: "פֻּקוּ וֶאֱתוֹ", sound: "pu-ku ve-e-to", gloss: "come out and come" },
        ],
      },
    ],
    checks: [
      { prompt: "What does פֻּקוּ mean?", answer: "Come out. It is a plural command." },
      { prompt: "What does עִלָּאָה mean?", answer: "Most high. The Most High God." },
      { prompt: "What had the fire not done?", answer: "It had no power over their bodies, and its smell had not come on them." },
    ],
  },
  {
    slug: "peace-be-multiplied",
    title: "Peace be multiplied",
    aim: "Hear the letter’s greeting, and the plural your.",
    practices: ["שְׁלָמְכוֹן, your peace", "עִלָּאָה, the Most High"],
    passage: { reference: "Daniel 4:1–3", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    notes: [{ title: "English chapter 4", body: "The reader follows the English verse numbers. Daniel 4:1–3 is the letter that the Hebrew text places at Daniel 3:31–33." }],
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is May your peace increase.",
        lines: [
          { form: "שְׁלָמְכוֹן יִשְׂגֵּא", sound: "she-lam-khon yis-ge", gloss: "May your peace increase." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "שְׁלָמְכוֹן", sound: "she-lam-khon", gloss: "your peace", note: "The suffix is your, plural. Hebrew שָׁלוֹם is the look-alike of peace." },
          { form: "עַמְמַיָּא", sound: "a-me-ma-ya", gloss: "peoples" },
          { form: "אֱלָהָא עִלָּאָה", sound: "e-la-ha il-la-a", gloss: "the Most High God" },
          { form: "מַלְכוּתֵהּ מַלְכוּת עָלַם", sound: "mal-khu-teh mal-khut a-lam", gloss: "his kingdom is an everlasting kingdom" },
        ],
      },
      {
        title: "Your peace",
        body: "The reader's Daniel 4 starts here. In the Hebrew numbering, these verses close chapter 3. The greeting is שְׁלָמְכוֹן יִשְׂגֵּא, may your peace increase. The reader's English reads Peace be multiplied to you. The ending כוֹן means your, plural. Hebrew שָׁלוֹם is the look-alike of the peace in שְׁלָמְכוֹן. The letter goes to all peoples, nations, and languages. The Most High God has done signs and wonders, and his kingdom is an everlasting kingdom, from generation to generation.",
      },
      {
        title: 'Say it again',
        body: "Say שְׁלָמְכוֹן יִשְׂגֵּא again: peace be multiplied to you.",
        lines: [
          { form: "שְׁלָמְכוֹן יִשְׂגֵּא", sound: "she-lam-khon yis-ge", gloss: "May your peace increase." },
        ],
      },
    ],
    checks: [
      { prompt: "What is the reader’s English of שְׁלָמְכוֹן יִשְׂגֵּא?", answer: "Peace be multiplied to you." },
      { prompt: "What does the ending כוֹן mean?", answer: "Your, plural." },
      { prompt: "Where is this greeting in the reader?", answer: "Daniel 4:1. The Hebrew text numbers it at the end of chapter 3." },
    ],
  },
  {
    slug: "at-ease",
    title: "At ease in my house",
    aim: "Hear הֲוֵית as I was.",
    practices: ["אֲנָה, I", "הֲוֵית, I was"],
    passage: { reference: "Daniel 4:4–9", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is I, Nebuchadnezzar, was at ease.",
        lines: [
          { form: "אֲנָה נְבוּכַדְנֶצַּר שְׁלֵה הֲוֵית", sound: "a-nah ne-vu-khad-ne-tsar she-leh ha-veyt", gloss: "I, Nebuchadnezzar, was at ease" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֲנָה", sound: "a-nah", gloss: "I" },
          { form: "שְׁלֵה", sound: "she-leh", gloss: "at ease" },
          { form: "הֲוֵית", sound: "ha-veyt", gloss: "I was", note: "The verb be. Hebrew הָיִיתִי is the look-alike." },
          { form: "בְּבֵיתִי", sound: "be-vay-tee", gloss: "in my house" },
        ],
      },
      {
        title: "I was",
        body: "הֲוֵית means I was, coming from the verb be. The look-alike is Hebrew הָיִיתִי. אֲנָה נְבוּכַדְנֶצַּר שְׁלֵה הֲוֵית means I, Nebuchadnezzar, was at ease. The reader’s English adds and prospering in my palace. In the reader this is Daniel 4:4. Next verses bring the dream that frightened him and Daniel’s arrival. Say the I was line before continuing.",
      },
      {
        title: 'Say it again',
        body: "Say אֲנָה נְבוּכַדְנֶצַּר שְׁלֵה הֲוֵית again.",
        lines: [
          { form: "אֲנָה נְבוּכַדְנֶצַּר שְׁלֵה הֲוֵית", sound: "a-nah ne-vu-khad-ne-tsar she-leh ha-veyt", gloss: "I, Nebuchadnezzar, was at ease" },
        ],
      },
    ],
    checks: [
      { prompt: "What does הֲוֵית mean?", answer: "I was. Hebrew הָיִיתִי." },
      { prompt: "What is the reader’s English of the line?", answer: "I, Nebuchadnezzar, was at ease in my house." },
      { prompt: "Which English verse is this?", answer: "Daniel 4:4." },
    ],
  },
  {
    slug: "chop-down-the-tree",
    title: "Chop down the tree",
    aim: "Hear the command גֹּדּוּ, chop down, and the tree.",
    practices: ["אִילָן, a tree", "גֹּדּוּ, chop down"],
    passage: { reference: "Daniel 4:10–18", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is Chop down the tree.",
        lines: [
          { form: "גֹּדּוּ אִילָנָא", sound: "go-du ee-la-na", gloss: "Chop down the tree." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אִילָן", sound: "ee-lan", gloss: "a tree" },
          { form: "גֹּדּוּ", sound: "go-du", gloss: "chop down", note: "A plural command." },
          { form: "אִילָנָא", sound: "ee-la-na", gloss: "the tree", note: "Emphatic." },
          { form: "עִיר וְקַדִּישׁ", sound: "eer ve-ka-deesh", gloss: "a watcher and a holy one" },
        ],
      },
      {
        title: "Chop down",
        body: "אִילָן means a tree. אִילָנָא means the tree, emphatic. גֹּדּוּ means chop down, a command to a plural you. The reader’s English is chop down the tree and lop off its branches. A watcher, a holy one, comes down from heaven and cries it. In the dream the tree had grown until its top reached heaven. In the reader this is Daniel 4:14 for the command, and 4:10 for the tree. Say the command.",
      },
      {
        title: 'Say it again',
        body: "Say גֹּדּוּ אִילָנָא again: chop down the tree.",
        lines: [
          { form: "גֹּדּוּ אִילָנָא", sound: "go-du ee-la-na", gloss: "Chop down the tree." },
        ],
      },
    ],
    checks: [
      { prompt: "What is the difference between אִילָן and אִילָנָא?", answer: "אִילָן is a tree. אִילָנָא is the tree, emphatic." },
      { prompt: "What does גֹּדּוּ mean?", answer: "Chop down. It is a plural command." },
      { prompt: "Who gives the command?", answer: "A watcher, a holy one, from heaven." },
    ],
  },
  {
    slug: "you-are-the-tree",
    title: "It is you, O king",
    aim: "Hear אַנְתְּ הוּא as you are, the interpretation of the tree.",
    practices: ["אַנְתְּ הוּא, you are", "פְרֻק, break off"],
    passage: { reference: "Daniel 4:19–27", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is you are the king.",
        lines: [
          { form: "אַנְתְּ הוּא מַלְכָּא", sound: "ant hu mal-ka", gloss: "you are the king" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אַנְתְּ", sound: "ant", gloss: "you", note: "אַנְתְּ. Hebrew אַתָּה." },
          { form: "הוּא", sound: "hu", gloss: "are, that one" },
          { form: "פְרֻק", sound: "pe-ruk", gloss: "break off" },
          { form: "וַחֲטָאָךְ", sound: "va-kha-takh", gloss: "and your sins" },
        ],
      },
      {
        title: "You are",
        body: "אַנְתְּ הוּא מַלְכָּא means you are the king, you who have grown strong. The reader’s English is it is you, O king. The king is the tree. Daniel is dismayed, and asks that the dream be for the king’s enemies, then tells it. At the end of the paragraph he counsels פְרֻק, break off, your sins by righteousness. The reader’s English is break off your sins by practicing righteousness. In that verse הֵן means if: if there may be a lengthening of your prosperity.",
      },
      {
        title: 'Say it again',
        body: "Say אַנְתְּ הוּא מַלְכָּא again: it is you, O king.",
        lines: [
          { form: "אַנְתְּ הוּא מַלְכָּא", sound: "ant hu mal-ka", gloss: "you are the king" },
        ],
      },
    ],
    checks: [
      { prompt: "What does אַנְתְּ הוּא מַלְכָּא mean?", answer: "You are the king. The reader’s English is it is you, O king." },
      { prompt: "What does פְרֻק mean?", answer: "Break off." },
      { prompt: "What is the tree?", answer: "The king." },
    ],
  },
  {
    slug: "great-babylon",
    title: "Is not this great Babylon",
    aim: "Hear a question with הֲלָא, is not.",
    practices: ["הֲלָא, is not", "אֲנָה בֱנַיְתַהּ, which I have built"],
    passage: { reference: "Daniel 4:28–33", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is Is not this great Babylon.",
        lines: [
          { form: "הֲלָא דָא הִיא בָּבֶל רַבְּתָא", sound: "ha-la da hee ba-vel rav-ta", gloss: "Is not this great Babylon" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "הֲלָא", sound: "ha-la", gloss: "is not", note: "הֲ is the question. לָא is not." },
          { form: "בָּבֶל רַבְּתָא", sound: "ba-vel rav-ta", gloss: "great Babylon" },
          { form: "אֲנָה בֱנַיְתַהּ", sound: "a-nah be-nay-tah", gloss: "I have built it" },
          { form: "טְרִיד", sound: "te-reed", gloss: "was driven" },
        ],
      },
      {
        title: "Is not",
        body: "הֲלָא is not a negative. It is a question. As in Hebrew, הֲ marks the question, and לָא means not. The reader’s English for הֲלָא דָא הִיא בָּבֶל רַבְּתָא is Is not this great Babylon, which I have built. The word is in the king’s mouth. Then a voice from heaven says the kingdom has departed. He is driven from among men. The line to say is the question on the roof.",
      },
      {
        title: 'Say it again',
        body: "Say הֲלָא דָא הִיא בָּבֶל רַבְּתָא again.",
        lines: [
          { form: "הֲלָא דָא הִיא בָּבֶל רַבְּתָא", sound: "ha-la da hee ba-vel rav-ta", gloss: "Is not this great Babylon" },
        ],
      },
    ],
    checks: [
      { prompt: "What does הֲלָא do?", answer: "It asks is not. הֲ is the question, לָא is not." },
      { prompt: "What is the reader’s English?", answer: "Is not this great Babylon." },
      { prompt: "What happens while the words are in his mouth?", answer: "A voice from heaven says the kingdom has departed, and he is driven out." },
    ],
  },
  {
    slug: "my-reason-returned",
    title: "My reason returned",
    aim: "Hear the king praise the Most High when his reason returns.",
    practices: ["מַנְדְּעִי, my reason", "יְתוּב, returned"],
    passage: { reference: "Daniel 4:34–37", href: "/word/read?book=Daniel&chapter=4&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is and my reason returned to me.",
        lines: [
          { form: "וּמַנְדְּעִי עֲלַי יְתוּב", sound: "u-man-de-ee a-lai ye-tuv", gloss: "and my reason returned to me" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וּמַנְדְּעִי", sound: "u-man-de-ee", gloss: "and my reason" },
          { form: "יְתוּב", sound: "ye-tuv", gloss: "returned" },
          { form: "וּלְעִלָּאָה", sound: "u-le-il-la-a", gloss: "and the Most High" },
          { form: "בָּרְכֵת", sound: "ba-re-khet", gloss: "I blessed" },
        ],
      },
      {
        title: "Returned to me",
        body: "יְתוּב means returned, and מַנְדְּעִי means my reason. The reader’s English is my reason returned to me. He lifts his eyes to heaven. He blesses the Most High, whose dominion is an everlasting dominion. עִלָּאָה is the Most High, the word from the furnace. The last verses of the chapter say he praises and honors the King of heaven. Say the reason returned. Let the praise sit on that line.",
      },
      {
        title: 'Say it again',
        body: "Say וּמַנְדְּעִי עֲלַי יְתוּב again: my reason returned to me.",
        lines: [
          { form: "וּמַנְדְּעִי עֲלַי יְתוּב", sound: "u-man-de-ee a-lai ye-tuv", gloss: "and my reason returned to me" },
        ],
      },
    ],
    checks: [
      { prompt: "What does מַנְדְּעִי יְתוּב mean?", answer: "My reason returned." },
      { prompt: "Whom does he bless?", answer: "The Most High, the King of heaven." },
      { prompt: "What English verses are these?", answer: "Daniel 4:34–37." },
    ],
  },
  {
    slug: "a-great-feast",
    title: "A great feast",
    aim: "Hear the king make a feast, and the vessels of the temple.",
    practices: ["עֲבַד לְחֶם, made a feast", "מָאנֵי דַּהֲבָא, vessels of gold"],
    passage: { reference: "Daniel 5:1–4", href: "/word/read?book=Daniel&chapter=5&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is made a great feast.",
        lines: [
          { form: "עֲבַד לְחֶם רַב", sound: "a-vad le-khem rav", gloss: "made a great feast" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "לְחֶם", sound: "le-khem", gloss: "a feast", note: "The Hebrew look-alike לֶחֶם is bread." },
          { form: "לְמָאנֵי דַּהֲבָא", sound: "le-ma-nei da-ha-va", gloss: "the vessels of gold" },
          { form: "בִירוּשְׁלֶם", sound: "vee-ru-sha-lem", gloss: "Jerusalem" },
          { form: "חַמְרָא", sound: "kham-ra", gloss: "wine" },
        ],
      },
      {
        title: "Feast, from the word bread",
        body: "Here לְחֶם is a feast. The Hebrew look-alike לֶחֶם is bread, and the Aramaic word has widened to the banquet. Belshazzar made a great feast for a thousand. In his taste of the wine he commanded the vessels of gold and silver from the temple in Jerusalem to be brought. They drank from them and praised the gods of gold and silver. מָאנֵי is vessels. The line to say is made a great feast.",
      },
      {
        title: 'Say it again',
        body: "Say עֲבַד לְחֶם רַב again: made a great feast.",
        lines: [
          { form: "עֲבַד לְחֶם רַב", sound: "a-vad le-khem rav", gloss: "made a great feast" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לְחֶם mean in this verse?", answer: "A feast. Hebrew לֶחֶם is bread." },
      { prompt: "What were brought in?", answer: "The vessels of gold and silver from the temple in Jerusalem." },
      { prompt: "What did they do with them?", answer: "They drank from them and praised gods of gold and silver." },
    ],
  },
  {
    slug: "a-hand-writing",
    title: "A hand writing",
    aim: "Hear the hand, and the king’s color changed.",
    practices: ["אֶצְבְּעָן, fingers", "כָתְבָה, writing"],
    passage: { reference: "Daniel 5:5–12", href: "/word/read?book=Daniel&chapter=5&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is fingers of a human hand.",
        lines: [
          { form: "אֶצְבְּעָן דִּי יַד", sound: "ets-be-an dee yad e-nash", gloss: "fingers of a human hand" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֶצְבְּעָן", sound: "ets-be-an", gloss: "fingers" },
          { form: "יַד", sound: "yad", gloss: "hand" },
          { form: "כָתְבָה", sound: "ka-te-va", gloss: "writing", note: "The form in the verse is כָתְבָה." },
          { form: "הֵיכְלָא", sound: "hay-khe-la", gloss: "the palace", note: "The Hebrew look-alike is הֵיכָל." },
        ],
      },
      {
        title: "Fingers of a hand",
        body: "אֶצְבְּעָן דִּי יַד אֱנָשׁ means fingers of a human hand. דִּי means of. On the plaster of the king’s palace wall they write. כָתְבָה is the writing. The reader’s English is the fingers of a human hand appeared and wrote. The king’s color changes. The wise men cannot read the writing. The queen will say a man is in the kingdom in whom is the spirit of the holy gods. That introduction can wait one lesson. Say the fingers.",
      },
      {
        title: 'Say it again',
        body: "Say אֶצְבְּעָן דִּי יַד אֱנָשׁ again.",
        lines: [
          { form: "אֶצְבְּעָן דִּי יַד", sound: "ets-be-an dee yad e-nash", gloss: "fingers of a human hand" },
        ],
      },
    ],
    checks: [
      { prompt: "What does דִּי mean in fingers of a hand?", answer: "Of." },
      { prompt: "What did the hand do?", answer: "It wrote on the plaster of the wall." },
      { prompt: "What could the wise men not do?", answer: "Read the writing, or make known its interpretation." },
    ],
  },
  {
    slug: "you-have-not-humbled",
    title: "You have not humbled your heart",
    aim: "Hear לָא on the past: you have not humbled.",
    practices: ["לָא הַשְׁפֵּלְתְּ, you have not humbled", "בְּרֵהּ, his son"],
    passage: { reference: "Daniel 5:13–24", href: "/word/read?book=Daniel&chapter=5&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is And you his son, Belshazzar, have not humbled.",
        lines: [
          { form: "וְאַנְתְּ בְּרֵהּ בֵּלְשַׁאצַּר לָא הַשְׁפֵּלְתְּ", sound: "ve-ant be-reh bel-sha-tsar la hash-pelt", gloss: "And you his son, Belshazzar, have not humbled" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וְאַנְתְּ", sound: "ve-ant", gloss: "and you" },
          { form: "בְּרֵהּ", sound: "be-reh", gloss: "his son", note: "בַּר with a suffix. Hebrew בֵּן." },
          { form: "הַשְׁפֵּלְתְּ", sound: "hash-pelt", gloss: "you have humbled" },
          { form: "מָרֵא שְׁמַיָּא", sound: "ma-re she-ma-ya", gloss: "the Lord of heaven" },
        ],
      },
      {
        title: "You have not",
        body: "לָא הַשְׁפֵּלְתְּ means you have not humbled. לָא before a past verb denies the fact. בְּרֵהּ means his son, from בַּר, son. The reader’s English is you his son, Belshazzar, have not humbled your heart, though you knew all this. Daniel has refused the gifts. He has told Nebuchadnezzar’s story. Then he says Belshazzar lifted himself against the Lord of heaven. מָרֵא שְׁמַיָּא is the Lord of heaven.",
      },
      {
        title: 'Say it again',
        body: "Say לָא הַשְׁפֵּלְתְּ again: you have not humbled.",
        lines: [
          { form: "וְאַנְתְּ בְּרֵהּ בֵּלְשַׁאצַּר לָא הַשְׁפֵּלְתְּ", sound: "ve-ant be-reh bel-sha-tsar la hash-pelt", gloss: "And you his son, Belshazzar, have not humbled" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא הַשְׁפֵּלְתְּ mean?", answer: "You have not humbled." },
      { prompt: "What is בְּרֵהּ?", answer: "His son. בַּר is son." },
      { prompt: "Against whom did he lift himself up?", answer: "The Lord of heaven." },
    ],
  },
  {
    slug: "mene-tekel",
    title: "Mene, mene, tekel",
    aim: "Read the writing, then the three interpretations.",
    practices: ["מְנֵא, numbered", "תְּקֵל, weighed", "פְּרֵס, divided"],
    passage: { reference: "Daniel 5:25–28", href: "/word/read?book=Daniel&chapter=5&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is MENE, MENE, TEKEL, and PARSIN.",
        lines: [
          { form: "מְנֵא מְנֵא תְּקֵל וּפַרְסִין", sound: "me-ne me-ne te-kel u-far-seen", gloss: "MENE, MENE, TEKEL, and PARSIN" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "מְנָה", sound: "me-na", gloss: "has numbered", note: "God has numbered your kingdom." },
          { form: "תְּקִילְתָּה", sound: "te-keel-ta", gloss: "you have been weighed" },
          { form: "פְּרֵס", sound: "pe-res", gloss: "divided", note: "PERES." },
          { form: "פְּרִיסַת", sound: "pe-ree-sat", gloss: "is divided" },
        ],
      },
      {
        title: "The writing and the interpretation",
        body: "The writing is מְנֵא מְנֵא תְּקֵל וּפַרְסִין. The reader’s English is MENE, MENE, TEKEL, and PARSIN. The interpretation takes the words one by one. מְנָה: God has numbered your kingdom and brought it to an end. תְּקִילְתָּה: you have been weighed and found wanting. פְּרֵס, and פְּרִיסַת: your kingdom is divided and given to Media and Persia. The writing has וּפַרְסִין, a plural. The interpretation says פְּרֵס. Say the four words of the wall. Then say the three senses.",
      },
      {
        title: 'Say it again',
        body: "Say מְנֵא מְנֵא תְּקֵל וּפַרְסִין again, then numbered, weighed, divided.",
        lines: [
          { form: "מְנֵא מְנֵא תְּקֵל וּפַרְסִין", sound: "me-ne me-ne te-kel u-far-seen", gloss: "MENE, MENE, TEKEL, and PARSIN" },
        ],
      },
    ],
    checks: [
      { prompt: "What are the four words on the wall?", answer: "מְנֵא מְנֵא תְּקֵל וּפַרְסִין." },
      { prompt: "What is the sense of מְנֵא?", answer: "God has numbered the kingdom." },
      { prompt: "What is the sense of פְּרֵס?", answer: "Your kingdom is divided and given to the Medes and Persians." },
    ],
  },
  {
    slug: "that-very-night",
    title: "That very night",
    aim: "Hear the night Belshazzar was killed, and Darius received the kingdom.",
    practices: ["בֵּהּ בְּלֵילְיָא, that very night", "קְטִיל, was killed"],
    passage: { reference: "Daniel 5:29–31", href: "/word/read?book=Daniel&chapter=5&translation=ESV" },
    status: 'ready',
    notes: [{ title: "One verse shifts", body: "English Daniel 5:31 is Hebrew Daniel 6:1. English Daniel 6 then runs one verse behind the Hebrew numbers." }],
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is That very night he was killed.",
        lines: [
          { form: "בֵּהּ בְּלֵילְיָא קְטִיל", sound: "beh be-lel-ya ke-teel", gloss: "That very night he was killed" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "בֵּהּ בְּלֵילְיָא", sound: "beh be-lel-ya", gloss: "in that night" },
          { form: "קְטִיל", sound: "ke-teel", gloss: "was killed", note: "Passive." },
          { form: "וְדָרְיָוֶשׁ", sound: "ve-dar-ya-vesh", gloss: "and Darius" },
          { form: "שְׁנִין שִׁתִּין", sound: "shit-teen ve-tar-tayn", gloss: "sixty-two" },
        ],
      },
      {
        title: "Was killed",
        body: "קְטִיל is a passive form meaning was killed. בֵּהּ בְּלֵילְיָא means in that night. The English reader has that very night Belshazzar the Chaldean king was killed. Daniel 5:31 in English is the first verse of Hebrew chapter 6: Darius the Mede received the kingdom at about sixty-two years old. שִׁתִּין וְתַרְתֵּין means sixty-two. וְתַרְתֵּין means and two. The Hebrew look-alike for two is שְׁנַיִם. First say the night, then the sixty-two.",
      },
      {
        title: 'Say it again',
        body: "Say בֵּהּ בְּלֵילְיָא קְטִיל again: that very night he was killed.",
        lines: [
          { form: "בֵּהּ בְּלֵילְיָא קְטִיל", sound: "beh be-lel-ya ke-teel", gloss: "That very night he was killed" },
        ],
      },
    ],
    checks: [
      { prompt: "What does קְטִיל mean?", answer: "Was killed. It is passive." },
      { prompt: "What is the reader’s English of the night?", answer: "That very night Belshazzar was killed." },
      { prompt: "Where is Darius receiving the kingdom in the reader?", answer: "Daniel 5:31. The Hebrew text numbers it as the first verse of chapter 6." },
    ],
  },
  {
    slug: "the-law-of-the-medes",
    title: "The law of the Medes and Persians",
    aim: "Hear a decree that cannot be changed.",
    practices: ["אֱסָרָא, the injunction", "לָא לְהַשְׁנָיָה, that it not be changed"],
    passage: { reference: "Daniel 6:1–9 (English; MT 6:2–10)", href: "/word/read?book=Daniel&chapter=6&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is that it not be changed.",
        lines: [
          { form: "דִּי לָא לְהַשְׁנָיָה", sound: "dee la le-hash-na-ya", gloss: "that it not be changed" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֱסָרָא", sound: "e-sa-ra", gloss: "the injunction", note: "Emphatic." },
          { form: "כְּדָת מָדַי וּפָרַס", sound: "ke-dat ma-dai u-fa-ras", gloss: "according to the law of the Medes and Persians" },
          { form: "בְּדָת", sound: "be-dat", gloss: "in the law" },
          { form: "רוּחַ", sound: "ru-akh", gloss: "a spirit", note: "The Hebrew look-alike is רוּחַ." },
        ],
      },
      {
        title: "That it not be changed",
        body: "This is English Daniel 6. The Hebrew verse numbers run one ahead. לָא לְהַשְׁנָיָה means that it not be changed. The king is asked to sign the injunction according to the law of the Medes and Persians, which does not pass away. Daniel has an excellent spirit, רוּחַ יַתִּירָא, and they find no ground against him except in the law of his God. The English reader has establish the injunction and sign the document, so that it cannot be changed. Say the not be changed.",
      },
      {
        title: 'Say it again',
        body: "Say דִּי לָא לְהַשְׁנָיָה again: that it not be changed.",
        lines: [
          { form: "דִּי לָא לְהַשְׁנָיָה", sound: "dee la le-hash-na-ya", gloss: "that it not be changed" },
        ],
      },
    ],
    checks: [
      { prompt: "What does לָא לְהַשְׁנָיָה mean?", answer: "That it not be changed." },
      { prompt: "According to what law?", answer: "The law of the Medes and Persians." },
      { prompt: "Why do the verse numbers differ from the Hebrew?", answer: "English 5:31 is Hebrew 6:1, so English chapter 6 is one verse later in the Hebrew text." },
    ],
  },
  {
    slug: "he-prayed",
    title: "He got down and prayed",
    aim: "Hear Daniel pray, as he had done before.",
    practices: ["בָּרֵךְ, blessing", "מְצַלֵּא, praying"],
    passage: { reference: "Daniel 6:10–15", href: "/word/read?book=Daniel&chapter=6&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is blessing on his knees and praying.",
        lines: [
          { form: "בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא", sound: "ba-rekh al bir-kho-hee u-me-tsal-le", gloss: "blessing on his knees and praying" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "בָּרֵךְ", sound: "ba-rekh", gloss: "blessing", note: "A participle." },
          { form: "וּמְצַלֵּא", sound: "u-me-tsal-le", gloss: "and praying" },
          { form: "תְּלָתָה", sound: "te-la-ta", gloss: "three" },
          { form: "יְרוּשְׁלֶם", sound: "ye-ru-sha-lem", gloss: "Jerusalem" },
        ],
      },
      {
        title: "Participles again",
        body: "בָּרֵךְ and מְצַלֵּא are participles: blessing and praying. The English reader has he got down on his knees three times a day and prayed and gave thanks. The windows are open toward Jerusalem. כָּל קֳבֵל דִּי הֲוָא עָבֵד מִן קַדְמַת דְּנָה means because he had done so previously. They find him, and the king is distressed. The line to say is the two participles. Three times a day is תְּלָתָה בְיוֹמָא.",
      },
      {
        title: 'Say it again',
        body: "Say בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא again: on his knees, praying.",
        lines: [
          { form: "בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא", sound: "ba-rekh al bir-kho-hee u-me-tsal-le", gloss: "blessing on his knees and praying" },
        ],
      },
    ],
    checks: [
      { prompt: "What form are בָּרֵךְ and מְצַלֵּא?", answer: "Participles." },
      { prompt: "How often did he pray?", answer: "Three times a day." },
      { prompt: "Toward what were the windows open?", answer: "Jerusalem." },
    ],
  },
  {
    slug: "the-lions-den",
    title: "The den of lions",
    aim: "Hear the den, and your God will deliver you.",
    practices: ["גֻּבָּא, the den", "אַרְיָוָתָא, the lions"],
    passage: { reference: "Daniel 6:16–18", href: "/word/read?book=Daniel&chapter=6&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is your God, whom you.",
        lines: [
          { form: "אֱלָהָךְ דִּי אַנְתְּ", sound: "e-la-hakh dee ant", gloss: "your God, whom you" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "לְגֻבָּא", sound: "le-gub-ba", gloss: "into the den" },
          { form: "אַרְיָוָתָא", sound: "ar-ya-va-ta", gloss: "the lions", note: "Emphatic plural." },
          { form: "יְשֵׁיזְבִנָּךְ", sound: "ye-she-ze-vin-nakh", gloss: "he will deliver you" },
          { form: "אֶבֶן", sound: "e-ven", gloss: "a stone" },
        ],
      },
      {
        title: "Your God will deliver you",
        body: "גֻּבָּא means the den. אַרְיָוָתָא means the lions. They throw Daniel into the lions' den. The king speaks: אֱלָהָךְ דִּי אַנְתְּ פָּלַח לֵהּ, your God whom you serve—he will rescue you. In the reader's English: may your God, whom you serve continually, deliver you. They place a stone over the den's mouth and seal it. אֶבֶן is a stone, the same word from the dream. Say your God whom you serve, and name the den.",
      },
      {
        title: 'Say it again',
        body: "Say אֱלָהָךְ דִּי אַנְתְּ, your God whom you, then גֻּבָּא, the den.",
        lines: [
          { form: "אֱלָהָךְ דִּי אַנְתְּ", sound: "e-la-hakh dee ant", gloss: "your God, whom you" },
        ],
      },
    ],
    checks: [
      { prompt: "What is לְגֻבָּא דִּי אַרְיָוָתָא?", answer: "Into the den of lions." },
      { prompt: "What does the king say God will do?", answer: "Deliver Daniel." },
      { prompt: "What was laid on the mouth of the den?", answer: "A stone, and it was sealed." },
    ],
  },
  {
    slug: "live-forever-again",
    title: "O king, live forever",
    aim: "Hear the greeting again, from the lions’ den.",
    practices: ["מַלְכָּא לְעָלְמִין חֱיִי, O king, live forever", "מַלְאֲכֵהּ, his angel"],
    passage: { reference: "Daniel 6:19–23", href: "/word/read?book=Daniel&chapter=6&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is O king, live forever.",
        lines: [
          { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever", note: "The greeting of Daniel 2:4." },
          { form: "מַלְאֲכֵהּ", sound: "mal-a-kheh", gloss: "his angel", note: "The Hebrew look-alike is מַלְאָךְ." },
          { form: "פֻּם אַרְיָוָתָא", sound: "pum ar-ya-va-ta", gloss: "the mouth of the lions" },
          { form: "חַבְּלוּנִי", sound: "khab-be-lu-nee", gloss: "they have harmed me" },
        ],
      },
      {
        title: "The same greeting",
        body: "At Daniel 2:4 you learned the greeting מַלְכָּא לְעָלְמִין חֱיִי. Daniel speaks it from the den. The reader's English: O king, live forever. Next: my God sent his angel and shut the lions' mouths, and they have not hurt me. וְלָא חַבְּלוּנִי means and they have not harmed me. לָא is the not you know, used of a past fact. The king rejoices, and they bring Daniel up from the den, and no harm is found on him.",
      },
      {
        title: 'Say it again',
        body: "Say מַלְכָּא לְעָלְמִין חֱיִי again, the same three words as the first lesson.",
        lines: [
          { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
        ],
      },
    ],
    checks: [
      { prompt: "Where did you first meet this greeting?", answer: "Daniel 2:4." },
      { prompt: "What did God send?", answer: "His angel, who shut the lions’ mouths." },
      { prompt: "What does וְלָא חַבְּלוּנִי mean?", answer: "And they have not harmed me." },
    ],
  },
  {
    slug: "he-delivers",
    title: "He delivers and rescues",
    aim: "Hear the king’s decree: the living God.",
    practices: ["אֱלָהָא חַיָּא, the living God", "מְשֵׁיזִב, he delivers"],
    passage: { reference: "Daniel 6:24–28", href: "/word/read?book=Daniel&chapter=6&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is the living God.",
        lines: [
          { form: "אֱלָהָא חַיָּא", sound: "e-la-ha kha-ya", gloss: "the living God" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "אֱלָהָא חַיָּא", sound: "e-la-ha kha-ya", gloss: "the living God", note: "Emphatic God, and living." },
          { form: "מְשֵׁיזִב", sound: "me-she-ziv", gloss: "he delivers" },
          { form: "תִתְחַבַּל", sound: "tit-khab-bal", gloss: "it shall be destroyed" },
          { form: "לְדָנִיֵּאל", sound: "le-da-ni-yel", gloss: "Daniel" },
        ],
      },
      {
        title: "The living God",
        body: "אֱלָהָא חַיָּא means the living God. אֱלָהָא is emphatic, the God, and חַיָּא is living, also emphatic. The reader's English: he is the living God, enduring forever. His kingdom shall not be destroyed—the לָא תִתְחַבַּל you met at Daniel 2. מְשֵׁיזִב וּמַצִּל means he delivers and rescues. He rescued Daniel from the lions' power. The chapter closes with Daniel prospering under Darius and Cyrus.",
      },
      {
        title: 'Say it again',
        body: "Say אֱלָהָא חַיָּא again: the living God.",
        lines: [
          { form: "אֱלָהָא חַיָּא", sound: "e-la-ha kha-ya", gloss: "the living God" },
        ],
      },
    ],
    checks: [
      { prompt: "What does אֱלָהָא חַיָּא mean?", answer: "The living God." },
      { prompt: "What shall not be destroyed?", answer: "His kingdom." },
      { prompt: "From what was Daniel delivered?", answer: "The power of the lions." },
    ],
  },
  {
    slug: "four-beasts",
    title: "Four great beasts",
    aim: "Hear the beasts come up from the sea.",
    practices: ["חֵיוָן, beasts", "מִן יַמָּא, from the sea"],
    passage: { reference: "Daniel 7:1–6", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is and four great beasts.",
        lines: [
          { form: "וְאַרְבַּע חֵיוָן רַבְרְבָן", sound: "ve-ar-ba khe-van rav-re-van", gloss: "and four great beasts" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "חֵיוָן", sound: "khe-van", gloss: "beasts", note: "Feminine plural." },
          { form: "יַמָּא", sound: "yam-ma", gloss: "the sea" },
          { form: "כְאַרְיֵה", sound: "ke-ar-yeh", gloss: "like a lion" },
          { form: "לְדֹב", sound: "le-dov", gloss: "like a bear" },
        ],
      },
      {
        title: "Beasts, a feminine plural",
        body: "חֵיוָן means beasts. The suffix ־ָן marks a feminine plural; a masculine plural would take ־ין. From the sea four great beasts emerge, each different from the others. The first resembles a lion, the second a bear, the third a leopard with four wings and four heads. The English reader encounters them in that sequence. וַאֲרוּ, and behold, brings them into view. Hebrew הִנֵּה performs the same function. Utter four great beasts.",
      },
      {
        title: 'Say it again',
        body: "Say וְאַרְבַּע חֵיוָן רַבְרְבָן again.",
        lines: [
          { form: "וְאַרְבַּע חֵיוָן רַבְרְבָן", sound: "ve-ar-ba khe-van rav-re-van", gloss: "and four great beasts" },
        ],
      },
    ],
    checks: [
      { prompt: "What does חֵיוָן mean?", answer: "Beasts." },
      { prompt: "What kind of plural ending is ־ָן here?", answer: "Feminine plural. Masculine plurals you have met end in ־ין." },
      { prompt: "From where do they come?", answer: "From the sea." },
    ],
  },
  {
    slug: "a-little-horn",
    title: "Another horn, a little one",
    aim: "Hear קֶרֶן as horn, and the mouth speaking great things.",
    practices: ["קֶרֶן, a horn", "פֻּם, a mouth"],
    passage: { reference: "Daniel 7:7–8", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is another horn, a little one.",
        lines: [
          { form: "קֶרֶן אָחֳרִי זְעֵירָה", sound: "ke-ren a-kho-ree ze-e-ra", gloss: "another horn, a little one" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "קֶרֶן", sound: "ke-ren", gloss: "a horn", note: "The Hebrew look-alike is קֶרֶן." },
          { form: "זְעֵירָה", sound: "ze-e-ra", gloss: "little" },
          { form: "וּפֻם מְמַלִּל רַבְרְבָן", sound: "u-pum me-mal-lil rav-re-van", gloss: "and a mouth speaking great things" },
          { form: "עֲשַׂר", sound: "a-sar", gloss: "ten" },
        ],
      },
      {
        title: "A horn",
        body: "קֶרֶן denotes a horn. The Hebrew counterpart is the identical word, קֶרֶן. A little horn rises among the ten horns. It possesses eyes like a man’s eyes and a mouth speaking great things. וּפֻם מְמַלִּל רַבְרְבָן means a mouth speaking great things. The fourth beast is dreadful, with teeth of iron. The English reader has there came up among them another horn, a little one. Say the little horn.",
      },
      {
        title: 'Say it again',
        body: "Say קֶרֶן אָחֳרִי זְעֵירָה again: another horn, a little one.",
        lines: [
          { form: "קֶרֶן אָחֳרִי זְעֵירָה", sound: "ke-ren a-kho-ree ze-e-ra", gloss: "another horn, a little one" },
        ],
      },
    ],
    checks: [
      { prompt: "What is the Hebrew look-alike of קֶרֶן?", answer: "קֶרֶן, a horn." },
      { prompt: "What does the little horn have?", answer: "Eyes like a man’s, and a mouth speaking great things." },
      { prompt: "How many horns were there before it?", answer: "Ten." },
    ],
  },
  {
    slug: "ancient-of-days",
    title: "The Ancient of Days",
    aim: "Hear עַתִּיק יוֹמִין, and the plural days in nun.",
    practices: ["עַתִּיק, ancient", "יוֹמִין, days"],
    passage: { reference: "Daniel 7:9–12", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is and the Ancient of Days sat.",
        lines: [
          { form: "וְעַתִּיק יוֹמִין יְתִב", sound: "ve-a-teek yo-meen ye-tiv", gloss: "and the Ancient of Days sat" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "וְעַתִּיק", sound: "ve-a-teek", gloss: "and ancient" },
          { form: "יוֹמִין", sound: "yo-meen", gloss: "days", note: "Plural in nun. Hebrew יָמִים ends in mem." },
          { form: "יְתִב", sound: "ye-tiv", gloss: "sat" },
          { form: "כָרְסָוָן", sound: "kor-se-van", gloss: "thrones" },
        ],
      },
      {
        title: "Days ends in nun",
        body: "יוֹמִין means days. Its plural ends with nun. Hebrew יָמִים ends with mem. עַתִּיק יוֹמִין is ancient of days. The English reader has the Ancient of Days. He took his seat; his clothing was white as snow, and the hair of his head like pure wool. Thrones were set in place. The court convenes in the following verses, and the beast is slain. The line to utter is the Ancient of Days sat.",
      },
      {
        title: 'Say it again',
        body: "Say וְעַתִּיק יוֹמִין יְתִב again.",
        lines: [
          { form: "וְעַתִּיק יוֹמִין יְתִב", sound: "ve-a-teek yo-meen ye-tiv", gloss: "and the Ancient of Days sat" },
        ],
      },
    ],
    checks: [
      { prompt: "What does יוֹמִין mean, and how does the ending differ from Hebrew?", answer: "Days. Hebrew יָמִים ends in mem. This ends in nun." },
      { prompt: "What is עַתִּיק יוֹמִין?", answer: "The Ancient of Days." },
      { prompt: "What did he do?", answer: "He sat. Thrones were placed." },
    ],
  },
  {
    slug: "a-son-of-man",
    title: "One like a son of man",
    aim: "Hear כְּבַר אֱנָשׁ, like a son of man.",
    practices: ["בַּר, son", "אֱנָשׁ, man"],
    passage: { reference: "Daniel 7:13–14", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is like a son of man.",
        lines: [
          { form: "כְּבַר אֱנָשׁ", sound: "ke-var e-nash", gloss: "like a son of man" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "כְּבַר", sound: "ke-var", gloss: "like a son", note: "כְּ is like. בַּר is son. Hebrew בֵּן." },
          { form: "אֱנָשׁ", sound: "e-nash", gloss: "man", note: "Hebrew אֱנוֹשׁ." },
          { form: "עַתִּיק יוֹמַיָּא", sound: "a-teek yo-ma-ya", gloss: "the Ancient of Days", note: "Days here is emphatic." },
          { form: "שָׁלְטָן", sound: "shal-tan", gloss: "dominion" },
        ],
      },
      {
        title: "Son of man",
        body: "בַּר means son. It appears in the furnace, where one was like a son of the gods. כְּבַר אֱנָשׁ means like a son of man. כְּ means like, matching Hebrew כְּ. אֱנָשׁ means man, a look-alike of אֱנוֹשׁ. Hebrew בֶּן־אָדָם matches the phrase’s role. He comes with the clouds of heaven to the Ancient of Days. Here the days are יוֹמַיָּא, the emphatic the days. In verse 9 they were יוֹמִין. Both refer to the reader’s Ancient of Days. Dominion is given to him, a dominion that shall not pass away.",
      },
      {
        title: 'Say it again',
        body: "Say כְּבַר אֱנָשׁ again: like a son of man.",
        lines: [
          { form: "כְּבַר אֱנָשׁ", sound: "ke-var e-nash", gloss: "like a son of man" },
        ],
      },
    ],
    checks: [
      { prompt: "What does כְּבַר אֱנָשׁ mean?", answer: "Like a son of man." },
      { prompt: "What is the Hebrew look-alike of בַּר?", answer: "בֵּן, son." },
      { prompt: "What is given to him?", answer: "Dominion, and glory, and a kingdom." },
    ],
  },
  {
    slug: "the-saints",
    title: "The saints of the Most High",
    aim: "Hear the saints receive the kingdom.",
    practices: ["קַדִּישֵׁי עֶלְיוֹנִין, the saints of the Most High", "מַלְכוּתָא, the kingdom"],
    passage: { reference: "Daniel 7:15–22", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is the saints of the Most High.",
        lines: [
          { form: "קַדִּישֵׁי עֶלְיוֹנִין", sound: "ka-dee-shei el-yo-neen", gloss: "the saints of the Most High" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "קַדִּישֵׁי", sound: "ka-dee-shei", gloss: "saints of", note: "Construct plural." },
          { form: "עֶלְיוֹנִין", sound: "el-yo-neen", gloss: "the Most High", note: "Plural in form. The reader’s English is the Most High." },
          { form: "מַלְכִין", sound: "mal-kheen", gloss: "kings" },
          { form: "מַלְכוּתָא", sound: "mal-khu-ta", gloss: "the kingdom" },
        ],
      },
      {
        title: "Saints of the Most High",
        body: "קַדִּישֵׁי is construct plural, saints of. עֶלְיוֹנִין is a plural form, and the reader’s English is the Most High. The four beasts are four kings. The saints of the Most High receive the kingdom and possess it forever. The reader’s English is shall receive the kingdom and possess the kingdom forever, forever and ever. עַד עָלְמָא וְעַד עָלַם עָלְמַיָּא is until the age, and until the age of ages. The horn makes war with the saints until the Ancient of Days comes. Say the saints.",
      },
      {
        title: 'Say it again',
        body: "Say קַדִּישֵׁי עֶלְיוֹנִין again.",
        lines: [
          { form: "קַדִּישֵׁי עֶלְיוֹנִין", sound: "ka-dee-shei el-yo-neen", gloss: "the saints of the Most High" },
        ],
      },
    ],
    checks: [
      { prompt: "What does קַדִּישֵׁי עֶלְיוֹנִין mean?", answer: "The saints of the Most High." },
      { prompt: "What are the four beasts?", answer: "Four kings who shall arise." },
      { prompt: "What do the saints receive?", answer: "The kingdom, forever." },
    ],
  },
  {
    slug: "the-end-of-the-matter",
    title: "The end of the matter",
    aim: "Hear the end of the Aramaic of Daniel.",
    practices: ["סוֹפָא, the end", "אֲנָה דָנִיֵּאל, I, Daniel"],
    passage: { reference: "Daniel 7:23–28", href: "/word/read?book=Daniel&chapter=7&translation=ESV" },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: "Say the line aloud. The reader’s English is until here is the end.",
        lines: [
          { form: "עַד כָּה סוֹפָא", sound: "ad ka so-fa", gloss: "until here is the end" },
        ],
      },
      {
        title: 'The words',
        body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
        lines: [
          { form: "סוֹפָא", sound: "so-fa", gloss: "the end", note: "Emphatic." },
          { form: "אֲנָה דָנִיֵּאל", sound: "a-nah da-ni-yel", gloss: "I, Daniel" },
          { form: "וּמִלִּין לְצַד עִלָּאָה יְמַלִּל", sound: "u-mil-leen le-tsad il-la-a ye-mal-lil", gloss: "and he shall speak words against the Most High" },
          { form: "מַלְכוּת עָלַם", sound: "mal-khut a-lam", gloss: "an everlasting kingdom" },
        ],
      },
      {
        title: "The end",
        body: "סוֹפָא is the end, emphatic. עַד כָּה סוֹפָא דִי מִלְּתָא is up to here is the end of the matter. The reader’s English is here is the end of the matter. The horn speaks words against the Most High and wears out the saints. Then the court sits, and the kingdom is given to the saints of the Most High. Daniel says his thoughts alarmed him, and he kept the matter in his heart. This is the end of the Aramaic of Daniel. Ezra’s Aramaic is the other long stretch, and it waits.",
      },
      {
        title: 'Say it again',
        body: "Say עַד כָּה סוֹפָא again: here is the end of the matter.",
        lines: [
          { form: "עַד כָּה סוֹפָא", sound: "ad ka so-fa", gloss: "until here is the end" },
        ],
      },
    ],
    checks: [
      { prompt: "What does סוֹפָא mean?", answer: "The end." },
      { prompt: "What is the reader’s English of the line?", answer: "Here is the end of the matter." },
      { prompt: "What remains of Biblical Aramaic after Daniel?", answer: "Ezra 4:8–6:18 and 7:12–26, and Jeremiah 10:11. Deeper Aramaic continues inside Hebrew." },
    ],
  },
]
