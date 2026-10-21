import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function tellTheDream(): CourseLesson {
  return {
    slug: 'syn-tell-the-dream',
    title: 'Tell the dream',
    aim: 'See a determined object with no object marker in front of it.',
    practices: ['חֶלְמָא is the object of אֱמַר', 'No יָת stands before it'],
    passage: { reference: 'Daniel 2:4', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The dream is the object',
        body: 'אֱמַר is the command, tell. חֶלְמָא is what is to be told. The aleph ending makes the dream determined, the dream. Nothing is inserted between the verb and that object. The object marker יָת is not in this line.',
      },
    ],
    steps: [
      {
        title: 'The command and its object',
        body: 'Read the verb, then the thing commanded. The determined ending does not by itself call for יָת.',
        lines: [
          { form: 'אֱמַר חֶלְמָא', sound: 'e-mar khel-ma', gloss: 'Tell the dream', note: 'חֶלְמָא is the object. No יָת.' },
        ],
      },
      {
        title: 'Determined, and still unmarked',
        body: 'The reader’s English is tell your servants the dream. The stored object in this clause is חֶלְמָא. A later line, Daniel 3:12, does mark an object with יָת. This one does not.',
        lines: [
          { form: 'חֶלְמָא', sound: 'khel-ma', gloss: 'the dream', note: 'Emphatic. The object, unmarked.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of אֱמַר?', answer: 'חֶלְמָא, the dream.' },
      { prompt: 'Does יָת mark that object?', answer: 'No. The determined noun stands as the object by itself.' },
    ],
  }
}

function theKingAnswered(): CourseLesson {
  return {
    slug: 'syn-the-king-answered',
    title: 'The king answered',
    aim: 'Hear the participle first, and the subject after it.',
    practices: ['עָנֵה is a participle', 'מַלְכָּא is the subject, not a second verb'],
    passage: { reference: 'Daniel 2:5', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Participle, then the subject',
        body: 'עָנֵה and וְאָמַר are participles, answering and saying. Neither is a finite past verb. מַלְכָּא, the king, is the subject, and it stands between them. The reader’s English is the king answered and said.',
      },
    ],
    steps: [
      {
        title: 'Answering, the king, saying',
        body: 'The first word is the participle. The determined noun that follows names who is doing it.',
        lines: [
          { form: 'עָנֵה מַלְכָּא וְאָמַר', sound: 'a-neh mal-ka ve-a-mar', gloss: 'The king answered and said', note: 'Both verbs are participles. מַלְכָּא is the subject.' },
        ],
      },
      {
        title: 'No finite verb in the frame',
        body: 'The speech that follows is a new clause. The frame itself is participle, subject, participle.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'Subject of the participles.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are עָנֵה and וְאָמַר?', answer: 'Participles: answering and saying. They are not finite verbs.' },
      { prompt: 'Where does the subject stand?', answer: 'מַלְכָּא stands after עָנֵה and before וְאָמַר.' },
    ],
  }
}

function youShallBeMade(): CourseLesson {
  return {
    slug: 'syn-you-shall-be-made',
    title: 'You shall be made into limbs',
    aim: 'Hear תִּתְעַבְדוּן as passive: you are the subject, not the doer.',
    practices: ['תִּתְעַבְדוּן, you shall be made', 'יִתְּשָׂמוּן, your houses shall be laid'],
    passage: { reference: 'Daniel 2:5', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The tav marks the passive',
        body: 'הַדָּמִין תִּתְעַבְדוּן is you shall be made into limbs. The ending וּן is you, plural, and that you is the subject. The same decree puts the houses in front of a second passive, יִתְּשָׂמוּן, they shall be laid. The reader’s English is you shall be torn limb from limb, and your houses shall be laid in ruins.',
      },
    ],
    steps: [
      {
        title: 'You shall be made',
        body: 'The verb does not mean you will make something. The people addressed are what is made.',
        lines: [
          { form: 'הַדָּמִין תִּתְעַבְדוּן', sound: 'had-da-meen tit-av-dun', gloss: 'you shall be made into limbs', note: 'Passive. The subject is the ending, you.' },
        ],
      },
      {
        title: 'Your houses shall be laid',
        body: 'וּבָתֵּיכוֹן is the subject of the second passive. נְוָלִי is the ruin they are made into.',
        lines: [
          { form: 'וּבָתֵּיכוֹן נְוָלִי יִתְּשָׂמוּן', sound: 'u-bat-tay-khon ne-va-lee yit-te-sa-mun', gloss: 'and your houses shall be laid a ruin', note: 'יִתְּשָׂמוּן is passive. The houses are the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of תִּתְעַבְדוּן?', answer: 'You, plural. The verb is passive: you shall be made into limbs.' },
      { prompt: 'What is the subject of יִתְּשָׂמוּן?', answer: 'וּבָתֵּיכוֹן, your houses. They shall be laid a ruin.' },
    ],
  }
}

function theMysteryWasRevealed(): CourseLesson {
  return {
    slug: 'syn-the-mystery-was-revealed',
    title: 'The mystery was revealed',
    aim: 'Hear גֲלִי as passive, with the mystery as its subject.',
    practices: ['רָזָה is the subject', 'גֲלִי does not mean he revealed'],
    passage: { reference: 'Daniel 2:19', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The mystery is not the object',
        body: 'רָזָה גֲלִי is the mystery was revealed. רָזָה is determined, the mystery, and it is the subject. גֲלִי is passive. Kautzsch calls this passive a peil. The reader’s English is the mystery was revealed. The line does not store a separate word for the one who revealed it.',
      },
    ],
    steps: [
      {
        title: 'Subject, then the passive',
        body: 'The noun comes first. The verb does not take that noun as an object.',
        lines: [
          { form: 'רָזָה גֲלִי', sound: 'ra-zah ga-lee', gloss: 'the mystery was revealed', note: 'גֲלִי is passive. רָזָה is the subject.' },
        ],
      },
      {
        title: 'In a vision of the night',
        body: 'בְּחֶזְוָא דִי לֵילְיָא sets the scene, a vision of the night. דִי there is of. It does not change the subject of גֲלִי.',
        lines: [
          { form: 'בְּחֶזְוָא דִי לֵילְיָא', sound: 'be-khez-va dee lay-le-ya', gloss: 'in a vision of the night', note: 'דִי is of. The passive clause is רָזָה גֲלִי.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is גֲלִי, and what is its subject?', answer: 'A passive, was revealed. The subject is רָזָה, the mystery.' },
      { prompt: 'Does the line store a word for the one who revealed it?', answer: 'No. The mystery is the subject of the passive.' },
    ],
  }
}

function wiseMen(): CourseLesson {
  return {
    slug: 'syn-wise-men',
    title: 'Wise men, and the wise men',
    aim: 'Tell the absolute plural חַכִּימִין from the emphatic plural חַכִּימַיָּא.',
    practices: ['חַכִּימִין, wise men, not determined', 'חַכִּימַיָּא, the wise men'],
    passage: { reference: 'Daniel 2:27', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The ending is the state',
        body: 'חַכִּימִין ends in nun. That plural is absolute: wise men, not a determined group. Daniel 5:15 stores חַכִּימַיָּא, the same noun with the emphatic plural ending. The reader’s English of 2:27 is no wise men can show the mystery. The English of 5:15 is the wise men were brought in.',
      },
    ],
    steps: [
      {
        title: 'Not a determined group',
        body: 'לָא stands before the absolute plural. The claim is that wise men, as a class, cannot show it.',
        lines: [
          { form: 'לָא חַכִּימִין', sound: 'la kha-kee-meen', gloss: 'not wise men', note: 'Absolute plural. יָכְלִין, are able, comes after the other classes in the verse.' },
        ],
      },
      {
        title: 'The group already in view',
        body: 'In Daniel 5:15 the ending יָּא determines them: the wise men who have been brought in before the king.',
        lines: [
          { form: 'חַכִּימַיָּא', sound: 'kha-kee-ma-ya', gloss: 'the wise men', note: 'Emphatic plural. Daniel 5:15.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is חַכִּימִין in Daniel 2:27?', answer: 'Absolute plural. Wise men, not the determined group.' },
      { prompt: 'What ending makes חַכִּימַיָּא determined?', answer: 'The emphatic plural יָּא. The wise men.' },
    ],
  }
}

function theImageKnown(): CourseLesson {
  return {
    slug: 'syn-the-image-known',
    title: 'An image, then the image',
    aim: 'See the absolute צְלֵם חַד become the determined צַלְמָא.',
    practices: ['צְלֵם חַד, one image', 'צַלְמָא דִּכֵּן, this image'],
    passage: { reference: 'Daniel 2:31', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'First mention, then determined',
        body: 'צְלֵם חַד is one image, absolute, a thing just introduced. צַלְמָא is the same noun with the emphatic aleph: the image, now known. דִּכֵּן is this, and it follows the determined noun. Marti takes that final aleph as the mark of the determined state. The reader’s English is a great image, then this image.',
      },
    ],
    steps: [
      {
        title: 'One image',
        body: 'No emphatic ending. חַד keeps it as one, not the one already on stage.',
        lines: [
          { form: 'צְלֵם חַד שַׂגִּיא', sound: 'tse-lem khad sag-gee', gloss: 'one great image', note: 'Absolute. First mention.' },
        ],
      },
      {
        title: 'This image',
        body: 'The aleph determines it. The demonstrative follows.',
        lines: [
          { form: 'צַלְמָא דִּכֵּן', sound: 'tsal-ma dik-ken', gloss: 'this image', note: 'Emphatic, then this.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is צְלֵם חַד?', answer: 'Absolute. One image, not yet the determined image.' },
      { prompt: 'What does the final aleph of צַלְמָא mark?', answer: 'The determined state: the image. דִּכֵּן, this, follows it.' },
    ],
  }
}

function youWereSeeing(): CourseLesson {
  return {
    slug: 'syn-you-were-seeing',
    title: 'You were seeing',
    aim: 'Keep חָזֵה a participle, and הֲוַיְתָ the finite verb.',
    practices: ['חָזֵה הֲוַיְתָ, you were seeing', 'The participle is not the main verb'],
    passage: { reference: 'Daniel 2:31', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Participle with the verb be',
        body: 'חָזֵה is the participle, seeing. הֲוַיְתָ is the finite verb, you were. Together they are you were seeing. The reader’s English is you saw. The participle names the act. The verb be carries the person and the time.',
      },
    ],
    steps: [
      {
        title: 'Seeing, you were',
        body: 'The participle comes first. The finite verb is the second word.',
        lines: [
          { form: 'חָזֵה הֲוַיְתָ', sound: 'kha-zeh ha-vay-ta', gloss: 'you were seeing', note: 'חָזֵה is a participle. הֲוַיְתָ is the finite verb.' },
        ],
      },
      {
        title: 'Addressed to the king',
        body: 'אַנְתְּה מַלְכָּא names who was seeing. It does not replace הֲוַיְתָ as the finite verb.',
        lines: [
          { form: 'אַנְתְּה מַלְכָּא', sound: 'an-tah mal-ka', gloss: 'you, O king', note: 'The address. הֲוַיְתָ is still the finite verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the finite verb in חָזֵה הֲוַיְתָ?', answer: 'הֲוַיְתָ, you were. חָזֵה is the participle, seeing.' },
      { prompt: 'What is the reader’s English of the pair?', answer: 'You saw.' },
    ],
  }
}

function kingOfKings(): CourseLesson {
  return {
    slug: 'syn-king-of-kings',
    title: 'King of kings',
    aim: 'Hear a construct whose genitive is the emphatic plural.',
    practices: ['מֶלֶךְ is construct', 'מַלְכַיָּא is determined, the kings'],
    passage: { reference: 'Daniel 2:37', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of the kings',
        body: 'מֶלֶךְ מַלְכַיָּא is king of kings. The first noun is construct, so it does not take the emphatic aleph. The second is the emphatic plural, the kings. There is no דִּי between them. The reader’s English is the king of kings.',
      },
    ],
    steps: [
      {
        title: 'Construct, then the determined plural',
        body: 'The relationship is of. The ending on the second noun is what determines it.',
        lines: [
          { form: 'מֶלֶךְ מַלְכַיָּא', sound: 'me-lekh mal-ka-ya', gloss: 'king of kings', note: 'Construct plus emphatic plural. No דִּי.' },
        ],
      },
      {
        title: 'The address beside it',
        body: 'אַנְתְּה מַלְכָּא is you, the king, with the emphatic on king. That aleph is not on the construct מֶלֶךְ in the next pair.',
        lines: [
          { form: 'אַנְתְּה מַלְכָּא', sound: 'an-tah mal-ka', gloss: 'you, O king', note: 'Emphatic, a different state from the construct מֶלֶךְ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What relationship is מֶלֶךְ מַלְכַיָּא?', answer: 'A construct genitive: king of kings. No דִּי.' },
      { prompt: 'What state is מַלְכַיָּא?', answer: 'Emphatic plural, the kings. The construct מֶלֶךְ is not emphatic.' },
    ],
  }
}

function lordOfKings(): CourseLesson {
  return {
    slug: 'syn-lord-of-kings',
    title: 'Lord of kings',
    aim: 'Hear a construct whose genitive stays absolute.',
    practices: ['וּמָרֵא מַלְכִין, lord of kings', 'מַלְכִין is not מַלְכַיָּא'],
    passage: { reference: 'Daniel 2:47', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Kings, not the kings',
        body: 'וּמָרֵא מַלְכִין is and lord of kings. מָרֵא is construct. מַלְכִין is the absolute plural, kings, with nun. It is not the emphatic מַלְכַיָּא of king of kings. The reader’s English is Lord of kings. The stored line does not include a separate word for God before הוּא.',
      },
    ],
    steps: [
      {
        title: 'Construct and absolute',
        body: 'Again there is no דִּי. The second noun’s ending is nun, the undetermined plural.',
        lines: [
          { form: 'וּמָרֵא מַלְכִין', sound: 'u-ma-re mal-kheen', gloss: 'and lord of kings', note: 'מַלְכִין is absolute plural.' },
        ],
      },
      {
        title: 'Beside the emphatic plural',
        body: 'Daniel 2:37 stored מַלְכַיָּא for the kings, determined. This verse stores the other ending.',
        lines: [
          { form: 'מַלְכִין', sound: 'mal-kheen', gloss: 'kings', note: 'Absolute. Not the emphatic יָּא.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is מַלְכִין in וּמָרֵא מַלְכִין?', answer: 'Absolute plural. Kings, not the determined kings.' },
      { prompt: 'Is דִּי used for this of?', answer: 'No. מָרֵא is construct before מַלְכִין.' },
    ],
  }
}

function imageOfGold(): CourseLesson {
  return {
    slug: 'syn-image-of-gold',
    title: 'An image of gold',
    aim: 'Hear דִּי as the genitive of the material.',
    practices: ['צְלֵם דִּי דְהַב, an image of gold', 'Both nouns stay absolute'],
    passage: { reference: 'Daniel 3:1', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of gold',
        body: 'צְלֵם דִּי דְהַב is an image of gold. דִּי does the work of of. The image stays absolute, and דְהַב stays absolute, gold, not the emphatic דַּהֲבָא. The reader’s English is an image of gold. שִׁת in the same verse is six, the cardinal, for the breadth.',
      },
    ],
    steps: [
      {
        title: 'דִּי between two absolutes',
        body: 'The particle, not a construct ending, joins the material to the image.',
        lines: [
          { form: 'צְלֵם דִּי דְהַב', sound: 'tse-lem dee de-hav', gloss: 'an image of gold', note: 'דִּי is of. דְהַב is absolute.' },
        ],
      },
      {
        title: 'The king made it',
        body: 'מַלְכָּא עֲבַד is the king made. The genitive phrase is the object. This lesson’s point is the דִּי, not the list of officials in the next verses.',
        lines: [
          { form: 'מַלְכָּא עֲבַד', sound: 'mal-ka a-vad', gloss: 'the king made', note: 'The image of gold is what he made.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does דִּי do in צְלֵם דִּי דְהַב?', answer: 'It marks the genitive of material: an image of gold.' },
      { prompt: 'What state is דְהַב?', answer: 'Absolute, gold. Not the emphatic דַּהֲבָא.' },
      { prompt: 'What is שִׁת in this verse?', answer: 'Six, the cardinal.' },
    ],
  }
}

function youAppointedThem(): CourseLesson {
  return {
    slug: 'syn-you-appointed-them',
    title: 'You appointed them',
    aim: 'Hear יָתְהוֹן as the object marker with the suffix them.',
    practices: ['יָת marks the object', 'הוֹן is them'],
    passage: { reference: 'Daniel 3:12', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The marker and the suffix',
        body: 'מַנִּיתָ is you appointed. יָתְהוֹן is the direct object, them. יָת is the marker. הוֹן is the suffix. דִּי before the verb is whom, the relative, and it is not the same word as יָת. Kautzsch lists יָת as the sign of the object. The reader’s English is whom you have appointed. The names in that English are not stored in the line.',
      },
    ],
    steps: [
      {
        title: 'Whom you appointed, them',
        body: 'The relative points back to the men. The marker plus suffix is the object inside that clause.',
        lines: [
          { form: 'גֻּבְרִין יְהוּדָאִין דִּי מַנִּיתָ יָתְהוֹן', sound: 'guv-reen ye-hu-da-een dee man-nee-ta yat-hon', gloss: 'the Jewish men whom you appointed, them', note: 'יָת is the object marker. הוֹן is them.' },
        ],
      },
      {
        title: 'Not the relative',
        body: 'דִּי is who or whom. יָת does not mean whom. It marks them as the object of appointed.',
        lines: [
          { form: 'יָתְהוֹן', sound: 'yat-hon', gloss: 'them', note: 'Object marker plus suffix.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יָת in יָתְהוֹן?', answer: 'The object marker. הוֹן is the suffix, them.' },
      { prompt: 'What is דִּי in the same clause?', answer: 'The relative, whom. It is not the object marker.' },
    ],
  }
}

function theyDoNotServe(): CourseLesson {
  return {
    slug: 'syn-they-do-not-serve',
    title: 'They do not serve',
    aim: 'Hear לָא before a participle that is the predicate.',
    practices: ['לָא פָלְחִין, they do not serve', 'לָא סָגְדִין, they do not worship'],
    passage: { reference: 'Daniel 3:12', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle is the predicate',
        body: 'פָלְחִין and סָגְדִין are plural participles, serving and worshiping. לָא stands immediately before each one. There is no finite verb in these clauses. The reader’s English is they do not serve your gods or worship the golden image. The word for gods is not stored here. The stored worship phrase is וּלְצֶלֶם דַּהֲבָא.',
      },
    ],
    steps: [
      {
        title: 'Not serving',
        body: 'The negative is part of the predicate. The participle carries the plural.',
        lines: [
          { form: 'לָא פָלְחִין', sound: 'la pal-kheen', gloss: 'they do not serve', note: 'Participle. לָא stands before it.' },
        ],
      },
      {
        title: 'Not worshiping',
        body: 'The second participle has the same shape. The image phrase belongs to it.',
        lines: [
          { form: 'לָא סָגְדִין', sound: 'la sag-deen', gloss: 'they do not worship', note: 'A second participle predicate.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are פָלְחִין and סָגְדִין?', answer: 'Plural participles, the predicates. They are not finite verbs.' },
      { prompt: 'Where does לָא stand?', answer: 'Immediately before each participle.' },
    ],
  }
}

function theGoldImage(): CourseLesson {
  return {
    slug: 'syn-the-gold-image',
    title: 'The image of the gold',
    aim: 'Hear a construct genitive with no דִּי, and the gold determined.',
    practices: ['לְצֶלֶם דַּהֲבָא, to the image of gold', 'דַּהֲבָא is emphatic'],
    passage: { reference: 'Daniel 3:12', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Construct, and the gold is known',
        body: 'וּלְצֶלֶם דַּהֲבָא is and to the image of gold. The lamed is to, for the worship. צֶלֶם is construct before דַּהֲבָא. There is no דִּי. דַּהֲבָא is emphatic, the gold, unlike the absolute דְהַב in Daniel 3:1. The reader’s English is the golden image.',
      },
    ],
    steps: [
      {
        title: 'No דִּי',
        body: 'The construct ending, not the particle, makes the of.',
        lines: [
          { form: 'וּלְצֶלֶם דַּהֲבָא', sound: 'ul-tse-lem da-ha-va', gloss: 'and to the image of gold', note: 'Construct. דַּהֲבָא is emphatic.' },
        ],
      },
      {
        title: 'The other pattern',
        body: 'Daniel 3:1 joined the same material with דִּי, and left the gold absolute. This line determines the gold and drops דִּי.',
        lines: [
          { form: 'דַּהֲבָא', sound: 'da-ha-va', gloss: 'the gold', note: 'Emphatic. Not דְהַב.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is of expressed in וּלְצֶלֶם דַּהֲבָא?', answer: 'By the construct. There is no דִּי.' },
      { prompt: 'What state is דַּהֲבָא?', answer: 'Emphatic, the gold.' },
    ],
  }
}

function whomWeServe(): CourseLesson {
  return {
    slug: 'syn-whom-we-serve',
    title: 'Whom we serve',
    aim: 'Keep the participle inside דִּי, and יָכִל as the main verb.',
    practices: ['אֲנַחְנָא פָלְחִין is inside דִּי', 'יָכִל is able'],
    passage: { reference: 'Daniel 3:17', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle does not take the sentence',
        body: 'דִּי אֲנַחְנָא פָלְחִין is whom we serve. פָלְחִין is a participle inside the relative. יָכִל, is able, stands outside that דִּי and is the main verb of the stored clause. The reader’s English is our God whom we serve is able to deliver us. A separate word for God is not stored in the line.',
      },
    ],
    steps: [
      {
        title: 'Inside the relative',
        body: 'The pronoun and the participle tell who serves. They do not replace יָכִל.',
        lines: [
          { form: 'דִּי אֲנַחְנָא פָלְחִין', sound: 'dee a-nakh-na pal-kheen', gloss: 'whom we serve', note: 'The participle is inside דִּי.' },
        ],
      },
      {
        title: 'Is able',
        body: 'יָכִל is the finite claim. לְשֵׁיזָבוּתַנָא is the infinitive, to deliver us, and it is not the main verb either.',
        lines: [
          { form: 'יָכִל לְשֵׁיזָבוּתַנָא', sound: 'ya-khil le-shay-za-vu-ta-na', gloss: 'is able to deliver us', note: 'יָכִל is the main verb. The infinitive is not.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does פָלְחִין sit?', answer: 'Inside דִּי: whom we serve. It is not the main verb.' },
      { prompt: 'What is the main verb of the stored clause?', answer: 'יָכִל, is able.' },
    ],
  }
}

function walkingInTheFire(): CourseLesson {
  return {
    slug: 'syn-walking-in-the-fire',
    title: 'Walking in the fire',
    aim: 'Hear שְׁרַיִן and מַהְלְכִין as participles inside what he sees.',
    practices: ['חָזֵה is I see', 'The participles describe the men'],
    passage: { reference: 'Daniel 3:25', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'What the seeing contains',
        body: 'אֲנָה חָזֵה is I see, a participle as his own predicate. שְׁרַיִן is loose, and מַהְלְכִין is walking. Those participles tell the state of the men. They are not further main verbs. The reader’s English is I see four men unbound, walking in the midst of the fire. The word for the fourth is stored without vowels, so it is not pointed here.',
      },
    ],
    steps: [
      {
        title: 'I see',
        body: 'הָא אֲנָה חָזֵה opens what he sees. The men are the thing seen.',
        lines: [
          { form: 'הָא אֲנָה חָזֵה', sound: 'ha a-nah kha-zeh', gloss: 'behold, I see', note: 'חָזֵה is the participle of seeing.' },
        ],
      },
      {
        title: 'Loose, walking',
        body: 'Both words are participles on גֻּבְרִין. בְּגוֹא נוּרָא is in the midst of the fire.',
        lines: [
          { form: 'גֻּבְרִין אַרְבְּעָה שְׁרַיִן מַהְלְכִין', sound: 'guv-reen ar-be-ah she-ra-yin mah-le-kheen', gloss: 'four men, loose, walking', note: 'שְׁרַיִן and מַהְלְכִין are participles, not main verbs.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do שְׁרַיִן and מַהְלְכִין do in the sentence?', answer: 'They are participles describing the men: loose, walking. They are not the main verb.' },
      { prompt: 'What is חָזֵה here?', answer: 'The participle I see. It is the king’s predicate.' },
    ],
  }
}

function thereIsNoHarm(): CourseLesson {
  return {
    slug: 'syn-there-is-no-harm',
    title: 'There is no harm',
    aim: 'Hear לָא immediately before אִיתַי.',
    practices: ['וַחֲבָל לָא אִיתַי, and harm there is not', 'The negative stands before there is'],
    passage: { reference: 'Daniel 3:25', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The negative before there is',
        body: 'וַחֲבָל לָא אִיתַי is and harm, there is not. חֲבָל is the noun, set first. לָא cancels אִיתַי, there is. The reader’s English is they are not hurt. The stored clause is a nominal clause: no finite verb of hurting.',
      },
    ],
    steps: [
      {
        title: 'Harm, there is not',
        body: 'The noun is fronted. The negative and there is follow as the predicate.',
        lines: [
          { form: 'וַחֲבָל לָא אִיתַי', sound: 'va-kha-val la ee-tay', gloss: 'and harm there is not', note: 'לָא stands before אִיתַי.' },
        ],
      },
      {
        title: 'No finite verb',
        body: 'Nothing in the stored clause conjugates hurt. Existence, negated, is the whole predicate.',
        lines: [
          { form: 'לָא אִיתַי', sound: 'la ee-tay', gloss: 'there is not', note: 'The predicate.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does לָא stand?', answer: 'Immediately before אִיתַי, there is.' },
      { prompt: 'What is the predicate of וַחֲבָל לָא אִיתַי?', answer: 'לָא אִיתַי. There is no finite verb in the clause.' },
    ],
  }
}

function anEverlastingKingdom(): CourseLesson {
  return {
    slug: 'syn-an-everlasting-kingdom',
    title: 'An everlasting kingdom',
    aim: 'See a determined subject and an undetermined predicate.',
    practices: ['מַלְכוּתֵהּ is determined by the suffix', 'מַלְכוּת עָלַם is not emphatic'],
    passage: { reference: 'Daniel 4:3', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'His kingdom is a kingdom',
        body: 'מַלְכוּתֵהּ is his kingdom. The suffix determines it. The predicate מַלְכוּת עָלַם is a kingdom of eternity, and מַלְכוּת has no emphatic ending. There is no finite verb of being. The reader’s English is his kingdom is an everlasting kingdom. In the Hebrew numbering this line is at the end of chapter 3. The reader’s verse is Daniel 4:3.',
      },
    ],
    steps: [
      {
        title: 'Determined subject',
        body: 'The suffix הּ is his. That is enough to determine the noun. It is not the emphatic aleph.',
        lines: [
          { form: 'מַלְכוּתֵהּ', sound: 'mal-khu-teh', gloss: 'his kingdom', note: 'Determined by the suffix.' },
        ],
      },
      {
        title: 'Undetermined predicate',
        body: 'The predicate classifies it. It does not point back with the emphatic ending.',
        lines: [
          { form: 'מַלְכוּת עָלַם', sound: 'mal-khut a-lam', gloss: 'an everlasting kingdom', note: 'מַלְכוּת is not emphatic.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What determines מַלְכוּתֵהּ?', answer: 'The suffix, his. Not an emphatic aleph.' },
      { prompt: 'What state is the predicate מַלְכוּת?', answer: 'Undetermined. An everlasting kingdom, with no emphatic ending. There is no finite is.' },
    ],
  }
}

function isThisNot(): CourseLesson {
  return {
    slug: 'syn-is-this-not',
    title: 'Is this not the great one',
    aim: 'Read a question with no finite verb of being.',
    practices: ['הֲלָא דָא הִיא רַבְּתָא', 'דָא and הִיא carry the identification'],
    passage: { reference: 'Daniel 4:30', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'No verb is',
        body: 'הֲלָא דָא הִיא רַבְּתָא is is this not the great one. הֲלָא is the question, not. דָא is this. הִיא is she, it. רַבְּתָא is the great one, emphatic. No finite verb means is. The reader’s English is is not this great Babylon. The name is the English. The stored predicate is רַבְּתָא. The reader’s verse is Daniel 4:30. The Hebrew text numbers it three verses earlier.',
      },
    ],
    steps: [
      {
        title: 'The question word first',
        body: 'הֲלָא opens the clause. The demonstrative and the pronoun follow before the predicate.',
        lines: [
          { form: 'הֲלָא דָא הִיא בָּבֶל רַבְּתָא', sound: 'ha-la da hee ba-vel rav-ta', gloss: 'Is this not great Babylon', note: 'No finite verb of being.' },
        ],
      },
      {
        title: 'Which I built',
        body: 'דִּי אֲנָה בֱנַיְתַהּ is a relative after the identification. בֱנַיְתַהּ is I built it. That verb is inside דִּי. It is not the verb of הֲלָא דָא הִיא.',
        lines: [
          { form: 'דִּי אֲנָה בֱנַיְתַהּ', sound: 'dee a-nah ve-nay-tah', gloss: 'which I built', note: 'Inside דִּי. Not the main clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What finite verb means is in הֲלָא דָא הִיא רַבְּתָא?', answer: 'None. דָא and הִיא identify this with the great one.' },
      { prompt: 'Where does בֱנַיְתַהּ sit?', answer: 'Inside דִּי, which I built. It is not the verb of the question.' },
    ],
  }
}

function iPraise(): CourseLesson {
  return {
    slug: 'syn-i-praise',
    title: 'I praise',
    aim: 'Hear the subject first and three participles as the predicate.',
    practices: ['אֲנָה before the participles', 'מְשַׁבַּח וּמְרוֹמֵם וּמְהַדַּר'],
    passage: { reference: 'Daniel 4:37', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Now I am praising',
        body: 'כְּעַן אֲנָה נְבוּכַדְנֶצַּר מְשַׁבַּח וּמְרוֹמֵם וּמְהַדַּר is now I, Nebuchadnezzar, praise and extol and honor. אֲנָה is the subject, and it stands first. The three words are participles, not finite past verbs. The reader’s English is now I praise and extol and honor the King of heaven. The reader’s verse is Daniel 4:37. The Hebrew text numbers it Daniel 4:34.',
      },
    ],
    steps: [
      {
        title: 'Subject, then the participles',
        body: 'This is the opposite order from עָנֵה מַלְכָּא. Here the pronoun leads.',
        lines: [
          { form: 'אֲנָה נְבוּכַדְנֶצַּר מְשַׁבַּח וּמְרוֹמֵם וּמְהַדַּר', sound: 'a-nah ne-vu-khad-ne-tsar me-sha-bakh u-me-ro-mem u-me-had-dar', gloss: 'I, Nebuchadnezzar, praise and extol and honor', note: 'Three participles. אֲנָה is the subject.' },
        ],
      },
      {
        title: 'The king of heaven',
        body: 'לְמֶלֶךְ שְׁמַיָּא is to the king of heaven, a construct. It tells whom the praise is toward. It is not a fourth verb.',
        lines: [
          { form: 'לְמֶלֶךְ שְׁמַיָּא', sound: 'le-me-lekh she-ma-ya', gloss: 'to the king of heaven', note: 'Construct. Not a verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are מְשַׁבַּח, וּמְרוֹמֵם, and וּמְהַדַּר?', answer: 'Participles. They are the predicate of אֲנָה. They are not finite verbs.' },
      { prompt: 'Where does the subject stand?', answer: 'אֲנָה stands before the participles.' },
    ],
  }
}

function theKingMadeAFeast(): CourseLesson {
  return {
    slug: 'syn-the-king-made-a-feast',
    title: 'The king made a feast',
    aim: 'Read subject, then verb, then object.',
    practices: ['בֵּלְשַׁאצַּר מַלְכָּא is the subject', 'עֲבַד לְחֶם רַב is verb and object'],
    passage: { reference: 'Daniel 5:1', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Subject before the verb',
        body: 'בֵּלְשַׁאצַּר מַלְכָּא עֲבַד לְחֶם רַב is Belshazzar the king made a great feast. The subject is the name and the title. The verb follows. The object follows the verb. The reader’s English is King Belshazzar made a great feast. This verse spells the name בֵּלְשַׁאצַּר.',
      },
    ],
    steps: [
      {
        title: 'Who, then what he did',
        body: 'The determined title מַלְכָּא sits inside the subject, after the name.',
        lines: [
          { form: 'בֵּלְשַׁאצַּר מַלְכָּא עֲבַד לְחֶם רַב', sound: 'be-le-shat-tsar mal-ka a-vad le-khem rav', gloss: 'Belshazzar the king made a great feast', note: 'Subject, verb, object.' },
        ],
      },
      {
        title: 'The object is the feast',
        body: 'לְחֶם רַב is a great feast. רַב follows the noun it describes.',
        lines: [
          { form: 'לְחֶם רַב', sound: 'le-khem rav', gloss: 'a great feast', note: 'The object.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the order of בֵּלְשַׁאצַּר מַלְכָּא עֲבַד לְחֶם רַב?', answer: 'Subject, then verb, then object.' },
      { prompt: 'What is the object?', answer: 'לְחֶם רַב, a great feast.' },
    ],
  }
}

function theKingWasKilled(): CourseLesson {
  return {
    slug: 'syn-the-king-was-killed',
    title: 'The king was killed',
    aim: 'Hear קְטִיל as passive, with the subject after the verb.',
    practices: ['קְטִיל, was killed', 'בֵּלְאשַׁצַּר מַלְכָּא is the subject'],
    passage: { reference: 'Daniel 5:30', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Was killed, then who',
        body: 'בְּלֵילְיָא קְטִיל בֵּלְאשַׁצַּר מַלְכָּא is in that night Belshazzar the king was killed. קְטִיל is passive. The name and מַלְכָּא are the subject, and they follow the verb. This verse spells the name בֵּלְאשַׁצַּר. The reader’s English is Belshazzar the Chaldean king was killed. Chaldean is not a stored word in the line.',
      },
    ],
    steps: [
      {
        title: 'The passive first',
        body: 'The verb does not mean he killed someone else. The king is the one killed.',
        lines: [
          { form: 'קְטִיל בֵּלְאשַׁצַּר מַלְכָּא', sound: 'ke-teel be-le-shat-tsar mal-ka', gloss: 'Belshazzar the king was killed', note: 'קְטִיל is passive. The subject follows.' },
        ],
      },
      {
        title: 'That night',
        body: 'בְּלֵילְיָא sets the time. It is not the subject.',
        lines: [
          { form: 'בְּלֵילְיָא', sound: 'be-lay-le-ya', gloss: 'in that night', note: 'Time. The subject is the king.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is קְטִיל?', answer: 'A passive: was killed. The king is the subject, not the doer.' },
      { prompt: 'Where does the subject stand?', answer: 'After the verb: בֵּלְאשַׁצַּר מַלְכָּא.' },
    ],
  }
}

function theWritingWasSigned(): CourseLesson {
  return {
    slug: 'syn-the-writing-was-signed',
    title: 'The writing was signed',
    aim: 'Hear רְשִׁים as passive, with the writing as its subject.',
    practices: ['רְשִׁים, was signed', 'כְּתָבָא is the subject'],
    passage: { reference: 'Daniel 6:10', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The document is the subject',
        body: 'דִּי רְשִׁים כְּתָבָא is that the writing was signed. רְשִׁים is passive. כְּתָבָא, with the emphatic aleph, is the subject. The reader’s English is the document had been signed. The Hebrew text numbers this Daniel 6:11. The reader’s verse is Daniel 6:10.',
      },
    ],
    steps: [
      {
        title: 'Signed, the writing',
        body: 'The passive stands before the determined noun. The noun is not an object of someone signed.',
        lines: [
          { form: 'רְשִׁים כְּתָבָא', sound: 're-sheem ke-ta-va', gloss: 'the writing was signed', note: 'רְשִׁים is passive. כְּתָבָא is the subject.' },
        ],
      },
      {
        title: 'When he knew',
        body: 'יְדַע is he knew, a finite verb. The passive sits inside דִּי, the thing he knew.',
        lines: [
          { form: 'יְדַע דִּי רְשִׁים כְּתָבָא', sound: 'ye-da dee re-sheem ke-ta-va', gloss: 'he knew that the writing was signed', note: 'רְשִׁים is inside דִּי.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is רְשִׁים, and what is its subject?', answer: 'Passive, was signed. The subject is כְּתָבָא, the writing.' },
      { prompt: 'Which English verse is this?', answer: 'Daniel 6:10. The Hebrew text numbers it 6:11.' },
    ],
  }
}

function hePrayed(): CourseLesson {
  return {
    slug: 'syn-he-prayed',
    title: 'He knelt and prayed',
    aim: 'Hear three participles as what he was doing.',
    practices: ['בָּרֵךְ, וּמְצַלֵּא, וּמוֹדֵא', 'תְּלָתָה is the cardinal three'],
    passage: { reference: 'Daniel 6:10', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Kneeling, praying, giving thanks',
        body: 'הוּא בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא וּמוֹדֵא is he was kneeling on his knees and praying and giving thanks. הוּא is the subject. בָּרֵךְ has tsere, the participle kneeling. Daniel 2:19 stores בָּרִךְ, with hiriq, for the finite he blessed. וּמְצַלֵּא and וּמוֹדֵא are participles too. וְזִמְנִין תְּלָתָה בְיוֹמָא is times, three, in the day. תְּלָתָה is the cardinal three, not an ordinal. The reader’s English is three times a day he got down on his knees and prayed and gave thanks. The Hebrew text numbers this Daniel 6:11.',
      },
    ],
    steps: [
      {
        title: 'The number is a cardinal',
        body: 'The plural times stands first. Three follows it. On a count, that is three times.',
        lines: [
          { form: 'וְזִמְנִין תְּלָתָה בְיוֹמָא', sound: 've-zim-neen te-la-ta be-yo-ma', gloss: 'and three times in the day', note: 'תְּלָתָה is the cardinal three.' },
        ],
      },
      {
        title: 'Three participles',
        body: 'None of these is a finite past tense. The pronoun is the subject.',
        lines: [
          { form: 'הוּא בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא וּמוֹדֵא', sound: 'hu ba-rekh al bir-kho-hee u-me-tsal-le u-mo-de', gloss: 'he kneeling on his knees and praying and giving thanks', note: 'בָּרֵךְ has tsere, a participle. Not the finite בָּרִךְ of Daniel 2:19.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are בָּרֵךְ, וּמְצַלֵּא, and וּמוֹדֵא?', answer: 'Participles: kneeling, praying, and giving thanks. בָּרֵךְ has tsere. The finite he blessed in Daniel 2:19 is בָּרִךְ, with hiriq.' },
      { prompt: 'What is תְּלָתָה?', answer: 'The cardinal three. The reader’s English is three times.' },
    ],
  }
}

function foundBlameless(): CourseLesson {
  return {
    slug: 'syn-found-blameless',
    title: 'Innocence was found',
    aim: 'Hear הִשְׁתְּכַחַת as the passive of find.',
    practices: ['הִשְׁתְּכַחַת, was found', 'זָכוּ is innocence'],
    passage: { reference: 'Daniel 6:22', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The verb find, passive',
        body: 'זָכוּ הִשְׁתְּכַחַת is innocence was found. הִשְׁתְּכַחַת is the passive of the verb that means find. It is not he found. The reader’s English is I was found blameless. The word before the king in the next clause is stored without vowels, so it is not pointed here. The Hebrew text numbers this Daniel 6:23. The reader’s verse is Daniel 6:22.',
      },
    ],
    steps: [
      {
        title: 'Was found',
        body: 'The tav of the stem is the passive. The subject of that passive is the innocence, זָכוּ.',
        lines: [
          { form: 'זָכוּ הִשְׁתְּכַחַת', sound: 'za-khu hish-te-kha-khat', gloss: 'innocence was found', note: 'Passive of find. Not he found.' },
        ],
      },
      {
        title: 'Before him',
        body: 'קָדָמוֹהִי is before him. It tells where the innocence was found. It is not a second verb.',
        lines: [
          { form: 'קָדָמוֹהִי זָכוּ הִשְׁתְּכַחַת', sound: 'ka-da-mo-hee za-khu hish-te-kha-khat', gloss: 'before him innocence was found', note: 'The passive is הִשְׁתְּכַחַת.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הִשְׁתְּכַחַת mean?', answer: 'Was found. It is the passive of find.' },
      { prompt: 'What is זָכוּ?', answer: 'Innocence, blamelessness. The reader’s English is I was found blameless.' },
    ],
  }
}

function thrones(): CourseLesson {
  return {
    slug: 'syn-thrones',
    title: 'Thrones, and his throne',
    aim: 'Tell the absolute plural כָרְסָוָן from the throne determined by a suffix.',
    practices: ['כָרְסָוָן, thrones', 'כָּרְסְיֵהּ, his throne'],
    passage: { reference: 'Daniel 7:9', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Two states of the same noun',
        body: 'כָרְסָוָן רְמִיו is thrones were placed. The plural כָרְסָוָן is absolute: thrones, not the thrones. Later in the verse כָּרְסְיֵהּ is his throne, determined by the suffix. The reader’s English is thrones were placed, and his throne was fiery flames.',
      },
    ],
    steps: [
      {
        title: 'Thrones',
        body: 'The absolute plural does not take the emphatic ending. רְמִיו is were placed, and the thrones are its subject. The state of the noun is the point of this lesson.',
        lines: [
          { form: 'כָרְסָוָן רְמִיו', sound: 'khar-sa-van re-miv', gloss: 'thrones were placed', note: 'כָרְסָוָן is absolute plural.' },
        ],
      },
      {
        title: 'His throne',
        body: 'The suffix determines this one. It is a particular throne, his.',
        lines: [
          { form: 'כָּרְסְיֵהּ', sound: 'kor-se-yeh', gloss: 'his throne', note: 'Determined by the suffix.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is כָרְסָוָן?', answer: 'Absolute plural. Thrones, not a determined plural.' },
      { prompt: 'What determines כָּרְסְיֵהּ?', answer: 'The suffix, his.' },
    ],
  }
}

function aSonOfMan(): CourseLesson {
  return {
    slug: 'syn-a-son-of-man',
    title: 'One like a son of man',
    aim: 'Hear כְּבַר אֱנָשׁ as a construct, the genitive absolute.',
    practices: ['בַּר is construct, son of', 'אֱנָשׁ is absolute, a man'],
    passage: { reference: 'Daniel 7:13', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Son of a man',
        body: 'כְּבַר אֱנָשׁ is like a son of man. כְּ is like. בַּר is construct, son of. אֱנָשׁ is absolute, a man, not the emphatic אֱנָשָׁא. There is no דִּי. The reader’s English is one like a son of man.',
      },
    ],
    steps: [
      {
        title: 'Like, then the construct',
        body: 'The preposition sits on the construct noun. The genitive follows.',
        lines: [
          { form: 'כְּבַר אֱנָשׁ', sound: 'ke-var e-nash', gloss: 'like a son of man', note: 'Construct. אֱנָשׁ is absolute.' },
        ],
      },
      {
        title: 'Not a determined man',
        body: 'An emphatic genitive would be the man. This genitive is a man.',
        lines: [
          { form: 'אֱנָשׁ', sound: 'e-nash', gloss: 'a man', note: 'Absolute. Not אֱנָשָׁא.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What relationship is בַּר אֱנָשׁ?', answer: 'Construct genitive: son of man. No דִּי.' },
      { prompt: 'What state is אֱנָשׁ?', answer: 'Absolute, a man. Not the emphatic.' },
    ],
  }
}

function wasComing(): CourseLesson {
  return {
    slug: 'syn-was-coming',
    title: 'Was coming',
    aim: 'Keep אָתֵה a participle, and הֲוָה the finite verb.',
    practices: ['אָתֵה הֲוָה, was coming', 'הֲוָה is the verb be'],
    passage: { reference: 'Daniel 7:13', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Coming, he was',
        body: 'אָתֵה הֲוָה is was coming. אָתֵה is the participle. הֲוָה is the finite verb, he was. The reader’s English is there came one like a son of man. The participle is the coming. The verb be is the finite part.',
      },
    ],
    steps: [
      {
        title: 'The pair',
        body: 'Same shape as חָזֵה הֲוַיְתָ in Daniel 2:31. Here the finite verb is third person.',
        lines: [
          { form: 'אָתֵה הֲוָה', sound: 'a-teh ha-vah', gloss: 'was coming', note: 'אָתֵה is a participle. הֲוָה is finite.' },
        ],
      },
      {
        title: 'Who was coming',
        body: 'כְּבַר אֱנָשׁ is the one who was coming. It is the subject. It is not a second verb.',
        lines: [
          { form: 'כְּבַר אֱנָשׁ אָתֵה הֲוָה', sound: 'ke-var e-nash a-teh ha-vah', gloss: 'one like a son of man was coming', note: 'The subject is כְּבַר אֱנָשׁ. The finite verb is הֲוָה.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the finite verb in אָתֵה הֲוָה?', answer: 'הֲוָה, was. אָתֵה is the participle, coming.' },
      { prompt: 'What is the subject?', answer: 'כְּבַר אֱנָשׁ, one like a son of man.' },
    ],
  }
}

function dominionWasGiven(): CourseLesson {
  return {
    slug: 'syn-dominion-was-given',
    title: 'Dominion was given',
    aim: 'Hear יְהִיב as passive, and the gifts as its subjects.',
    practices: ['יְהִיב, was given', 'שָׁלְטָן וִיקָר וּמַלְכוּ are the subjects'],
    passage: { reference: 'Daniel 7:14', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Was given, not he gave',
        body: 'יְהִיב שָׁלְטָן וִיקָר וּמַלְכוּ is dominion and glory and a kingdom were given. יְהִיב is passive. The three nouns are the subjects, and they follow the verb. They are not the objects of an active he gave. The reader’s English is to him was given dominion and glory and a kingdom.',
      },
    ],
    steps: [
      {
        title: 'The passive first',
        body: 'One passive covers the list. Each noun is something that was given.',
        lines: [
          { form: 'יְהִיב שָׁלְטָן וִיקָר וּמַלְכוּ', sound: 'ye-heev shal-tan vee-kar u-mal-khu', gloss: 'dominion and glory and a kingdom were given', note: 'יְהִיב is passive. The nouns are subjects.' },
        ],
      },
      {
        title: 'Not an active giver',
        body: 'The stored clause does not name a giver as the subject. The things given are the subject.',
        lines: [
          { form: 'יְהִיב', sound: 'ye-heev', gloss: 'was given', note: 'Passive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יְהִיב?', answer: 'A passive: was given.' },
      { prompt: 'What are שָׁלְטָן, וִיקָר, and וּמַלְכוּ in this clause?', answer: 'The subjects of the passive, not objects of an active verb.' },
    ],
  }
}

function thisIsACopy(): CourseLesson {
  return {
    slug: 'syn-this-is-a-copy',
    title: 'This is a copy',
    aim: 'Read a verbless clause with the demonstrative first.',
    practices: ['דְּנָה פַּרְשֶׁגֶן, this is a copy', 'No finite verb of being'],
    passage: { reference: 'Ezra 4:11', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Demonstrative, then the predicate',
        body: 'דְּנָה פַּרְשֶׁגֶן אִגַּרְתָּא is this is a copy of the letter. דְּנָה stands first, this. There is no finite is. פַּרְשֶׁגֶן is the predicate, and אִגַּרְתָּא is of the letter, the letter determined. The reader’s English is this is a copy of the letter.',
      },
    ],
    steps: [
      {
        title: 'This, a copy',
        body: 'The demonstrative is the subject of the identification. The copy is what it is.',
        lines: [
          { form: 'דְּנָה פַּרְשֶׁגֶן', sound: 'de-nah par-she-gen', gloss: 'this is a copy', note: 'No finite verb.' },
        ],
      },
      {
        title: 'Of the letter',
        body: 'אִגַּרְתָּא is emphatic, the letter. It completes the predicate. The of is the construct, not a second clause.',
        lines: [
          { form: 'פַּרְשֶׁגֶן אִגַּרְתָּא', sound: 'par-she-gen ig-gar-ta', gloss: 'a copy of the letter', note: 'The letter is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the order of דְּנָה פַּרְשֶׁגֶן?', answer: 'Demonstrative first, then the predicate. There is no finite is.' },
      { prompt: 'What does אִגַּרְתָּא add?', answer: 'Of the letter. The letter is emphatic.' },
    ],
  }
}

function ifThisCity(): CourseLesson {
  return {
    slug: 'syn-if-this-city',
    title: 'If this city is rebuilt',
    aim: 'Hear תִּתְבְּנֵא as passive, with the city as its subject.',
    practices: ['קִרְיְתָא דָךְ is the subject', 'תִּתְבְּנֵא, is rebuilt'],
    passage: { reference: 'Ezra 4:13', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The city is rebuilt',
        body: 'הֵן קִרְיְתָא דָךְ תִּתְבְּנֵא is if this city is rebuilt. The city is the subject, and it stands before the verb. תִּתְבְּנֵא is passive. דָךְ is feminine that, with the feminine קִרְיְתָא. The reader’s English says this city. וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן is also passive, they shall be finished. The shin there belongs to the shaphel. It is not a hithpaal.',
      },
    ],
    steps: [
      {
        title: 'Subject, then the passive',
        body: 'If does not change the roles. The city undergoes the building.',
        lines: [
          { form: 'הֵן קִרְיְתָא דָךְ תִּתְבְּנֵא', sound: 'hen kir-ya-ta dakh tit-be-ne', gloss: 'if this city is rebuilt', note: 'תִּתְבְּנֵא is passive. The city is the subject.' },
        ],
      },
      {
        title: 'Feminine that',
        body: 'דָךְ matches the city. It is the feminine that. Masculine this, with a house, is a different word.',
        lines: [
          { form: 'קִרְיְתָא דָךְ', sound: 'kir-ya-ta dakh', gloss: 'this city', note: 'דָךְ is feminine that, with the city.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is תִּתְבְּנֵא, and what is its subject?', answer: 'Passive, is rebuilt. The subject is קִרְיְתָא דָךְ, this city.' },
      { prompt: 'What is יִשְׁתַּכְלְלוּן, and what is it not?', answer: 'A passive, they shall be finished. The shin is the shaphel. It is not a hithpaal.' },
      { prompt: 'Why דָךְ with the city?', answer: 'דָךְ is feminine that, with the feminine קִרְיְתָא.' },
    ],
  }
}

function wasRead(): CourseLesson {
  return {
    slug: 'syn-was-read',
    title: 'The letter was read',
    aim: 'Hear קֱרִי as passive, with the letter as its subject.',
    practices: ['קֱרִי, was read', 'נִשְׁתְּוָנָא is the subject'],
    passage: { reference: 'Ezra 4:18', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Was read',
        body: 'נִשְׁתְּוָנָא דִּי שְׁלַחְתּוּן עֲלֶינָא מְפָרַשׁ קֱרִי קָדָמָי is the letter that you sent to us was plainly read before me. קֱרִי is passive, was read. The letter is the subject. שְׁלַחְתּוּן, you sent, sits inside דִּי and is not the main verb. The reader’s English is has been plainly read before me.',
      },
    ],
    steps: [
      {
        title: 'The letter was read',
        body: 'The passive is the main verb. Plainly, מְפָרַשׁ, tells how it was read.',
        lines: [
          { form: 'מְפָרַשׁ קֱרִי', sound: 'me-fa-rash ke-ree', gloss: 'was plainly read', note: 'קֱרִי is passive, was read.' },
        ],
      },
      {
        title: 'Which you sent',
        body: 'The relative holds a finite verb, but that verb does not take the sentence.',
        lines: [
          { form: 'נִשְׁתְּוָנָא דִּי שְׁלַחְתּוּן', sound: 'nish-te-va-na dee she-lakh-tun', gloss: 'the letter that you sent', note: 'שְׁלַחְתּוּן is inside דִּי. קֱרִי is the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does קֱרִי mean?', answer: 'Was read. The reader’s English is has been read.' },
      { prompt: 'What is the subject of קֱרִי?', answer: 'נִשְׁתְּוָנָא, the letter.' },
      { prompt: 'Is שְׁלַחְתּוּן the main verb?', answer: 'No. It sits inside דִּי, that you sent.' },
    ],
  }
}

function theWorkStopped(): CourseLesson {
  return {
    slug: 'syn-the-work-stopped',
    title: 'The work was stopped',
    aim: 'Hear וַהֲוָת בָּטְלָא as the verb be plus a participle.',
    practices: ['בָּטְלָא is a participle', 'הֲוָת is the finite verb'],
    passage: { reference: 'Ezra 4:24', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'It was in a stopped state',
        body: 'בְּטֵלַת is it stopped, a finite verb. וַהֲוָת בָּטְלָא repeats that as was stopped: הֲוָת is she was, and בָּטְלָא is the feminine participle. The participle is not a second event. The reader’s English is the work stopped, and it ceased. The place names in that English are not stored on this clause.',
      },
    ],
    steps: [
      {
        title: 'Was, stopped',
        body: 'The finite verb agrees in the feminine with the work. The participle is the state.',
        lines: [
          { form: 'וַהֲוָת בָּטְלָא', sound: 'va-ha-vat ba-te-la', gloss: 'and it was stopped', note: 'הֲוָת is finite. בָּטְלָא is a participle.' },
        ],
      },
      {
        title: 'The finite verb before it',
        body: 'בְּטֵלַת already said it stopped. The participle clause keeps the same fact.',
        lines: [
          { form: 'בְּטֵלַת', sound: 'be-te-lat', gloss: 'it stopped', note: 'Finite. The participle is the next clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is בָּטְלָא in וַהֲוָת בָּטְלָא?', answer: 'A feminine participle, stopped. הֲוָת is the finite verb, was.' },
      { prompt: 'Is the participle a new event after בְּטֵלַת?', answer: 'No. It keeps the same fact, the work was stopped.' },
    ],
  }
}

function theyWereHelping(): CourseLesson {
  return {
    slug: 'syn-they-were-helping',
    title: 'They were helping',
    aim: 'Keep מְסָעֲדִין a participle beside the finite וְשָׁרִיו.',
    practices: ['וְשָׁרִיו is they began', 'מְסָעֲדִין is helping'],
    passage: { reference: 'Ezra 5:2', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Began, and helping',
        body: 'וְשָׁרִיו לְמִבְנֵא is and they began to build. לְמִבְנֵא is the infinitive, with the mem. מְסָעֲדִין is a plural participle, helping. It is not a second finite verb. The stored word for the prophets in this verse has no vowels, so it is not pointed here. The reader’s English is the prophets of God were helping them. God is not a stored word in the line.',
      },
    ],
    steps: [
      {
        title: 'They began to build',
        body: 'The finite verb is וְשָׁרִיו. The infinitive names what they began.',
        lines: [
          { form: 'וְשָׁרִיו לְמִבְנֵא', sound: 've-sha-riv le-miv-ne', gloss: 'and they began to build', note: 'לְמִבְנֵא is the infinitive stored here, with the mem.' },
        ],
      },
      {
        title: 'Helping',
        body: 'The participle tells the part the others took. It does not replace began.',
        lines: [
          { form: 'מְסָעֲדִין', sound: 'me-sa-a-deen', gloss: 'helping', note: 'A participle. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the finite verb of they began to build?', answer: 'וְשָׁרִיו. לְמִבְנֵא is the infinitive.' },
      { prompt: 'What is מְסָעֲדִין?', answer: 'A plural participle, helping. It is not a second finite verb.' },
    ],
  }
}

function itIsBeingBuilt(): CourseLesson {
  return {
    slug: 'syn-it-is-being-built',
    title: 'It is being built',
    aim: 'Hear מִתְבְּנֵא and מִתְּשָׂם as passive participles.',
    practices: ['וְהוּא מִתְבְּנֵא, it is being built', 'וְאָע מִתְּשָׂם, timber is placed'],
    passage: { reference: 'Ezra 5:8', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Passive participles',
        body: 'וְהוּא מִתְבְּנֵא is and it is being built. מִתְבְּנֵא is a passive participle, not a finite verb. וְאָע מִתְּשָׂם is and timber is placed, the same kind of participle. The reader’s English is it is being built with huge stones, and timber is laid in the walls. The English great God is not stored as a separate word. The stored phrase is לְבֵית רַבָּא, to the great house.',
      },
    ],
    steps: [
      {
        title: 'It, being built',
        body: 'הוּא is the subject. The participle is the predicate.',
        lines: [
          { form: 'וְהוּא מִתְבְּנֵא', sound: 've-hu mit-be-ne', gloss: 'and it is being built', note: 'מִתְבְּנֵא is a passive participle.' },
        ],
      },
      {
        title: 'Timber is placed',
        body: 'אָע is the subject of the second participle. בְּכֻתְלַיָּא is in the walls.',
        lines: [
          { form: 'וְאָע מִתְּשָׂם', sound: 've-a mit-te-sam', gloss: 'and timber is placed', note: 'מִתְּשָׂם is a passive participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is מִתְבְּנֵא?', answer: 'A passive participle, being built. הוּא is the subject. It is not a finite verb.' },
      { prompt: 'What is מִתְּשָׂם?', answer: 'A passive participle, is placed. אָע, timber, is its subject.' },
    ],
  }
}

function theHouseWithHe(): CourseLesson {
  return {
    slug: 'syn-the-house-with-he',
    title: 'The house, spelled with he',
    aim: 'See the final he of בַּיְתָה as the determined state.',
    practices: ['בַּיְתָה, the house', 'דְנָה follows it, this'],
    passage: { reference: 'Ezra 5:12', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'He can determine the noun',
        body: 'וּבַיְתָה דְנָה is and this house. The final he is the determined ending, the same job as the aleph of בַּיְתָא. It is not the suffix his, which is בַּיְתֵהּ. דְנָה, this, follows the noun. The reader’s English is this house.',
      },
    ],
    steps: [
      {
        title: 'The house',
        body: 'The he is part of the state, not a separate word.',
        lines: [
          { form: 'וּבַיְתָה', sound: 'u-vay-tah', gloss: 'and the house', note: 'The final he is the determined state.' },
        ],
      },
      {
        title: 'This, after the noun',
        body: 'The demonstrative does not stand first here. It follows what it points to.',
        lines: [
          { form: 'בַּיְתָה דְנָה', sound: 'vay-tah de-nah', gloss: 'this house', note: 'Determined noun, then this.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he of בַּיְתָה mark?', answer: 'The determined state, the house. Not the suffix his.' },
      { prompt: 'Where does דְנָה stand?', answer: 'After בַּיְתָה. This house.' },
    ],
  }
}

function thisHouseHeDestroyed(): CourseLesson {
  return {
    slug: 'syn-this-house-he-destroyed',
    title: 'This house he destroyed',
    aim: 'See the object before the verb, resumed by the suffix.',
    practices: ['וּבַיְתָה דְנָה is fronted', 'סַתְרֵהּ, he destroyed it'],
    passage: { reference: 'Ezra 5:12', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Object, then the verb',
        body: 'וּבַיְתָה דְנָה סַתְרֵהּ is and this house, he destroyed it. The house stands before the verb. The suffix on סַתְרֵהּ points back to that house. The reader’s English is who destroyed this house. The king’s name in that English is not stored in this clause. יְהַב הִמּוֹ earlier in the verse is he gave them, a different clause.',
      },
    ],
    steps: [
      {
        title: 'The house first',
        body: 'A determined object can be moved in front of its verb. The suffix keeps the link.',
        lines: [
          { form: 'וּבַיְתָה דְנָה סַתְרֵהּ', sound: 'u-vay-tah de-nah sat-reh', gloss: 'and this house he destroyed', note: 'Object fronted. The suffix on the verb resumes it.' },
        ],
      },
      {
        title: 'The suffix is it',
        body: 'סַתְרֵהּ is he destroyed it. The it is the house already named.',
        lines: [
          { form: 'סַתְרֵהּ', sound: 'sat-reh', gloss: 'he destroyed it', note: 'The suffix points back to בַּיְתָה.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stands before סַתְרֵהּ, and what role is it?', answer: 'וּבַיְתָה דְנָה, this house. It is the object, fronted.' },
      { prompt: 'What does the suffix on סַתְרֵהּ do?', answer: 'It resumes the house: he destroyed it.' },
    ],
  }
}

function aScrollWasFound(): CourseLesson {
  return {
    slug: 'syn-a-scroll-was-found',
    title: 'A scroll was found',
    aim: 'Hear וְהִשְׁתְּכַח as the passive of find, with the scroll as subject.',
    practices: ['וְהִשְׁתְּכַח, and it was found', 'מְגִלָּה חֲדָה is the subject'],
    passage: { reference: 'Ezra 6:2', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Found, not he found',
        body: 'וְהִשְׁתְּכַח … מְגִלָּה חֲדָה is and a scroll was found. וְהִשְׁתְּכַח is the passive of the verb that means find. The root already begins with shin, so that shin stands before the tav. מְגִלָּה חֲדָה, one scroll, is the subject and it follows the verb. The reader’s English is a scroll was found. The place names in that English are not all stored. The stored place is בְּבִירְתָא דִּי מְדִינְתָּה, in the citadel of the province.',
      },
    ],
    steps: [
      {
        title: 'The passive, then the subject',
        body: 'The scroll is not the object of someone’s finding. It is what was found.',
        lines: [
          { form: 'וְהִשְׁתְּכַח בְּאַחְמְתָא בְּבִירְתָא דִּי בְּמָדַי מְדִינְתָּה מְגִלָּה חֲדָה', sound: 've-hish-te-khakh be-akh-me-ta be-vee-re-ta dee be-ma-dai me-dee-ne-tah me-gil-la kha-da', gloss: 'and a scroll was found in Achmetha, in the citadel that is in the province of Media', note: 'Passive of find. מְגִלָּה חֲדָה is the subject, after the place.' },
        ],
      },
      {
        title: 'Not the shaphel shin',
        body: 'This shin is the first letter of find. It is not an extra shin added to a root that had none.',
        lines: [
          { form: 'וְהִשְׁתְּכַח', sound: 've-hish-te-khakh', gloss: 'and it was found', note: 'Passive. The shin belongs to the root.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְהִשְׁתְּכַח mean?', answer: 'And it was found. The passive of find.' },
      { prompt: 'What is the subject, and where does it stand?', answer: 'מְגִלָּה חֲדָה, a scroll. It follows the verb.' },
    ],
  }
}

function aBeamShallBePulled(): CourseLesson {
  return {
    slug: 'syn-a-beam-shall-be-pulled',
    title: 'A beam shall be pulled',
    aim: 'Hear three passives: the beam, the man, and the house are subjects.',
    practices: ['יִתְנְסַח, shall be pulled', 'יִתְמְחֵא and יִתְעֲבֵד are passive'],
    passage: { reference: 'Ezra 6:11', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Three passives in the decree',
        body: 'יִתְנְסַח אָע is a beam shall be pulled. וּזְקִיף יִתְמְחֵא is he shall be struck, impaled. וּבַיְתֵהּ נְוָלוּ יִתְעֲבֵד is and his house shall be made a dunghill. Each verb is passive. The beam, the man, and the house are subjects. The reader’s English is a beam shall be pulled out of his house, and he shall be impaled on it, and his house shall be made a dunghill.',
      },
    ],
    steps: [
      {
        title: 'A beam shall be pulled',
        body: 'The verb comes first. אָע, a beam, is the subject.',
        lines: [
          { form: 'יִתְנְסַח אָע', sound: 'yit-ne-sakh a', gloss: 'a beam shall be pulled', note: 'Passive. The beam is the subject.' },
        ],
      },
      {
        title: 'He shall be struck, and the house made',
        body: 'יִתְמְחֵא is passive, he shall be struck. יִתְעֲבֵד is passive, it shall be made. בַּיְתֵהּ, his house, is the subject of the last one, and it stands before the verb.',
        lines: [
          { form: 'יִתְמְחֵא', sound: 'yit-me-khe', gloss: 'he shall be struck', note: 'Passive.' },
          { form: 'וּבַיְתֵהּ נְוָלוּ יִתְעֲבֵד', sound: 'u-vay-teh ne-va-lu yit-a-ved', gloss: 'and his house shall be made a dunghill', note: 'יִתְעֲבֵד is passive. The house is the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of יִתְנְסַח?', answer: 'אָע, a beam. The verb is passive, shall be pulled.' },
      { prompt: 'What are יִתְמְחֵא and יִתְעֲבֵד?', answer: 'Passives: he shall be struck, and it shall be made. The house is the subject of יִתְעֲבֵד.' },
    ],
  }
}

function dayThree(): CourseLesson {
  return {
    slug: 'syn-day-three',
    title: 'Day three, year six',
    aim: 'Read the date as a noun plus a cardinal.',
    practices: ['תְּלָתָה is three', 'שֵׁת is six'],
    passage: { reference: 'Ezra 6:15', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Cardinals in the date',
        body: 'יוֹם תְּלָתָה is day three. שְׁנַת שֵׁת is year six. שְׁנַת is the construct, year of. תְּלָתָה is the cardinal three, the same number as תְּלָתָא. שֵׁת is six. They are not ordinal forms. On a date the reader’s English is the third day and the sixth year. אֲדָר is Adar.',
      },
    ],
    steps: [
      {
        title: 'Day, then three',
        body: 'The noun stands first. The cardinal follows. English reads that date as the third day.',
        lines: [
          { form: 'יוֹם תְּלָתָה', sound: 'yom te-la-ta', gloss: 'day three', note: 'תְּלָתָה is the cardinal three.' },
        ],
      },
      {
        title: 'Year of six',
        body: 'שְׁנַת is construct before the cardinal. English reads year six as the sixth year.',
        lines: [
          { form: 'שְׁנַת שֵׁת', sound: 'she-nat shet', gloss: 'year six', note: 'שֵׁת is six. שְׁנַת is construct.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is תְּלָתָה, and why does the English say the third day?', answer: 'Three, the cardinal. On a date, day three is read as the third day.' },
      { prompt: 'What is שֵׁת?', answer: 'Six. שְׁנַת שֵׁת is year six, and the reader’s English is the sixth year.' },
    ],
  }
}

function scribeOfTheLaw(): CourseLesson {
  return {
    slug: 'syn-scribe-of-the-law',
    title: 'Scribe of the law',
    aim: 'Hear סָפַר דָּתָא as construct plus a determined genitive.',
    practices: ['סָפַר is construct', 'גְּמִיר is complete, and the English is Peace'],
    passage: { reference: 'Ezra 7:12', href: read('Ezra', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of the law',
        body: 'סָפַר דָּתָא is scribe of the law. סָפַר is construct. דָּתָא is emphatic, the law. דִּי שְׁמַיָּא follows, of heaven. A separate word for God is not stored between the law and heaven. גְּמִיר means complete. The reader’s English of it is Peace. It is not שְׁלָם. The reader’s English of the address is Artaxerxes, king of kings, to Ezra the priest, the scribe of the Law of the God of heaven. Peace.',
      },
    ],
    steps: [
      {
        title: 'Scribe of the law',
        body: 'The construct carries of. The law is determined by its ending.',
        lines: [
          { form: 'סָפַר דָּתָא', sound: 'sa-far da-ta', gloss: 'scribe of the law', note: 'Construct. דָּתָא is emphatic.' },
        ],
      },
      {
        title: 'Complete',
        body: 'גְּמִיר closes the greeting in the stored line. Do not read the English Peace back onto שְׁלָם. That word is not here.',
        lines: [
          { form: 'גְּמִיר', sound: 'ge-meer', gloss: 'complete', note: 'The reader’s English is Peace. Not שְׁלָם.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What relationship is סָפַר דָּתָא?', answer: 'Construct genitive: scribe of the law. The law is emphatic.' },
      { prompt: 'What is גְּמִיר, and what is the reader’s English?', answer: 'Complete. The reader’s English is Peace. It is not שְׁלָם.' },
    ],
  }
}

function letJudgmentBeDone(): CourseLesson {
  return {
    slug: 'syn-let-judgment-be-done',
    title: 'Let judgment be executed',
    aim: 'Hear לֶהֱוֵא as the finite verb and מִתְעֲבֵד as a passive participle.',
    practices: ['דִּינָה לֶהֱוֵא מִתְעֲבֵד', 'The participle is passive'],
    passage: { reference: 'Ezra 7:26', href: read('Ezra', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Shall be executed',
        body: 'דִּינָה לֶהֱוֵא מִתְעֲבֵד is judgment shall be executed. דִּינָה is the subject, judgment. לֶהֱוֵא is the finite verb, shall be. מִתְעֲבֵד is a passive participle, executed, done. The participle is not a second finite verb. The reader’s English is let judgment be strictly executed. The penalty list after מִנֵּהּ includes a word stored without vowels, so that word is not pointed here.',
      },
    ],
    steps: [
      {
        title: 'Judgment shall be',
        body: 'The subject stands first. The verb be is finite. The participle tells what shall be done.',
        lines: [
          { form: 'דִּינָה לֶהֱוֵא מִתְעֲבֵד', sound: 'dee-nah le-he-ve mit-a-ved', gloss: 'judgment shall be executed', note: 'לֶהֱוֵא is finite. מִתְעֲבֵד is a passive participle.' },
        ],
      },
      {
        title: 'From him',
        body: 'מִנֵּהּ is from him, the one on whom the judgment falls. It is not the subject. The subject remains דִּינָה.',
        lines: [
          { form: 'מִנֵּהּ', sound: 'min-neh', gloss: 'from him', note: 'Not the subject. דִּינָה is the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is מִתְעֲבֵד?', answer: 'A passive participle, executed. לֶהֱוֵא is the finite verb, shall be.' },
      { prompt: 'What is the subject?', answer: 'דִּינָה, judgment.' },
    ],
  }
}

function theseShallPerish(): CourseLesson {
  return {
    slug: 'syn-these-shall-perish',
    title: 'Under these heavens',
    aim: 'See אֵלֶּה after the noun it points to, and Aramaic in this verse.',
    practices: ['אֵלֶּה follows שְׁמַיָּא', 'אֵלֶּה is Aramaic here'],
    passage: { reference: 'Jeremiah 10:11', href: read('Jeremiah', 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'These, after heaven',
        body: 'The stored verse ends וּמִן תְּחוֹת שְׁמַיָּא אֵלֶּה, and from under these heavens. אֵלֶּה means these, and it follows the noun. It is Aramaic in this verse. The reader’s English is from under the heavens. יֵאבַדוּ, they shall perish, is the main verb earlier in the line. The English subject the gods is not a stored word here.',
      },
    ],
    steps: [
      {
        title: 'Noun, then the demonstrative',
        body: 'Same order as בַּיְתָה דְנָה. The demonstrative does not open the phrase.',
        lines: [
          { form: 'וּמִן תְּחוֹת שְׁמַיָּא אֵלֶּה', sound: 'u-min te-khot she-ma-ya el-leh', gloss: 'and from under these heavens', note: 'אֵלֶּה follows שְׁמַיָּא. It is Aramaic here.' },
        ],
      },
      {
        title: 'They shall perish',
        body: 'יֵאבַדוּ is the finite verb of the saying. מֵאַרְעָא is from the earth. The demonstrative at the end belongs with the second heavens, not with a new clause of its own.',
        lines: [
          { form: 'יֵאבַדוּ מֵאַרְעָא', sound: 'ye-ve-du me-ar-a', gloss: 'they shall perish from the earth', note: 'The main verb. אֵלֶּה is later, with שְׁמַיָּא.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does אֵלֶּה stand, and what does it mean?', answer: 'After שְׁמַיָּא. These. The phrase is under these heavens.' },
      { prompt: 'Is אֵלֶּה Aramaic in Jeremiah 10:11?', answer: 'Yes. It is part of the Aramaic verse.' },
    ],
  }
}

export const aramaicSyntaxLessons: CourseLesson[] = [
  tellTheDream(),
  theKingAnswered(),
  youShallBeMade(),
  theMysteryWasRevealed(),
  wiseMen(),
  theImageKnown(),
  youWereSeeing(),
  kingOfKings(),
  lordOfKings(),
  imageOfGold(),
  youAppointedThem(),
  theyDoNotServe(),
  theGoldImage(),
  whomWeServe(),
  walkingInTheFire(),
  thereIsNoHarm(),
  anEverlastingKingdom(),
  isThisNot(),
  iPraise(),
  theKingMadeAFeast(),
  theKingWasKilled(),
  theWritingWasSigned(),
  hePrayed(),
  foundBlameless(),
  thrones(),
  aSonOfMan(),
  wasComing(),
  dominionWasGiven(),
  thisIsACopy(),
  ifThisCity(),
  wasRead(),
  theWorkStopped(),
  theyWereHelping(),
  itIsBeingBuilt(),
  theHouseWithHe(),
  thisHouseHeDestroyed(),
  aScrollWasFound(),
  aBeamShallBePulled(),
  dayThree(),
  scribeOfTheLaw(),
  letJudgmentBeDone(),
  theseShallPerish(),
]
