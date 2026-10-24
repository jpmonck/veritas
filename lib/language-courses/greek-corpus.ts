import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('Jonah')}&chapter=${chapter}&translation=ESV`
}

function corpus(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  reference: string
  chapter: number
  noteTitle: string
  note: string
  steps: LessonStep[]
  checks: LessonCheck[]
}): CourseLesson {
  return {
    slug: spec.slug,
    title: spec.title,
    aim: spec.aim,
    practices: spec.practices,
    passage: { reference: spec.reference, href: read(spec.chapter) },
    status: 'ready',
    stageId: 'corpus',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const greekCorpusLessons: CourseLesson[] = [
  corpus({
    slug: 'corpus-one-of-amittai',
    title: 'The one of Amittai',
    aim: 'See how Jonah’s father’s name is carried by τὸν τοῦ, across the opening line.',
    practices: ['τὸν τοῦ Ἀμαθεὶ names the father', 'The same pattern in Swete and in Brenton’s Greek'],
    reference: 'Jonah 1:1',
    chapter: 1,
    noteTitle: 'The article does the work of the kinship',
    note: 'Swete prints τὸν τοῦ Ἀμαθεὶ. Brenton’s Greek prints τὸν τοῦ Ἀμαθὶ. In both, the accusative article and a second genitive article hold the father’s name. The reader’s Hebrew writes בֶן אֲמִתַּי. λέγων closes the line, a participle, where the reader has לֵאמֹר.',
    steps: [
      {
        title: 'The one of Amittai',
        body: 'τὸν agrees with Ἰωνᾶν. τοῦ puts Ἀμαθεὶ in the genitive. Swete’s accent on Ἀμαθεὶ sits on the last syllable. Brenton’s Greek uses the same two articles.',
        lines: [
          {
            form: 'τὸν τοῦ Ἀμαθεὶ',
            sound: 'ton too a-ma-THEE',
            gloss: 'the one of Amittai',
            note: 'Accusative article, then the genitive article with the name.',
          },
        ],
      },
      {
        title: 'The reader’s Hebrew',
        body: 'The pointed line in the reader is בֶן אֲמִתַּי. The Greek opening keeps the father’s name and lets the articles carry the relation.',
        lines: [
          {
            form: 'Ἰωνᾶν τὸν τοῦ Ἀμαθεὶ λέγων',
            sound: 'ee-o-NAN ton too a-ma-THEE LE-gon',
            gloss: 'Jonah, the one of Amittai, saying',
            note: 'λέγων is a participle. The reader has לֵאמֹר.',
            href: '/lexicon/G3004',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What two words carry Amittai in Swete’s opening?', answer: 'τὸν τοῦ. τὸν agrees with Jonah, and τοῦ puts Ἀμαθεὶ in the genitive.' },
      { prompt: 'What does the reader’s Hebrew write for the father’s relation?', answer: 'בֶן אֲמִתַּי.' },
      { prompt: 'Does Brenton’s Greek write the same two articles?', answer: 'Yes. τὸν τοῦ Ἀμαθὶ.' },
    ],
  }),
  corpus({
    slug: 'corpus-cry-of-her-wickedness',
    title: 'The cry of her wickedness',
    aim: 'Hear Jonah 1:2 name a cry, and hear αὐτῆς tie that cry to the city.',
    practices: ['ἡ κραυγὴ τῆς κακίας αὐτῆς', 'πρὸς μέ at the end of the clause'],
    reference: 'Jonah 1:2',
    chapter: 1,
    noteTitle: 'Her wickedness, and a cry',
    note: 'Swete prints ὅτι ἀνέβη ἡ κραυγὴ τῆς κακίας αὐτῆς πρός με. The genitive τῆς κακίας tells what the cry is a cry of, and αὐτῆς points back to the city. The reader’s Hebrew is כִּי עָלְתָה רָעָתָם לְפָנָי: their evil, and before me. Brenton’s Greek prints the same Greek clause, including κραυγή, αὐτῆς, and πρός με.',
    steps: [
      {
        title: 'A cry of wickedness',
        body: 'κραυγή is the subject of ἀνέβη. τῆς κακίας is genitive. αὐτῆς is feminine, with the city.',
        lines: [
          {
            form: 'ἡ κραυγὴ τῆς κακίας αὐτῆς',
            sound: 'hay krow-GHAY tays ka-KEE-as ow-TACE',
            gloss: 'the cry of her wickedness',
            note: 'Genitive: of her wickedness. αὐτῆς is the city.',
            href: '/lexicon/G2906',
          },
        ],
      },
      {
        title: 'To me',
        body: 'The clause ends πρός με. The reader’s Hebrew ends לְפָנָי, before me, and the evil is רָעָתָם, their evil.',
        lines: [
          {
            form: 'ἀνέβη ἡ κραυγὴ τῆς κακίας αὐτῆς πρός με',
            sound: 'a-NE-bay hay krow-GHAY tays ka-KEE-as ow-TACE pros ME',
            gloss: 'the cry of her wickedness has come up to me',
            note: 'The reader has עָלְתָה רָעָתָם לְפָנָי.',
            href: '/lexicon/G2549',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of ἀνέβη in Swete’s Jonah 1:2?', answer: 'ἡ κραυγή, the cry. τῆς κακίας tells what the cry is of.' },
      { prompt: 'Whom does αὐτῆς point to?', answer: 'The city. The cry is of her wickedness.' },
      { prompt: 'What does the reader’s Hebrew write for the evil and for “before me”?', answer: 'רָעָתָם לְפָנָי. Their evil, before me.' },
    ],
  }),
  corpus({
    slug: 'corpus-tou-infinitive',
    title: 'τοῦ with the infinitive',
    aim: 'Watch τοῦ with the infinitive carry purpose from the flight through the later chapters.',
    practices: ['τοῦ φυγεῖν in 1:3 and again in 4:2', 'τοῦ κουφισθῆναι in 1:5'],
    reference: 'Jonah 1:3',
    chapter: 1,
    noteTitle: 'Purpose, repeated',
    note: 'Swete puts purpose in the genitive article with the infinitive. Jonah 1:3 has τοῦ φυγεῖν, where the reader has לִבְרֹחַ. The same τοῦ φυγεῖν returns in 4:2, again beside לִבְרֹחַ. Jonah 1:5 has τοῦ κουφισθῆναι, where the reader has לְהָקֵל. The construction also returns at 1:13, 2:5, 3:4, 3:10, and 4:6. Machen takes τοῦ with the infinitive as purpose.',
    steps: [
      {
        title: 'To flee',
        body: 'ἀνέστη is the finite verb. τοῦ φυγεῖν tells the purpose of the rising. The reader’s Hebrew is לִבְרֹחַ.',
        lines: [
          {
            form: 'ἀνέστη Ἰωνᾶς τοῦ φυγεῖν',
            sound: 'a-NES-tay ee-o-NAS too foo-GHIN',
            gloss: 'Jonah rose to flee',
            note: 'Genitive article with the aorist infinitive.',
            href: '/lexicon/G5343',
          },
        ],
      },
      {
        title: 'The same article later',
        body: 'In 1:5 the sailors lighten the ship with τοῦ κουφισθῆναι. In 4:2 Jonah’s prayer returns to τοῦ φυγεῖν. The article is the purpose marker each time.',
        lines: [
          {
            form: 'τοῦ κουφισθῆναι',
            sound: 'too koo-fis-THAY-nahee',
            gloss: 'to be lightened',
            note: 'Jonah 1:5. The reader has לְהָקֵל.',
            href: '/lexicon/G2893',
          },
          {
            form: 'προέφθασα τοῦ φυγεῖν',
            sound: 'pro-EF-tha-sa too foo-GHIN',
            gloss: 'I hastened to flee',
            note: 'Jonah 4:2. The reader again has לִבְרֹחַ.',
            href: '/lexicon/G5343',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τοῦ φυγεῖν do in Jonah 1:3?', answer: 'It marks purpose: he rose to flee. The reader’s Hebrew is לִבְרֹחַ.' },
      { prompt: 'Where does τοῦ φυγεῖν return?', answer: 'Jonah 4:2, προέφθασα τοῦ φυγεῖν.' },
      { prompt: 'Where does Swete print τοῦ with the infinitive of lightening?', answer: 'Jonah 1:5, τοῦ κουφισθῆναι. The reader has לְהָקֵל.' },
    ],
  }),
  corpus({
    slug: 'corpus-ship-in-danger',
    title: 'The ship was in danger',
    aim: 'Read Jonah 1:4 as the ship in danger of being broken up.',
    practices: ['ἐκινδύνευεν συντριβῆναι', 'The reader’s חִשְּׁבָה'],
    reference: 'Jonah 1:4',
    chapter: 1,
    noteTitle: 'Danger, and an infinitive',
    note: 'Swete prints καὶ τὸ πλοῖον ἐκινδύνευεν συντριβῆναι. The imperfect ἐκινδύνευεν is the ship’s verb, and συντριβῆναι is the infinitive of what it was in danger of. The reader’s Hebrew is וְהָאֳנִיָּה חִשְּׁבָה לְהִשָּׁבֵר: the ship thought to be broken.',
    steps: [
      {
        title: 'The ship was in danger',
        body: 'ἐκινδύνευεν is imperfect: the danger was going on. συντριβῆναι is aorist passive infinitive, to be broken up.',
        lines: [
          {
            form: 'τὸ πλοῖον ἐκινδύνευεν συντριβῆναι',
            sound: 'to PLOY-on e-kin-DOO-nyoo-en soon-tree-BAY-nahee',
            gloss: 'the ship was in danger of being broken up',
            note: 'Imperfect, then the infinitive.',
            href: '/lexicon/G2793',
          },
        ],
      },
      {
        title: 'The reader’s verb',
        body: 'The pointed Hebrew gives the ship the verb חִשְּׁבָה, she thought, and then לְהִשָּׁבֵר, to be broken.',
        lines: [
          {
            form: 'συντριβῆναι',
            sound: 'soon-tree-BAY-nahee',
            gloss: 'to be broken up',
            note: 'The reader has לְהִשָּׁבֵר after חִשְּׁבָה.',
            href: '/lexicon/G4937',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the ship’s finite verb in Swete’s Jonah 1:4?', answer: 'ἐκινδύνευεν, imperfect: it was in danger.' },
      { prompt: 'What is συντριβῆναι?', answer: 'The aorist passive infinitive: to be broken up.' },
      { prompt: 'What verb does the reader give the ship?', answer: 'חִשְּׁבָה, she thought, with לְהִשָּׁבֵר.' },
    ],
  }),
  corpus({
    slug: 'corpus-you-are-snoring',
    title: 'Why are you snoring?',
    aim: 'Hear the captain’s question as ῥέγχεις, with the pronoun σύ written.',
    practices: ['Τί σὺ ῥέγχεις', 'The reader’s מַה נִרְדָּם'],
    reference: 'Jonah 1:6',
    chapter: 1,
    noteTitle: 'The question he is asked',
    note: 'Swete prints Τί σὺ ῥέγχεις. ῥέγχεις is present: you are snoring. σύ is written. The line before it is ἐκάθευδεν καὶ ἔρεγχεν, he was sleeping and snoring. The reader’s question is מַה נִרְדָּם, the line the Hebrew lesson learned as What do you mean, you sleeper? The sleep-word there is the root of וַיֵּרָדַם in 1:5. Brenton’s Greek prints τί σὺ ῥέγχεις as well.',
    steps: [
      {
        title: 'You are snoring',
        body: 'The accent of ῥέγχεις is on the first syllable. The rough breathing on rho gives the h. σύ makes the “you” its own word.',
        lines: [
          {
            form: 'Τί σὺ ῥέγχεις',
            sound: 'TEE soo HRENG-khice',
            gloss: 'Why are you snoring?',
            note: 'Present. The pronoun is written.',
          },
        ],
      },
      {
        title: 'Sleeping and snoring',
        body: 'Jonah 1:5 already has both imperfects, ἐκάθευδεν καὶ ἔρεγχεν. The question in 1:6 picks up the second of them. The reader’s 1:5 ends וַיִּשְׁכַּב וַיֵּרָדַם.',
        lines: [
          {
            form: 'ἐκάθευδεν καὶ ἔρεγχεν',
            sound: 'e-KA-thyoo-den kahee E-reng-khen',
            gloss: 'he was sleeping and snoring',
            note: 'Jonah 1:5. The reader has וַיִּשְׁכַּב וַיֵּרָדַם.',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ῥέγχεις mean in the captain’s question?', answer: 'You are snoring. Present. Swete prints Τί σὺ ῥέγχεις.' },
      { prompt: 'What is the reader’s question?', answer: 'מַה נִרְדָּם. What do you mean, you sleeper?' },
      { prompt: 'Which two imperfects in 1:5 does the question take up?', answer: 'ἐκάθευδεν καὶ ἔρεγχεν. He was sleeping and snoring.' },
    ],
  }),
  corpus({
    slug: 'corpus-servant-of-the-lord',
    title: 'A servant of the Lord',
    aim: 'Read Jonah’s name for himself as δοῦλος Κυρίου.',
    practices: ['Δοῦλος Κυρίου ἐγώ εἰμι', 'The reader’s עִבְרִי אָנֹכִי'],
    reference: 'Jonah 1:9',
    chapter: 1,
    noteTitle: 'The name he gives',
    note: 'Swete prints Δοῦλος Κυρίου ἐγώ εἰμι. δοῦλος is a predicate noun, and Κυρίου is genitive. Thayer takes δοῦλος as a slave. Brenton’s Greek prints δοῦλος Κυρίου εἰμὶ ἐγώ: the same noun, with εἰμί before ἐγώ. The reader’s Hebrew is עִבְרִי אָנֹכִי.',
    steps: [
      {
        title: 'I am a servant of the Lord',
        body: 'ἐγώ is written, so the “I” is stressed. εἰμι is the verb. Κυρίου tells whose servant.',
        lines: [
          {
            form: 'Δοῦλος Κυρίου ἐγώ εἰμι',
            sound: 'DOO-los koo-REE-oo e-GO ee-MEE',
            gloss: 'I am a servant of the Lord',
            note: 'Predicate noun. Genitive Κυρίου.',
            href: '/lexicon/G1401',
          },
        ],
      },
      {
        title: 'The reader’s name for him',
        body: 'The pointed Hebrew is עִבְרִי אָנֹכִי. Brenton’s Greek keeps δοῦλος Κυρίου and places εἰμί before ἐγώ.',
        lines: [
          {
            form: 'δοῦλος Κυρίου',
            sound: 'DOO-los koo-REE-oo',
            gloss: 'a servant of the Lord',
            note: 'The noun in both editions. The reader has עִבְרִי.',
            href: '/lexicon/G1401',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun does Swete give Jonah in 1:9?', answer: 'δοῦλος. Δοῦλος Κυρίου ἐγώ εἰμι. Thayer takes δοῦλος as a slave.' },
      { prompt: 'What does the reader’s Hebrew give him?', answer: 'עִבְרִי אָנֹכִי.' },
      { prompt: 'What noun does Brenton’s Greek print?', answer: 'δοῦλος Κυρίου. εἰμί stands before ἐγώ.' },
    ],
  }),
  corpus({
    slug: 'corpus-two-shapes-of-fear',
    title: 'Two shapes of the fear',
    aim: 'Keep the accusative φόβον μέγαν in 1:10 apart from the dative φόβῳ μεγάλῳ in 1:16.',
    practices: ['1:10, accusative φόβον μέγαν', '1:16, dative φόβῳ μεγάλῳ τὸν κύριον'],
    reference: 'Jonah 1:10',
    chapter: 1,
    noteTitle: 'The fear changes case',
    note: 'The reader uses יִרְאָה גְדוֹלָה in both verses. In 1:16 it adds אֶת יְהוָה. Swete prints φόβον μέγαν in 1:10, an accusative, the fear they feared. In 1:16 Swete prints φόβῳ μεγάλῳ τὸν κύριον: the fear is dative, and τὸν κύριον is the object. Brenton’s Greek prints both of those shapes.',
    steps: [
      {
        title: 'A great fear',
        body: 'Jonah 1:10. φόβον μέγαν is accusative, beside ἐφοβήθησαν. The men are the subject. The reader has יִרְאָה גְדוֹלָה.',
        lines: [
          {
            form: 'ἐφοβήθησαν οἱ ἄνδρες φόβον μέγαν',
            sound: 'e-fo-BAY-thay-san hoy AN-dres FO-bon ME-gan',
            gloss: 'the men feared a great fear',
            note: 'Accusative of the fear.',
            href: '/lexicon/G5401',
          },
        ],
      },
      {
        title: 'They feared the Lord',
        body: 'Jonah 1:16. φόβῳ μεγάλῳ is dative. τὸν κύριον is accusative, the one they feared. The reader has יִרְאָה גְדוֹלָה אֶת יְהוָה.',
        lines: [
          {
            form: 'ἐφοβήθησαν οἱ ἄνδρες φόβῳ μεγάλῳ τὸν κύριον',
            sound: 'e-fo-BAY-thay-san hoy AN-dres FO-bo me-GA-lo ton KOO-ree-on',
            gloss: 'the men feared the Lord with a great fear',
            note: 'Dative of the fear. Accusative τὸν κύριον.',
            href: '/lexicon/G5399',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is φόβον in Jonah 1:10?', answer: 'Accusative. φόβον μέγαν, a great fear.' },
      { prompt: 'What case is φόβῳ in Jonah 1:16, and who is the object?', answer: 'Dative. τὸν κύριον is the object.' },
      { prompt: 'What phrase does the reader use in both verses?', answer: 'יִרְאָה גְדוֹלָה. Verse 16 adds אֶת יְהוָה.' },
    ],
  }),
  corpus({
    slug: 'corpus-the-sea-raises',
    title: 'The sea raises a wave',
    aim: 'Follow ἐξεγείρω from the active in 1:11 to the middle in 1:13.',
    practices: ['1:11 ἐξήγειρεν μᾶλλον κλύδωνα', '1:13 ἐξηγείρετο μᾶλλον'],
    reference: 'Jonah 1:11',
    chapter: 1,
    noteTitle: 'Active, then middle',
    note: 'In Jonah 1:11 Swete prints ἡ θάλασσα ἐπορεύετο καὶ ἐξήγειρεν μᾶλλον κλύδωνα. The sea is the subject, and κλύδωνα is the object it was raising. In 1:13 the same verb is middle: ἐξηγείρετο μᾶλλον. The reader’s Hebrew in both verses is הוֹלֵךְ וְסֹעֵר, going and storming, with the storm as a describing word. Brenton’s Greek prints the active in 1:11 and the middle in 1:13.',
    steps: [
      {
        title: 'It was raising a wave',
        body: 'ἐξήγειρεν is imperfect active. μᾶλλον κλύδωνα is what the sea was raising, a greater wave.',
        lines: [
          {
            form: 'ἐξήγειρεν μᾶλλον κλύδωνα',
            sound: 'ex-AY-ghee-ren MAL-lon KLOO-do-na',
            gloss: 'it was raising a greater wave',
            note: 'Active. κλύδωνα is the object.',
            href: '/lexicon/G1825',
          },
        ],
      },
      {
        title: 'It was being raised',
        body: 'Jonah 1:13. ἐξηγείρετο is imperfect middle. The wave-raising is now in the middle, and ἐπ᾽ αὐτούς names whom it was against.',
        lines: [
          {
            form: 'ἐξηγείρετο μᾶλλον',
            sound: 'ex-ay-GHEE-re-to MAL-lon',
            gloss: 'it was rising the more',
            note: 'Middle. Jonah 1:13.',
            href: '/lexicon/G1825',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of ἐξήγειρεν in Jonah 1:11?', answer: 'κλύδωνα. A wave. μᾶλλον κλύδωνα, a greater wave.' },
      { prompt: 'What voice is ἐξηγείρετο in Jonah 1:13?', answer: 'Middle. Imperfect.' },
      { prompt: 'What describing words does the reader use for the sea in both verses?', answer: 'הוֹלֵךְ וְסֹעֵר. Going and storming.' },
    ],
  }),
  corpus({
    slug: 'corpus-will-and-deed',
    title: 'The will and the deed',
    aim: 'Hear ἐβούλου as imperfect and πεποίηκας as perfect in the sailors’ last clause.',
    practices: ['Imperfect ἐβούλου', 'Perfect πεποίηκας'],
    reference: 'Jonah 1:14',
    chapter: 1,
    noteTitle: 'Wishing, and what stands done',
    note: 'Swete prints ὃν τρόπον ἐβούλου πεποίηκας. ὃν τρόπον is “in the manner.” ἐβούλου is imperfect of βούλομαι: you were willing. πεποίηκας is perfect of ποιέω: you have done. The reader’s Hebrew is כַּאֲשֶׁר חָפַצְתָּ עָשִׂיתָ, two completed verbs side by side. Brenton’s Greek prints ἐβούλου, πεποίηκας as well.',
    steps: [
      {
        title: 'You were willing',
        body: 'ἐβούλου is second person singular, imperfect, middle in form. The willing is drawn out as something that was going on.',
        lines: [
          {
            form: 'ὃν τρόπον ἐβούλου',
            sound: 'hon TRO-pon e-BOO-loo',
            gloss: 'in the manner you were willing',
            note: 'Imperfect.',
            href: '/lexicon/G1014',
          },
        ],
      },
      {
        title: 'You have done',
        body: 'πεποίηκας is perfect. The deed stands complete. The reader has חָפַצְתָּ עָשִׂיתָ.',
        lines: [
          {
            form: 'πεποίηκας',
            sound: 'pe-POY-ay-kas',
            gloss: 'you have done',
            note: 'Perfect. The reader has עָשִׂיתָ.',
            href: '/lexicon/G4160',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐβούλου?', answer: 'Imperfect. You were willing.' },
      { prompt: 'What tense is πεποίηκας?', answer: 'Perfect. You have done.' },
      { prompt: 'What two verbs does the reader write?', answer: 'חָפַצְתָּ עָשִׂיתָ. As you were pleased, you did.' },
    ],
  }),
  corpus({
    slug: 'corpus-cast-out',
    title: 'Cast out',
    aim: 'Watch ἐκβάλλω do the sailors’ act in 1:15 and the monster’s act in 2:11.',
    practices: ['1:15 ἐξέβαλον', '2:11 ἐξέβαλεν'],
    reference: 'Jonah 1:15',
    chapter: 1,
    noteTitle: 'One Greek verb, two Hebrew verbs',
    note: 'Swete uses ἐκβάλλω for both throwings. Jonah 1:15 is ἐξέβαλον αὐτόν, the sailors cast him out, where the reader has וַיְטִלֻהוּ. Jonah 2:11 is ἐξέβαλεν τὸν Ἰωνᾶν, the monster cast Jonah out, where the reader has וַיָּקֵא, it vomited. Brenton’s Greek prints ἐξέβαλον in 1:15 and ἐξέβαλε in 2:11.',
    steps: [
      {
        title: 'The sailors',
        body: 'ἐξέβαλον is aorist. αὐτόν is Jonah. The reader’s verb is וַיְטִלֻהוּ, they hurled him.',
        lines: [
          {
            form: 'ἐξέβαλον αὐτὸν εἰς τὴν θάλασσαν',
            sound: 'ex-E-ba-lon ow-TON ice tayn THA-las-san',
            gloss: 'they cast him out into the sea',
            note: 'Jonah 1:15. The reader has וַיְטִלֻהוּ.',
            href: '/lexicon/G1544',
          },
        ],
      },
      {
        title: 'The monster',
        body: 'Jonah 2:11 uses the same verb, now singular. The reader’s verb is וַיָּקֵא.',
        lines: [
          {
            form: 'ἐξέβαλεν τὸν Ἰωνᾶν ἐπὶ τὴν ξηράν',
            sound: 'ex-E-ba-len ton ee-o-NAN e-PEE tayn xay-RAN',
            gloss: 'it cast Jonah out onto the dry land',
            note: 'Jonah 2:11. The reader has וַיָּקֵא.',
            href: '/lexicon/G1544',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What verb does Swete use for the sailors in 1:15?', answer: 'ἐξέβαλον. They cast him out.' },
      { prompt: 'What verb does Swete use for the monster in 2:11?', answer: 'ἐξέβαλεν. The same verb, singular.' },
      { prompt: 'What two verbs does the reader use?', answer: 'וַיְטִלֻהוּ in 1:15, and וַיָּקֵא in 2:11.' },
    ],
  }),
  corpus({
    slug: 'corpus-commanded-in-the-dative',
    title: 'Commanded, in the dative',
    aim: 'See προστάσσω take a dative each time the Lord appoints the fish, the plant, the worm, and the wind.',
    practices: ['2:1 κήτει μεγάλῳ', '4:6 κολοκύνθῃ, 4:7 σκώληκι, 4:8 πνεύματι'],
    reference: 'Jonah 2:1 (LXX; English 1:17)',
    chapter: 1,
    noteTitle: 'The dative of what is commanded',
    note: 'Swete’s verb for these appointments is προστάσσω, and the thing appointed is dative. Jonah 2:1 is προσέταξεν Κύριος κήτει μεγάλῳ καταπιεῖν. Jonah 4:6 is κολοκύνθῃ, 4:7 is σκώληκι, and 4:8 is πνεύματι. The reader’s verb is וַיְמַן, and the thing appointed is the object: דָּג, קִיקָיוֹן, תּוֹלַעַת, רוּחַ. Brenton’s Greek prints the same datives with προστάσσω. The reader link opens ESV Jonah 1, where the ESV prints the fish at 1:17.',
    steps: [
      {
        title: 'He commanded the monster',
        body: 'κήτει is dative. καταπιεῖν is the infinitive of what it was commanded to do. The reader has וַיְמַן יְהוָה דָּג גָּדוֹל לִבְלֹעַ.',
        lines: [
          {
            form: 'προσέταξεν Κύριος κήτει μεγάλῳ καταπιεῖν',
            sound: 'pro-SE-tax-en KOO-ree-os KAY-tee me-GA-lo ka-ta-pee-IN',
            gloss: 'the Lord commanded a great monster to swallow',
            note: 'Dative κήτει. Infinitive καταπιεῖν.',
            href: '/lexicon/G4367',
          },
        ],
      },
      {
        title: 'The same dative later',
        body: 'Chapter 4 repeats the verb and the dative: a gourd, a worm, a wind. κολοκύνθη has no entry in this lexicon.',
        lines: [
          {
            form: 'προσέταξεν Κύριος ὁ θεὸς κολοκύνθῃ',
            sound: 'pro-SE-tax-en KOO-ree-os ho the-OS ko-lo-KOON-thay',
            gloss: 'the Lord God commanded a gourd',
            note: 'Jonah 4:6. Dative. The reader has קִיקָיוֹן.',
            href: '/lexicon/G4367',
          },
          {
            form: 'προσέταξεν ὁ θεὸς σκώληκι',
            sound: 'pro-SE-tax-en ho the-OS SKO-lay-kee',
            gloss: 'God commanded a worm',
            note: 'Jonah 4:7. The reader has תּוֹלַעַת.',
            href: '/lexicon/G4663',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is κήτει in Jonah 2:1?', answer: 'Dative. προσέταξεν takes the monster in the dative.' },
      { prompt: 'Which three datives does chapter 4 use with the same verb?', answer: 'κολοκύνθῃ, σκώληκι, and πνεύματι.' },
      { prompt: 'What verb does the reader use for these appointments?', answer: 'וַיְמַן. The thing appointed is the object.' },
    ],
  }),
  corpus({
    slug: 'corpus-sea-monster',
    title: 'One word for the monster',
    aim: 'Keep κῆτος through Jonah 2:1, 2:2, and 2:11.',
    practices: ['κήτει and τοῦ κήτους', 'The reader’s דָּג and then הַדָּגָה'],
    reference: 'Jonah 2:2 (LXX; English 2:1)',
    chapter: 2,
    noteTitle: 'The noun stays',
    note: 'Swete uses κῆτος three times in the chapter: κήτει in 2:1, τοῦ κήτους in 2:1 and 2:2, and τῷ κήτει in 2:11. The lexicon calls κῆτος a huge fish. The reader’s 2:1 is דָּג, masculine, and the reader’s 2:2 is הַדָּגָה, feminine. Brenton’s Greek keeps κῆτος in the same three verses.',
    steps: [
      {
        title: 'In the belly of the monster',
        body: 'τοῦ κήτους is genitive after κοιλίας. The phrase is in 2:1 and again in 2:2.',
        lines: [
          {
            form: 'ἐν τῇ κοιλίᾳ τοῦ κήτους',
            sound: 'en tay koy-LEE-a too KAY-tooce',
            gloss: 'in the belly of the monster',
            note: 'Genitive. The reader’s 2:1 has בִּמְעֵי הַדָּג.',
            href: '/lexicon/G2785',
          },
        ],
      },
      {
        title: 'The reader changes the word',
        body: 'Jonah 2:2 in the reader is מִמְּעֵי הַדָּגָה. Swete still prints τοῦ κήτους.',
        lines: [
          {
            form: 'ἐκ τῆς κοιλίας τοῦ κήτους',
            sound: 'ek tays koy-LEE-as too KAY-tooce',
            gloss: 'out of the belly of the monster',
            note: 'Jonah 2:2. The reader has הַדָּגָה.',
            href: '/lexicon/G2836',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun does Swete use in 2:1, 2:2, and 2:11?', answer: 'κῆτος. The lexicon calls it a huge fish.' },
      { prompt: 'What does the reader write in 2:1, and what in 2:2?', answer: 'דָּג in 2:1, and הַדָּגָה in 2:2.' },
      { prompt: 'What case is τοῦ κήτους after κοιλίας?', answer: 'Genitive.' },
    ],
  }),
  corpus({
    slug: 'corpus-let-it-come-up',
    title: 'Let it come up',
    aim: 'Hear ἀναβήτω as a third-person wish, with φθορά as its subject.',
    practices: ['ἀναβήτω, aorist imperative', 'φθορὰ ζωῆς μου as the subject'],
    reference: 'Jonah 2:7 (LXX; English 2:6)',
    chapter: 2,
    noteTitle: 'A wish, in the third person',
    note: 'Swete prints καὶ ἀναβήτω φθορὰ ζωῆς μου. ἀναβήτω is aorist imperative, third person: let it come up. The subject is φθορὰ ζωῆς μου, the decay of my life. The reader’s Hebrew is וַתַּעַל מִשַּׁחַת חַיַּי, you brought up my life from the pit. Brenton’s Greek prints ἀναβήτω φθορὰ ζωῆς μου as well.',
    steps: [
      {
        title: 'Let decay come up',
        body: 'The ending -τω is the third-person imperative. φθορά is nominative, the subject of the wish. ζωῆς is genitive.',
        lines: [
          {
            form: 'ἀναβήτω φθορὰ ζωῆς μου',
            sound: 'a-na-BAY-to ftho-RA dzo-ACE moo',
            gloss: 'let the decay of my life come up',
            note: 'Aorist imperative, third person.',
            href: '/lexicon/G305',
          },
        ],
      },
      {
        title: 'The reader’s line',
        body: 'The pointed Hebrew has you as the one who acts: וַתַּעַל. The life is חַיַּי, and the place is מִשַּׁחַת, from the pit.',
        lines: [
          {
            form: 'φθορὰ ζωῆς μου',
            sound: 'ftho-RA dzo-ACE moo',
            gloss: 'the decay of my life',
            note: 'Subject of ἀναβήτω. The reader has מִשַּׁחַת חַיַּי.',
            href: '/lexicon/G5356',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is ἀναβήτω?', answer: 'Aorist imperative, third person. Let it come up.' },
      { prompt: 'What is the subject?', answer: 'φθορὰ ζωῆς μου. The decay of my life.' },
      { prompt: 'What does the reader write?', answer: 'וַתַּעַל מִשַּׁחַת חַיַּי. You brought up my life from the pit.' },
    ],
  }),
  corpus({
    slug: 'corpus-may-my-prayer-come',
    title: 'May my prayer come',
    aim: 'Hear ἔλθοι as an optative of wish in Jonah 2:8.',
    practices: ['ἔλθοι, aorist optative', 'Swete’s noun εὐχή'],
    reference: 'Jonah 2:8 (LXX; English 2:7)',
    chapter: 2,
    noteTitle: 'A wish for the prayer',
    note: 'Swete prints καὶ ἔλθοι πρὸς σὲ ἡ εὐχή μου. ἔλθοι is aorist optative: may it come. ἡ εὐχή μου is the subject. Smyth takes an optative used this way as a wish. The reader’s Hebrew is וַתָּבוֹא אֵלֶיךָ תְּפִלָּתִי, and my prayer came to you. Brenton’s Greek also prints ἔλθοι.',
    steps: [
      {
        title: 'May it come',
        body: 'ἔλθοι is the wish. πρός σε names the one the prayer would reach. Swete’s subject is ἡ εὐχή μου.',
        lines: [
          {
            form: 'ἔλθοι πρὸς σὲ ἡ εὐχή μου',
            sound: 'EL-thoy pros SE hay yoo-KHAY moo',
            gloss: 'may my prayer come to you',
            note: 'Aorist optative.',
            href: '/lexicon/G2064',
          },
        ],
      },
      {
        title: 'The reader’s arrival',
        body: 'The pointed line is וַתָּבוֹא אֵלֶיךָ תְּפִלָּתִי. The prayer’s coming is told as what happened.',
        lines: [
          {
            form: 'ἡ εὐχή μου',
            sound: 'hay yoo-KHAY moo',
            gloss: 'my prayer',
            note: 'Swete’s noun. The reader has תְּפִלָּתִי.',
            href: '/lexicon/G2171',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is ἔλθοι?', answer: 'Optative. A wish: may it come. Smyth takes this optative as a wish.' },
      { prompt: 'What noun does Swete use for the prayer?', answer: 'εὐχή. ἡ εὐχή μου.' },
      { prompt: 'What does the reader write for the prayer’s coming?', answer: 'וַתָּבוֹא אֵלֶיךָ תְּפִלָּתִי. My prayer came to you.' },
    ],
  }),
  corpus({
    slug: 'corpus-copies-at-the-fish',
    title: 'What the copies add',
    aim: 'See the one difference at Jonah 2:11 between Swete and Brenton’s Greek.',
    practices: ['Swete: προσετάγη τῷ κήτει', 'Brenton: προσετάγη ἀπὸ Κυρίου τῷ κήτει'],
    reference: 'Jonah 2:11 (LXX; English 2:10)',
    chapter: 2,
    noteTitle: 'The Lord named, or left unnamed',
    note: 'Both editions print the passive προσετάγη, it was commanded, with τῷ κήτει in the dative. Swete prints Καὶ προσετάγη τῷ κήτει. Brenton’s Greek prints Καὶ προσετάγη ἀπὸ Κυρίου τῷ κήτει. ἀπό with the genitive names the Lord as the one from whom the command came. Swete’s 2:11 leaves that name unwritten. Both then cast Jonah onto the dry land.',
    steps: [
      {
        title: 'Swete',
        body: 'The passive has no agent written beside it. τῷ κήτει is the dative, the one who received the command.',
        lines: [
          {
            form: 'Καὶ προσετάγη τῷ κήτει',
            sound: 'kahee pro-se-TA-ghay to KAY-tee',
            gloss: 'And it was commanded to the monster',
            note: 'Swete. Passive, dative, no agent.',
            href: '/lexicon/G4367',
          },
        ],
      },
      {
        title: 'Brenton’s Greek',
        body: 'The same passive and the same dative. ἀπὸ Κυρίου is the addition.',
        lines: [
          {
            form: 'Καὶ προσετάγη ἀπὸ Κυρίου τῷ κήτει',
            sound: 'kahee pro-se-TA-ghay a-PO koo-REE-oo to KAY-tee',
            gloss: 'And it was commanded by the Lord to the monster',
            note: 'Brenton’s Greek. ἀπό with the genitive.',
            href: '/lexicon/G2962',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What do both editions print as the verb of Jonah 2:11?', answer: 'προσετάγη. Passive: it was commanded. τῷ κήτει is dative.' },
      { prompt: 'What does Brenton’s Greek add?', answer: 'ἀπὸ Κυρίου. From the Lord.' },
      { prompt: 'What does Swete leave unwritten in this verse?', answer: 'The Lord’s name as the agent. Swete prints Καὶ προσετάγη τῷ κήτει.' },
    ],
  }),
  corpus({
    slug: 'corpus-former-proclamation',
    title: 'The former proclamation',
    aim: 'Read τὸ ἔμπροσθεν with the aorist ἐλάλησα in the second sending.',
    practices: ['τὸ κήρυγμα τὸ ἔμπροσθεν', 'ὃ ἐγὼ ἐλάλησα, aorist'],
    reference: 'Jonah 3:2',
    chapter: 3,
    noteTitle: 'Already spoken',
    note: 'Swete prints κατὰ τὸ κήρυγμα τὸ ἔμπροσθεν ὃ ἐγὼ ἐλάλησα πρὸς σέ. The second τό puts ἔμπροσθεν with κήρυγμα: the former proclamation. ἐλάλησα is aorist, inside the relative ὅ. The reader’s Hebrew is אֶת הַקְּרִיאָה אֲשֶׁר אָנֹכִי דֹּבֵר אֵלֶיךָ: the proclamation which I am speaking to you. דֹּבֵר is a describing word, present in force. Brenton’s Greek prints τὸ κήρυγμα τὸ ἔμπροσθεν, ὃ ἐγὼ ἐλάλησα as well.',
    steps: [
      {
        title: 'The former proclamation',
        body: 'κατά takes the accusative τὸ κήρυγμα. The second article τὸ attaches ἔμπροσθεν to that noun.',
        lines: [
          {
            form: 'κατὰ τὸ κήρυγμα τὸ ἔμπροσθεν',
            sound: 'ka-TA to KAY-roog-ma to EM-pros-then',
            gloss: 'according to the former proclamation',
            note: 'Second article: the former one.',
            href: '/lexicon/G2782',
          },
        ],
      },
      {
        title: 'Which I spoke',
        body: 'ἐλάλησα sits inside ὅ. It is aorist: I spoke. The reader has אָנֹכִי דֹּבֵר, I am speaking.',
        lines: [
          {
            form: 'ὃ ἐγὼ ἐλάλησα πρὸς σέ',
            sound: 'ho e-GO e-LA-lay-sa pros SE',
            gloss: 'which I spoke to you',
            note: 'Aorist, inside the relative.',
            href: '/lexicon/G2980',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the second τό do in τὸ κήρυγμα τὸ ἔμπροσθεν?', answer: 'It attaches ἔμπροσθεν to κήρυγμα. The former proclamation.' },
      { prompt: 'What tense is ἐλάλησα, and where does it sit?', answer: 'Aorist. Inside ὅ.' },
      { prompt: 'What does the reader write for the speaking?', answer: 'אָנֹכִי דֹּבֵר. I am speaking. The noun is הַקְּרִיאָה.' },
    ],
  }),
  corpus({
    slug: 'corpus-three-days',
    title: 'Three days',
    aim: 'Read the announcement as τρεῖς ἡμέραι and a future passive.',
    practices: ['Ἔτι τρεῖς ἡμέραι', 'καταστραφήσεται, future passive'],
    reference: 'Jonah 3:4',
    chapter: 3,
    noteTitle: 'The countdown Swete prints',
    note: 'Swete prints Ἔτι τρεῖς ἡμέραι καὶ Νινευὴ καταστραφήσεται. τρεῖς ἡμέραι is nominative: three days. καταστραφήσεται is future passive: Nineveh will be overthrown. Brenton’s Greek prints ἔτι τρεῖς ἡμέραι, καὶ Νινευὴ καταστραφήσεται. The reader’s Hebrew is עוֹד אַרְבָּעִים יוֹם וְנִינְוֵה נֶהְפָּכֶת: yet forty days, and Nineveh is overthrown, with נֶהְפָּכֶת a describing word.',
    steps: [
      {
        title: 'Yet three days',
        body: 'ἡμέραι is nominative plural, with τρεῖς. ἔτι stands first.',
        lines: [
          {
            form: 'Ἔτι τρεῖς ἡμέραι',
            sound: 'E-tee trice hay-ME-rahee',
            gloss: 'yet three days',
            note: 'Nominative. Brenton’s Greek prints τρεῖς ἡμέραι as well.',
            href: '/lexicon/G5140',
          },
        ],
      },
      {
        title: 'Nineveh will be overthrown',
        body: 'καταστραφήσεται is future passive. Νινευή is the subject. The reader has נֶהְפָּכֶת.',
        lines: [
          {
            form: 'Νινευὴ καταστραφήσεται',
            sound: 'nee-nyoo-AY ka-ta-stra-FAY-se-tahee',
            gloss: 'Nineveh will be overthrown',
            note: 'Future passive. The reader has אַרְבָּעִים יוֹם and נֶהְפָּכֶת.',
            href: '/lexicon/G2690',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How many days does Swete print, and what case is ἡμέραι?', answer: 'Three. τρεῖς ἡμέραι, nominative. Brenton’s Greek prints three as well.' },
      { prompt: 'What tense and voice is καταστραφήσεται?', answer: 'Future passive. Nineveh will be overthrown.' },
      { prompt: 'What does the reader write for the number and the overthrow?', answer: 'אַרְבָּעִים יוֹם, forty days, and נֶהְפָּכֶת.' },
    ],
  }),
  corpus({
    slug: 'corpus-decree-becomes-report',
    title: 'The decree becomes a report',
    aim: 'Read Jonah 3:8 as aorist indicatives of what the people did.',
    practices: ['περιεβάλοντο, aorist', 'ἀπέστρεψαν, aorist'],
    reference: 'Jonah 3:8',
    chapter: 3,
    noteTitle: 'What they did',
    note: 'Swete’s Jonah 3:8 prints περιεβάλοντο and ἀνεβόησαν and ἀπέστρεψαν, three aorists: they put on sackcloth, they cried out, they turned. The reader’s 3:8 is still the decree: וְיִתְכַּסּוּ, וְיִקְרְאוּ, וְיָשֻׁבוּ, let them cover themselves, let them call, let them turn.',
    steps: [
      {
        title: 'They put on sackcloth',
        body: 'περιεβάλοντο is aorist middle. The sackcloth is the accusative σάκκους. The reader has וְיִתְכַּסּוּ שַׂקִּים.',
        lines: [
          {
            form: 'περιεβάλοντο σάκκους',
            sound: 'pe-ree-e-BA-lon-to SAK-kooce',
            gloss: 'they put on sackcloth',
            note: 'Aorist. Swete.',
            href: '/lexicon/G4526',
          },
        ],
      },
      {
        title: 'They turned',
        body: 'ἀπέστρεψαν is aorist. ἕκαστος is the subject inside that clause. The reader has וְיָשֻׁבוּ.',
        lines: [
          {
            form: 'ἀπέστρεψαν ἕκαστος ἀπὸ τῆς ὁδοῦ αὐτοῦ τῆς πονηρᾶς',
            sound: 'a-PE-streps-an HEK-as-tos a-PO tays ho-DOO ow-TOO tays po-nay-RAS',
            gloss: 'they turned, each from his evil way',
            note: 'Aorist. The reader has וְיָשֻׁבוּ אִישׁ מִדַּרְכּוֹ הָרָעָה.',
            href: '/lexicon/G654',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense does Swete use for περιεβάλοντο and ἀπέστρεψαν?', answer: 'Aorist. They put on sackcloth, and they turned.' },
      { prompt: 'What does the reader’s 3:8 ask the people to do?', answer: 'וְיִתְכַּסּוּ and וְיָשֻׁבוּ. Let them cover themselves, and let them turn.' },
      { prompt: 'What is the third aorist in Swete’s Jonah 3:8, with the crying?', answer: 'ἀνεβόησαν. They cried out. With περιεβάλοντο and ἀπέστρεψαν, the verse tells what they did.' },
    ],
  }),
  corpus({
    slug: 'corpus-he-relents',
    title: 'He relents',
    aim: 'Follow μετανοέω through a future, an aorist, and a participle.',
    practices: ['3:9 μετανοήσει inside εἰ', '3:10 μετενόησεν, and 4:2 μετανοῶν'],
    reference: 'Jonah 3:10',
    chapter: 3,
    noteTitle: 'Three shapes, one verb',
    note: 'Swete uses μετανοέω three times at the close of the book. Jonah 3:9 has the future μετανοήσει inside εἰ: if God will relent. Jonah 3:10 has the aorist μετενόησεν: God relented. Jonah 4:2 has the present participle μετανοῶν in the confession. Thayer takes μετανοέω as to change one’s mind. The reader uses נחם in all three places: וְנִחַם, וַיִּנָּחֶם, and וְנִחָם. Brenton’s Greek prints the same three forms.',
    steps: [
      {
        title: 'If he will relent',
        body: 'The future sits inside εἰ. The king’s question is τίς οἶδεν. The reader’s 3:9 is מִי יוֹדֵעַ יָשׁוּב וְנִחַם.',
        lines: [
          {
            form: 'εἰ μετανοήσει ὁ θεός',
            sound: 'ee me-ta-no-AY-see ho the-OS',
            gloss: 'if God will relent',
            note: 'Future, inside εἰ. Jonah 3:9.',
            href: '/lexicon/G3340',
          },
        ],
      },
      {
        title: 'He relented, and the one who relents',
        body: 'The narrator’s verb in 3:10 is aorist. The confession in 4:2 uses the participle.',
        lines: [
          {
            form: 'μετενόησεν ὁ θεός',
            sound: 'me-te-NO-ay-sen ho the-OS',
            gloss: 'God relented',
            note: 'Aorist. Jonah 3:10. The reader has וַיִּנָּחֶם.',
            href: '/lexicon/G3340',
          },
          {
            form: 'μετανοῶν ἐπὶ ταῖς κακίαις',
            sound: 'me-ta-no-ON e-PEE taheece ka-KEE-aheece',
            gloss: 'relenting over evils',
            note: 'Present participle. Jonah 4:2. The reader has וְנִחָם עַל הָרָעָה.',
            href: '/lexicon/G3340',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where is the future μετανοήσει, and what word is it inside?', answer: 'Jonah 3:9, inside εἰ.' },
      { prompt: 'What form is μετενόησεν, and what form is μετανοῶν?', answer: 'Aorist in 3:10. Present participle in 4:2.' },
      { prompt: 'What Hebrew verb does the reader use in these three places?', answer: 'נחם: וְנִחַם, וַיִּנָּחֶם, and וְנִחָם.' },
    ],
  }),
  corpus({
    slug: 'corpus-jonah-was-grieved',
    title: 'Jonah was grieved',
    aim: 'Watch λυπέω carry Jonah’s anger through 4:1, 4:4, and 4:9.',
    practices: ['4:1 ἐλυπήθη λύπην μεγάλην', 'Perfect λελύπησαι and λελύπημαι'],
    reference: 'Jonah 4:1',
    chapter: 4,
    noteTitle: 'One verb for the grief',
    note: 'Swete’s Jonah 4:1 prints ἐλυπήθη Ἰωνᾶς λύπην μεγάλην. Jonah is the subject, the verb is aorist passive, and λύπην is a cognate accusative. The reader’s 4:1 is וַיֵּרַע אֶל יוֹנָה רָעָה גְדוֹלָה וַיִּחַר: it was evil to Jonah, a great evil, and it burned. The question in 4:4 and 4:9 is the perfect λελύπησαι, and Jonah’s answer is λελύπημαι. The reader’s question is הַהֵיטֵב חָרָה. Brenton’s Greek prints the same λυπέω forms. Abbott-Smith takes λυπέω as to grieve.',
    steps: [
      {
        title: 'Grieved with a great grief',
        body: 'ἐλυπήθη is aorist passive: he was grieved. λύπην μεγάλην names the grief. The reader has רָעָה גְדוֹלָה and וַיִּחַר.',
        lines: [
          {
            form: 'ἐλυπήθη Ἰωνᾶς λύπην μεγάλην',
            sound: 'e-loo-PAY-thay ee-o-NAS LOO-payn me-GA-layn',
            gloss: 'Jonah was grieved with a great grief',
            note: 'Aorist passive, cognate accusative.',
            href: '/lexicon/G3076',
          },
        ],
      },
      {
        title: 'Have you been grieved?',
        body: 'The question uses εἰ and the perfect. Jonah answers with the same perfect, first person, and with ἐγώ written.',
        lines: [
          {
            form: 'Εἰ σφόδρα λελύπησαι σύ',
            sound: 'ee SFOD-ra le-LOO-pay-sahee SOO',
            gloss: 'Have you been exceedingly grieved?',
            note: 'Perfect. Jonah 4:4. The reader has הַהֵיטֵב חָרָה.',
            href: '/lexicon/G3076',
          },
          {
            form: 'Σφόδρα λελύπημαι ἐγώ',
            sound: 'SFOD-ra le-LOO-pay-mahee e-GO',
            gloss: 'I have been exceedingly grieved',
            note: 'Perfect, first person. Jonah 4:9.',
            href: '/lexicon/G3076',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the finite verb of Swete’s Jonah 4:1, and what case is λύπην?', answer: 'ἐλυπήθη, aorist passive. λύπην is accusative, the grief.' },
      { prompt: 'What tense is λελύπησαι in the question?', answer: 'Perfect. Have you been grieved? The reader has הַהֵיטֵב חָרָה.' },
      { prompt: 'What does Jonah answer in 4:9?', answer: 'Σφόδρα λελύπημαι ἐγώ. I have been exceedingly grieved.' },
    ],
  }),
  corpus({
    slug: 'corpus-while-i-was-still',
    title: 'While I was still in my land',
    aim: 'Read ἔτι ὄντος μου as a genitive absolute.',
    practices: ['ὄντος μου, genitive participle and subject', 'The reader’s עַד הֱיוֹתִי'],
    reference: 'Jonah 4:2',
    chapter: 4,
    noteTitle: 'A genitive set apart',
    note: 'Swete prints ἔτι ὄντος μου ἐν τῇ γῇ μου. ὄντος is the genitive participle of εἰμί, and μου is its subject, also genitive. Smyth treats that pair, participle and subject in the genitive, as a genitive absolute, set off from the main clause. The reader’s Hebrew is עַד הֱיוֹתִי עַל אַדְמָתִי, until my being upon my land. Brenton’s Greek prints ἔτι ὄντος μου ἐν τῇ γῇ μου as well.',
    steps: [
      {
        title: 'While I was still',
        body: 'ἔτι modifies the participle: still. ἐν τῇ γῇ μου is inside the absolute. The main question of the verse is οὐχ οὗτοι οἱ λόγοι μου.',
        lines: [
          {
            form: 'ἔτι ὄντος μου ἐν τῇ γῇ μου',
            sound: 'E-tee ON-tos moo en tay GHAY moo',
            gloss: 'while I was still in my land',
            note: 'Genitive participle, genitive subject.',
            href: '/lexicon/G5607',
          },
        ],
      },
      {
        title: 'The reader’s infinitive',
        body: 'The pointed Hebrew uses the infinitive הֱיוֹתִי with עַד, and the place is עַל אַדְמָתִי.',
        lines: [
          {
            form: 'ἐν τῇ γῇ μου',
            sound: 'en tay GHAY moo',
            gloss: 'in my land',
            note: 'The reader has עַל אַדְמָתִי.',
            href: '/lexicon/G1093',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are ὄντος and μου?', answer: 'Both genitive. A genitive absolute. Smyth sets that pair apart from the main clause.' },
      { prompt: 'What does ἔτι add?', answer: 'Still. While I was still in my land.' },
      { prompt: 'What does the reader write?', answer: 'עַד הֱיוֹתִי עַל אַדְמָתִי.' },
    ],
  }),
  corpus({
    slug: 'corpus-sat-and-was-sitting',
    title: 'He sat, and he was sitting',
    aim: 'Keep the aorist ἐκάθισεν apart from the imperfect ἐκάθητο in Jonah 4:5.',
    practices: ['ἐκάθισεν, he sat down', 'ἐκάθητο, he was sitting'],
    reference: 'Jonah 4:5',
    chapter: 4,
    noteTitle: 'Two tenses of sitting',
    note: 'Swete prints ἐκάθισεν ἀπέναντι τῆς πόλεως, and then, after the booth, ἐκάθητο ὑποκάτω αὐτῆς. The aorist is the act of sitting down. The imperfect is the sitting that went on, under the booth, in the shade. The reader uses וַיֵּשֶׁב both times: וַיֵּשֶׁב מִקֶּדֶם לָעִיר and וַיֵּשֶׁב תַּחְתֶּיהָ. Brenton’s Greek prints ἐκάθισεν and ἐκάθητο as well.',
    steps: [
      {
        title: 'He sat down',
        body: 'ἐκάθισεν is aorist. ἀπέναντι τῆς πόλεως is where. The reader’s first sitting is וַיֵּשֶׁב מִקֶּדֶם לָעִיר.',
        lines: [
          {
            form: 'ἐκάθισεν ἀπέναντι τῆς πόλεως',
            sound: 'e-KA-thee-sen a-PE-nan-tee tays PO-le-oce',
            gloss: 'he sat down opposite the city',
            note: 'Aorist.',
            href: '/lexicon/G2523',
          },
        ],
      },
      {
        title: 'He was sitting',
        body: 'ἐκάθητο is imperfect. ὑποκάτω αὐτῆς is under the booth. ἐν σκιᾷ is in the shade. The reader’s second sitting is וַיֵּשֶׁב תַּחְתֶּיהָ בַּצֵּל.',
        lines: [
          {
            form: 'ἐκάθητο ὑποκάτω αὐτῆς ἐν σκιᾷ',
            sound: 'e-KA-thay-to hoo-po-KA-to ow-TACE en skee-A',
            gloss: 'he was sitting under it in the shade',
            note: 'Imperfect.',
            href: '/lexicon/G2521',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐκάθισεν?', answer: 'Aorist. He sat down opposite the city.' },
      { prompt: 'What tense is ἐκάθητο?', answer: 'Imperfect. He was sitting under the booth.' },
      { prompt: 'What verb does the reader use both times?', answer: 'וַיֵּשֶׁב. Once מִקֶּדֶם לָעִיר, and once תַּחְתֶּיהָ.' },
    ],
  }),
  corpus({
    slug: 'corpus-not-an-east-wind',
    title: 'A wind of burning heat',
    aim: 'Read Swete’s wind in Jonah 4:8 as πνεύματι καύσωνος, with the participle agreeing.',
    practices: ['πνεύματι καύσωνος, dative and genitive', 'συνκαίοντι agrees with πνεύματι'],
    reference: 'Jonah 4:8',
    chapter: 4,
    noteTitle: 'Heat, and the participle',
    note: 'Swete prints πνεύματι καύσωνος συνκαίοντι. πνεύματι is dative, the wind that was commanded. καύσωνος is genitive: of burning heat. συνκαίοντι is a dative participle, agreeing with πνεύματι, scorching with it. The reader’s Hebrew is רוּחַ קָדִים חֲרִישִׁית, an east wind, a scorching one. The Hebrew lesson learned קָדִים as east. Brenton’s Greek prints πνεύματι καύσωνι συγκαίοντι: heat again, as a dative, and the east still unwritten.',
    steps: [
      {
        title: 'A wind of burning heat',
        body: 'The dative πνεύματι is the thing commanded, the same case as κήτει and σκώληκι. καύσωνος tells what kind of wind.',
        lines: [
          {
            form: 'πνεύματι καύσωνος',
            sound: 'PNYOO-ma-tee KOW-so-nos',
            gloss: 'a wind of burning heat',
            note: 'Dative, then genitive. The reader has רוּחַ קָדִים.',
            href: '/lexicon/G2742',
          },
        ],
      },
      {
        title: 'Scorching with it',
        body: 'συνκαίοντι is dative singular, so it belongs with πνεύματι. The reader’s describing word is חֲרִישִׁית.',
        lines: [
          {
            form: 'πνεύματι … συνκαίοντι',
            sound: 'PNYOO-ma-tee … soon-KAHEE-on-tee',
            gloss: 'a wind, scorching',
            note: 'The participle is dative, with πνεύματι. The ellipsis marks καύσωνος, quoted in the line above.',
            href: '/lexicon/G4151',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is πνεύματι, and what case is καύσωνος?', answer: 'πνεύματι is dative. καύσωνος is genitive: of burning heat.' },
      { prompt: 'What does συνκαίοντι agree with?', answer: 'πνεύματι. Both dative.' },
      { prompt: 'What does the reader call this wind?', answer: 'רוּחַ קָדִים חֲרִישִׁית. An east wind, scorching. קָדִים is east.' },
    ],
  }),
  corpus({
    slug: 'corpus-under-a-night',
    title: 'Under a night',
    aim: 'Read ὑπὸ νύκτα twice, where the reader has שֶׁבִּן לַיְלָה and וּבִן לַיְלָה.',
    practices: ['ὑπό with the accusative νύκτα', 'The pair, come to be and perished'],
    reference: 'Jonah 4:10',
    chapter: 4,
    noteTitle: 'Twice, under a night',
    note: 'Swete prints ἣ ἐγενήθη ὑπὸ νύκτα καὶ ὑπὸ νύκτα ἀπώλετο. ὑπό with the accusative νύκτα is the time phrase, and it is written twice: it came to be under a night, and under a night it perished. The reader’s Hebrew is שֶׁבִּן לַיְלָה הָיָה וּבִן לַיְלָה אָבָד. The Hebrew lesson read שֶׁבִּן לַיְלָה as in a night. Brenton’s Greek prints ὑπὸ νύκτα twice as well.',
    steps: [
      {
        title: 'It came to be under a night',
        body: 'ἐγενήθη is aorist passive: it came to be. ὑπὸ νύκτα is the time. The reader has שֶׁבִּן לַיְלָה הָיָה.',
        lines: [
          {
            form: 'ἐγενήθη ὑπὸ νύκτα',
            sound: 'e-ghe-NAY-thay hoo-PO NOOK-ta',
            gloss: 'it came to be under a night',
            note: 'ὑπό with the accusative.',
            href: '/lexicon/G3571',
          },
        ],
      },
      {
        title: 'And under a night it perished',
        body: 'The same phrase returns with ἀπώλετο. The reader has וּבִן לַיְלָה אָבָד.',
        lines: [
          {
            form: 'ὑπὸ νύκτα ἀπώλετο',
            sound: 'hoo-PO NOOK-ta a-PO-le-to',
            gloss: 'under a night it perished',
            note: 'The reader has וּבִן לַיְלָה אָבָד.',
            href: '/lexicon/G5259',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does ὑπό take in ὑπὸ νύκτα?', answer: 'Accusative. Under a night. Swete prints it twice.' },
      { prompt: 'What two verbs does that pair of phrases take?', answer: 'ἐγενήθη, it came to be, and ἀπώλετο, it perished.' },
      { prompt: 'What does the reader write, twice?', answer: 'שֶׁבִּן לַיְלָה הָיָה and וּבִן לַיְלָה אָבָד. The Hebrew lesson read שֶׁבִּן לַיְלָה as in a night.' },
    ],
  }),
]
