import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('John')}&chapter=${chapter}&translation=ESV`
}

function research(spec: {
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
    stageId: 'research',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const greekResearchLessons: CourseLesson[] = [
  research({
    slug: 'research-word-was',
    title: 'The Word was',
    aim: 'Hold John 1:1 as evidence: εἰμί names a state, and γίνομαι is not in the line.',
    practices: ['ἦν is the verb of each clause', 'The headword of ἦν is εἰμί, not a separate word'],
    reference: 'John 1:1',
    chapter: 1,
    noteTitle: 'A state, three times',
    note: 'The question of this stage is one difference in one author: in the Gospel of John, what is the difference between εἰμί and γίνομαι? Each lesson holds one line. The last lesson states the answer from these lines only. In this line the verb is ἦν, three times. It names what the Word was. No form of γίνομαι is here. Machen parses ἦν as the imperfect of εἰμί: he was. ἦν is not its own headword. The lexicon entry is εἰμί, G1510.',
    steps: [
      {
        title: 'He was in the beginning',
        body: 'The first clause is one state. ἦν is the verb. Nothing in the clause says the Word came to be.',
        lines: [
          { form: 'Ἐν ἀρχῇ ἦν ὁ λόγος', sound: 'en ar-KHAY AYN ho LO-gos', gloss: 'In the beginning was the Word', note: 'ἦν is the verb. The iota under the eta is silent.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'He was with God, and he was God',
        body: 'The next two clauses use the same verb. Each one names a state. The grave on θεὸς is an acute that softened because ἦν follows.',
        lines: [
          { form: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν', sound: 'kahee ho LO-gos AYN pros ton the-ON', gloss: 'and the Word was with God', note: 'ἦν is the verb of this clause.', href: '/lexicon/G1510' },
          { form: 'καὶ θεὸς ἦν ὁ λόγος', sound: 'kahee the-OS AYN ho LO-gos', gloss: 'and the Word was God', note: 'ἦν is the verb. The grave on θεὸς softened because this verb follows.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the question of this stage?', answer: 'In the Gospel of John, what is the difference between εἰμί and γίνομαι?' },
      { prompt: 'What does ἦν name in John 1:1?', answer: 'A state. The Word was. The line has no form of γίνομαι.' },
      { prompt: 'Which lexicon entry covers ἦν?', answer: 'εἰμί, G1510. ἦν is not its own headword.' },
    ],
  }),
  research({
    slug: 'research-life-was',
    title: 'Life was in him',
    aim: 'Hold John 1:4 as evidence that ἦν names a state that was already there.',
    practices: ['ἦν is the verb of both clauses', 'The grave on ζωὴ softened because the verb follows'],
    reference: 'John 1:4',
    chapter: 1,
    noteTitle: 'What was, not what came to be',
    note: 'Both clauses use ἦν. Life was in him, and that life was the light. The line does not say life came to be. Burton takes the imperfect as a state that was going on in past time. The grave on ζωὴ is an acute that softened because ἦν follows. The stress stays on that syllable.',
    steps: [
      {
        title: 'Life was in him',
        body: 'ἦν is the verb. The clause names where life was. It does not name a start.',
        lines: [
          { form: 'ἐν αὐτῷ ζωὴ ἦν', sound: 'en ow-TO dzo-AY AYN', gloss: 'in him was life', note: 'The grave on ζωὴ softened because ἦν follows.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The life was the light',
        body: 'The second ἦν is the same verb. It names what the life was. ζωὴ has the same grave, softened because the verb follows.',
        lines: [
          { form: 'καὶ ἡ ζωὴ ἦν τὸ φῶς τῶν ἀνθρώπων', sound: 'kahee hay dzo-AY AYN to FOS ton an-THRO-pon', gloss: 'and the life was the light of men', note: 'ἦν is the verb of this clause.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἦν name in John 1:4?', answer: 'A state. Life was in him, and the life was the light.' },
      { prompt: 'Does the line use γίνομαι?', answer: 'No. Both clauses use ἦν, from εἰμί.' },
      { prompt: 'Why is the accent on ζωὴ a grave?', answer: 'It is an acute that softened because ἦν follows.' },
    ],
  }),
  research({
    slug: 'research-not-that-light',
    title: 'He was not the light',
    aim: 'Hold John 1:8 as evidence that ἦν can deny a state.',
    practices: ['ἦν is the verb of the first clause', 'μαρτυρήσῃ sits inside ἵνα'],
    reference: 'John 1:8',
    chapter: 1,
    noteTitle: 'A state denied',
    note: 'οὐκ ἦν denies a state: that man was not the light. ἦν is the verb of that clause. μαρτυρήσῃ sits inside ἵνα, so it is not the main verb. Abbott-Smith glosses εἰμί as to be. The line uses that verb to say what he was not.',
    steps: [
      {
        title: 'He was not the light',
        body: 'ἦν is the verb. ἐκεῖνος is that man. The clause names a state and then denies it.',
        lines: [
          { form: 'οὐκ ἦν ἐκεῖνος τὸ φῶς', sound: 'ook AYN e-KEE-nos to FOS', gloss: 'he was not the light', note: 'ἦν is the verb. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The purpose is not the main verb',
        body: 'ἵνα opens the purpose. μαρτυρήσῃ sits inside it. A verb inside ἵνα is not the main verb of the sentence.',
        lines: [
          { form: 'ἀλλ᾽ ἵνα μαρτυρήσῃ περὶ τοῦ φωτός', sound: 'all HEE-na mar-too-RAY-say pe-REE too fo-TOS', gloss: 'but in order that he might bear witness about the light', note: 'μαρτυρήσῃ is inside ἵνα. Upsilon is the French u.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἦν say about that man?', answer: 'He was not the light. The verb names a state, and οὐκ denies it.' },
      { prompt: 'Is μαρτυρήσῃ the main verb?', answer: 'No. It sits inside ἵνα.' },
      { prompt: 'Which verb of being is ἦν from?', answer: 'εἰμί, G1510.' },
    ],
  }),
  research({
    slug: 'research-i-am-the-light',
    title: 'I am the light',
    aim: 'Hold John 8:12 as evidence that present εἰμι names what he is.',
    practices: ['εἰμι is the verb of the saying', 'ἐλάλησεν is the narrative verb'],
    reference: 'John 8:12',
    chapter: 8,
    noteTitle: 'A present state',
    note: 'ἐλάλησεν is the narrative verb: Jesus spoke. λέγων is a participle. In the saying, εἰμι is the verb. It names what he is, the light of the world. The reader prints εἰμι with no accent, while ἐγώ keeps an acute. Smyth notes that εἰμί can stand without an accent of its own when the word before it carries the accent. The headword is still εἰμί, G1510.',
    steps: [
      {
        title: 'Jesus spoke',
        body: 'ἐλάλησεν is the narrative verb of the verse. λέγων introduces the saying. Neither one is the evidence. The evidence is the verb inside the saying.',
        lines: [
          { form: 'ἐλάλησεν ὁ Ἰησοῦς λέγων', sound: 'e-LA-lay-sen ho ee-ay-SOOS LE-gon', gloss: 'Jesus spoke, saying', note: 'ἐλάλησεν is the narrative verb. λέγων is a participle.' },
        ],
      },
      {
        title: 'I am the light of the world',
        body: 'εἰμι names a state: what he is. The line does not say he became the light. εἰμι has no accent in the reader.',
        lines: [
          { form: 'ἐγώ εἰμι τὸ φῶς τοῦ κόσμου', sound: 'e-GO EE-mee to FOS too KOS-moo', gloss: 'I am the light of the world', note: 'εἰμι is unaccented. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰμι name?', answer: 'A state. He is the light of the world.' },
      { prompt: 'What is the narrative verb of the verse?', answer: 'ἐλάλησεν. λέγων is a participle. εἰμι is the verb of the saying.' },
      { prompt: 'Why does the lexicon still list εἰμι under εἰμί?', answer: 'εἰμι is a form of εἰμί. The reader prints this form with no accent. G1510 is the entry.' },
    ],
  }),
  research({
    slug: 'research-all-things',
    title: 'All things came to be',
    aim: 'Hold John 1:3 as evidence that ἐγένετο names a coming to be.',
    practices: ['ἐγένετο is the verb of the first two clauses', 'γέγονεν sits inside the relative ὃ'],
    reference: 'John 1:3',
    chapter: 1,
    noteTitle: 'A coming to be',
    note: 'ἐγένετο is the verb, twice. All things came to be through him, and not even one thing came to be without him. Thayer takes γίνομαι as to come into existence. γέγονεν is the same verb in a finished form, and it sits inside the relative ὃ, so it is not the main verb. The headword of both forms is γίνομαι, G1096.',
    steps: [
      {
        title: 'All things came to be through him',
        body: 'ἐγένετο is the verb of the clause. The line uses γίνομαι, not εἰμί.',
        lines: [
          { form: 'πάντα δι᾽ αὐτοῦ ἐγένετο', sound: 'PAN-ta dee ow-TOO e-GHE-ne-to', gloss: 'all things came to be through him', note: 'ἐγένετο is the verb. The headword is γίνομαι.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'Not even one thing, apart from the relative',
        body: 'The second ἐγένετο is the same verb. γέγονεν sits inside ὃ. A verb inside a relative is not the main verb.',
        lines: [
          { form: 'καὶ χωρὶς αὐτοῦ ἐγένετο οὐδὲ ἓν', sound: 'kahee kho-RIS ow-TOO e-GHE-ne-to oo-DE HEN', gloss: 'and without him not even one thing came to be', note: 'ἐγένετο is the verb of this clause.', href: '/lexicon/G1096' },
          { form: 'ὃ γέγονεν', sound: 'ho GHE-go-nen', gloss: 'that which has come to be', note: 'γέγονεν is inside the relative ὃ.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐγένετο name in John 1:3?', answer: 'A coming to be. All things came to be through him.' },
      { prompt: 'Is γέγονεν the main verb?', answer: 'No. It sits inside the relative ὃ.' },
      { prompt: 'What headword covers ἐγένετο and γέγονεν?', answer: 'γίνομαι, G1096.' },
    ],
  }),
  research({
    slug: 'research-a-man-came',
    title: 'A man came to be',
    aim: 'Hold John 1:6 as evidence that Ἐγένετο names a man coming on the scene.',
    practices: ['Ἐγένετο is the main verb', 'ἀπεσταλμένος is a participle'],
    reference: 'John 1:6',
    chapter: 1,
    noteTitle: 'A person came',
    note: 'Ἐγένετο is the main verb. A man came to be, sent from God, a name to him, John. Robertson takes Ἐγένετο, said of a person, as he came or appeared. ἀπεσταλμένος is a participle, sent. It describes the man. It is not a second main verb. The verb is γίνομαι, not εἰμί.',
    steps: [
      {
        title: 'A man came to be',
        body: 'Ἐγένετο is the main verb. The clause does not use ἦν.',
        lines: [
          { form: 'Ἐγένετο ἄνθρωπος ἀπεσταλμένος παρὰ θεοῦ', sound: 'e-GHE-ne-to AN-thro-pos a-pe-stal-ME-nos pa-RA the-OO', gloss: 'a man came to be, sent from God', note: 'Ἐγένετο is the main verb. ἀπεσταλμένος is a participle.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'His name',
        body: 'The rest of the line names him. It does not add a second finite verb.',
        lines: [
          { form: 'ὄνομα αὐτῷ Ἰωάννης', sound: 'O-no-ma ow-TO ee-o-AN-nace', gloss: 'his name, John', note: 'No second finite verb. Ἐγένετο remains the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of John 1:6?', answer: 'Ἐγένετο. A man came to be.' },
      { prompt: 'What is ἀπεσταλμένος?', answer: 'A participle, sent. It is not the main verb.' },
      { prompt: 'Which headword is Ἐγένετο?', answer: 'γίνομαι, not εἰμί.' },
    ],
  }),
  research({
    slug: 'research-became-flesh',
    title: 'The Word became flesh',
    aim: 'Hold John 1:14 as evidence that ἐγένετο names a change.',
    practices: ['ἐγένετο is the verb of the clause', 'The grave on σὰρξ softened because the verb follows'],
    reference: 'John 1:14',
    chapter: 1,
    noteTitle: 'A change into flesh',
    note: 'ἐγένετο is the verb of this clause. The Word became flesh. That is a change, not the state named by ἦν. Smyth treats the verb of becoming as come into being, or become. The grave on σὰρξ is an acute that softened because ἐγένετο follows. Later finite verbs in the verse are not this piece of evidence.',
    steps: [
      {
        title: 'The Word became flesh',
        body: 'ἐγένετο is the verb. σὰρξ is what he became. The headword is γίνομαι.',
        lines: [
          { form: 'καὶ ὁ λόγος σὰρξ ἐγένετο', sound: 'kahee ho LO-gos SARX e-GHE-ne-to', gloss: 'and the Word became flesh', note: 'The grave on σὰρξ softened because ἐγένετο follows.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'This clause only',
        body: 'The verse goes on. Those later verbs are not the evidence in this lesson. The evidence is the change named by ἐγένετο.',
        lines: [
          { form: 'σὰρξ ἐγένετο', sound: 'SARX e-GHE-ne-to', gloss: 'became flesh', note: 'ἐγένετο is the verb of the clause.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What change does ἐγένετο name?', answer: 'The Word became flesh.' },
      { prompt: 'Why is the accent on σὰρξ a grave?', answer: 'It is an acute that softened because ἐγένετο follows.' },
      { prompt: 'Is ἐγένετο a form of εἰμί?', answer: 'No. It is γίνομαι, G1096.' },
    ],
  }),
  research({
    slug: 'research-water-becomes',
    title: 'Water will become a spring',
    aim: 'Hold John 4:14 as evidence that γενήσεται names a change still ahead.',
    practices: ['γενήσεται is the verb of the ἀλλὰ clause', 'πίῃ and δώσω sit inside relatives'],
    reference: 'John 4:14',
    chapter: 4,
    noteTitle: 'A future change',
    note: 'γενήσεται is the verb of the clause after ἀλλὰ. The water I will give will become a spring of water in him. Burton takes the future as an act still ahead. πίῃ sits inside the relative ὃς. δώσω sits inside οὗ, and δώσω sits inside ὃ. Those verbs are not the verb of the becoming. διψήσει is the verb of the clause before ἀλλὰ. The evidence is γενήσεται.',
    steps: [
      {
        title: 'The relatives are not the verb',
        body: 'πίῃ is inside ὃς. A verb inside a relative is not the main verb of its sentence.',
        lines: [
          { form: 'ὃς δ᾽ ἂν πίῃ', sound: 'hos d an PEE-ay', gloss: 'whoever drinks', note: 'πίῃ is inside the relative ὃς.' },
        ],
      },
      {
        title: 'The water will become a spring',
        body: 'γενήσεται is the verb after ἀλλὰ. δώσω sits inside ὃ, so the giving is not this verb. The grave on πηγὴ is an acute that softened because ὕδατος follows.',
        lines: [
          { form: 'ἀλλὰ τὸ ὕδωρ ὃ δώσω αὐτῷ γενήσεται ἐν αὐτῷ πηγὴ ὕδατος', sound: 'al-LA to HOO-dor ho DO-so ow-TO ghe-NAY-se-tahee en ow-TO pay-GHAY HOO-da-tos', gloss: 'but the water I will give him will become in him a spring of water', note: 'γενήσεται is the verb. δώσω is inside ὃ. Upsilon is the French u.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What will the water become?', answer: 'A spring of water in him. The verb is γενήσεται.' },
      { prompt: 'Is δώσω the verb of that becoming?', answer: 'No. It sits inside the relative ὃ.' },
      { prompt: 'Is πίῃ the main verb?', answer: 'No. It sits inside the relative ὃς.' },
    ],
  }),
  research({
    slug: 'research-do-not-become',
    title: 'Do not become unbelieving',
    aim: 'Hold John 20:27 as evidence that γίνου names a change someone is told to make.',
    practices: ['γίνου is the imperative of the change', 'λέγει is the narrative verb'],
    reference: 'John 20:27',
    chapter: 20,
    noteTitle: 'An imperative of becoming',
    note: 'λέγει is the narrative verb, present in a past scene: he says to Thomas. In the saying, γίνου is an imperative of γίνομαι. Do not become unbelieving, but believing. Abbott-Smith takes γίνομαι as to become. The grave on μὴ is an acute that softened because γίνου follows. The other imperatives in the verse are not this piece of evidence.',
    steps: [
      {
        title: 'He says to Thomas',
        body: 'λέγει is the narrative verb. Θωμᾷ is the one addressed. The iota under the omega is silent.',
        lines: [
          { form: 'λέγει τῷ Θωμᾷ', sound: 'LE-ghee to tho-MA', gloss: 'he says to Thomas', note: 'λέγει is the narrative verb.' },
        ],
      },
      {
        title: 'Do not become unbelieving',
        body: 'γίνου names the change. The upsilon is the French u. The grave on μὴ softened because the verb follows. The grave on ἀλλὰ softened because πιστός follows.',
        lines: [
          { form: 'μὴ γίνου ἄπιστος ἀλλὰ πιστός', sound: 'may GHEE-noo A-pis-tos al-LA pis-TOS', gloss: 'do not become unbelieving, but believing', note: 'γίνου is an imperative of γίνομαι.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What change does γίνου name?', answer: 'Do not become unbelieving, but believing.' },
      { prompt: 'What is the narrative verb?', answer: 'λέγει. γίνου is an imperative in the saying.' },
      { prompt: 'Which headword is γίνου?', answer: 'γίνομαι, G1096.' },
    ],
  }),
  research({
    slug: 'research-in-the-world',
    title: 'He was, and the world came to be',
    aim: 'Hold John 1:10 as evidence of the two verbs standing in one line.',
    practices: ['ἦν is the verb of the first clause', 'ἐγένετο is the verb of the second clause'],
    reference: 'John 1:10',
    chapter: 1,
    noteTitle: 'The two verbs side by side',
    note: 'The first clause has ἦν: he was in the world. The clause names no new subject. The second clause has ἐγένετο: the world came to be through him. Robertson keeps γίνομαι, come to pass or become, distinct from εἰμί, the verb of being. ἔγνω is the verb of the third clause, and it is not this evidence.',
    steps: [
      {
        title: 'He was in the world',
        body: 'ἦν names a state. The clause does not say he came to be in the world.',
        lines: [
          { form: 'ἐν τῷ κόσμῳ ἦν', sound: 'en to KOS-mo AYN', gloss: 'he was in the world', note: 'ἦν is the verb. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The world came to be through him',
        body: 'ἐγένετο names a coming to be. The two verbs stand in one line, and they do not do the same work.',
        lines: [
          { form: 'καὶ ὁ κόσμος δι᾽ αὐτοῦ ἐγένετο', sound: 'kahee ho KOS-mos dee ow-TOO e-GHE-ne-to', gloss: 'and the world came to be through him', note: 'ἐγένετο is the verb. The headword is γίνομαι.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 1:10, what does ἦν name?', answer: 'A state. He was in the world.' },
      { prompt: 'What does ἐγένετο name?', answer: 'A coming to be. The world came to be through him.' },
      { prompt: 'Is ἔγνω part of this evidence?', answer: 'No. It is the verb of the third clause.' },
    ],
  }),
  research({
    slug: 'research-before-me',
    title: 'He has come to be, because he was',
    aim: 'Hold the end of John 1:15 as evidence of γέγονεν standing next to ἦν.',
    practices: ['γέγονεν is the verb of its clause', 'ἦν sits inside ὅτι'],
    reference: 'John 1:15',
    chapter: 1,
    noteTitle: 'A coming, and a prior state',
    note: 'μαρτυρεῖ and κέκραγεν are the narrative verbs. λέγων is a participle. In the speech, οὗτος ἦν ὃν εἶπον is a separate clause, this was the one, and εἶπον sits inside the relative ὃν. The pair that stands together is γέγονεν and ἦν. γέγονεν is the verb of its clause: the one coming after me has come to be before me. ἦν sits inside ὅτι, so it is not the main verb. Inside that subordinate clause it names the prior state: he was before me. Burton takes the perfect as a completed coming to be, and the imperfect as a past state.',
    steps: [
      {
        title: 'He has come to be before me',
        body: 'ἐρχόμενος is a participle with the article, the one coming. γέγονεν is the verb. A second accent sits on ἔμπροσθέν because μου follows.',
        lines: [
          { form: 'ὁ ὀπίσω μου ἐρχόμενος ἔμπροσθέν μου γέγονεν', sound: 'ho o-PEE-so moo er-KHO-me-nos em-pros-THEN moo GHE-go-nen', gloss: 'the one coming after me has come to be before me', note: 'γέγονεν is the verb of this clause.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'Because he was before me',
        body: 'ἦν is inside ὅτι. A verb inside ὅτι is not the main verb of the sentence. Inside that subordinate clause it names the state: he was. A second accent sits on πρῶτός because μου follows.',
        lines: [
          { form: 'ὅτι πρῶτός μου ἦν', sound: 'HO-tee PRO-tos moo AYN', gloss: 'because he was before me', note: 'ἦν is inside ὅτι. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is inside ὅτι?', answer: 'ἦν. It is not the main verb of the sentence. Inside that subordinate clause it names the state: he was before me.' },
      { prompt: 'What is the verb of the coming-before clause?', answer: 'γέγονεν. The one coming after me has come to be before me.' },
      { prompt: 'Where does εἶπον sit?', answer: 'Inside the relative ὃν. ἦν is the verb of that separate clause.' },
    ],
  }),
  research({
    slug: 'research-the-wedding',
    title: 'A wedding came to be',
    aim: 'Hold John 2:1 as evidence of an event that came to be and a person who was there.',
    practices: ['ἐγένετο is the verb of the wedding', 'ἦν is the verb of the next clause'],
    reference: 'John 2:1',
    chapter: 2,
    noteTitle: 'An event, and a presence',
    note: 'ἐγένετο is the verb of the first clause. A wedding came to be in Cana of Galilee. Thayer also uses γίνομαι when an event comes to pass. ἦν is the verb of the next clause. The mother of Jesus was there. One line holds a coming to be and a state. The grave on Κανὰ is an acute that softened because τῆς follows.',
    steps: [
      {
        title: 'A wedding came to be',
        body: 'ἐγένετο is the verb. The clause does not use εἰμί.',
        lines: [
          { form: 'γάμος ἐγένετο ἐν Κανὰ τῆς Γαλιλαίας', sound: 'GA-mos e-GHE-ne-to en ka-NA tays ga-lee-LAHEE-as', gloss: 'a wedding came to be in Cana of Galilee', note: 'The grave on Κανὰ softened because τῆς follows.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'His mother was there',
        body: 'ἦν is the verb of this clause. It names a state: she was there. It does not say she came to be there.',
        lines: [
          { form: 'καὶ ἦν ἡ μήτηρ τοῦ Ἰησοῦ ἐκεῖ', sound: 'kahee AYN hay MAY-tayr too ee-ay-SOO e-KEE', gloss: 'and the mother of Jesus was there', note: 'ἦν is the verb. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐγένετο name?', answer: 'A coming to be. A wedding came to be in Cana of Galilee.' },
      { prompt: 'What does ἦν name?', answer: 'A state. The mother of Jesus was there.' },
      { prompt: 'Do the two verbs stand in one line?', answer: 'Yes. ἐγένετο is the event. ἦν is the presence.' },
    ],
  }),
  research({
    slug: 'research-became-well',
    title: 'He became well',
    aim: 'Hold John 5:9 as evidence of a man who became well and a day that was the Sabbath.',
    practices: ['ἐγένετο is the verb of the change', 'ἦν is the verb of the day'],
    reference: 'John 5:9',
    chapter: 5,
    noteTitle: 'A change, and a day',
    note: 'ἐγένετο is the verb of the first clause. The man became well at once. ἦρεν and περιεπάτει are later finite verbs, and they are not this evidence. ἦν is the verb of the δὲ clause. It was the Sabbath. The grave on ὑγιὴς is an acute that softened because ὁ follows. The grave on δὲ softened because σάββατον follows.',
    steps: [
      {
        title: 'The man became well',
        body: 'ἐγένετο names the change. ἄνθρωπος is the one who became well. ὑγιὴς is what he became.',
        lines: [
          { form: 'εὐθέως ἐγένετο ὑγιὴς ὁ ἄνθρωπος', sound: 'yoo-THE-oce e-GHE-ne-to hoo-ghee-ACE ho AN-thro-pos', gloss: 'at once the man became well', note: 'The grave on ὑγιὴς softened because ὁ follows. Upsilon is the French u.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'It was the Sabbath',
        body: 'ἦν names the state of the day. The clause does not say the Sabbath came to be.',
        lines: [
          { form: 'ἦν δὲ σάββατον ἐν ἐκείνῃ τῇ ἡμέρᾳ', sound: 'AYN de SAB-ba-ton en e-KEE-nay tay hay-ME-ra', gloss: 'and it was the Sabbath on that day', note: 'ἦν is the verb. The iota under τῇ and ἡμέρᾳ is silent.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What change does ἐγένετο name?', answer: 'The man became well.' },
      { prompt: 'What does ἦν name?', answer: 'A state. It was the Sabbath.' },
      { prompt: 'Are ἦρεν and περιεπάτει this evidence?', answer: 'No. They are later finite verbs in the verse.' },
    ],
  }),
  research({
    slug: 'research-the-dedication',
    title: 'The Dedication came to be',
    aim: 'Hold John 10:22 as evidence of a feast that came to be and a season that was.',
    practices: ['Ἐγένετο is the first verb', 'ἦν is the second verb'],
    reference: 'John 10:22',
    chapter: 10,
    noteTitle: 'A feast, and a season',
    note: 'No conjunction stands between the two clauses. Ἐγένετο is the first verb. The Dedication came to be then in Jerusalem. ἦν is the second verb. It was winter. The grave on χειμὼν is an acute that softened because ἦν follows. Gamma before kappa in ἐγκαίνια sounds as ng.',
    steps: [
      {
        title: 'The Dedication came to be',
        body: 'Ἐγένετο names the coming to be of the feast. ἐγκαίνια is the Dedication.',
        lines: [
          { form: 'Ἐγένετο τότε τὰ ἐγκαίνια ἐν τοῖς Ἱεροσολύμοις', sound: 'e-GHE-ne-to TO-te ta eng-KAHEE-nee-a en toice hee-e-ro-so-LOO-moice', gloss: 'the Dedication came to be then in Jerusalem', note: 'Ἐγένετο is the verb. Gamma before kappa is ng.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'It was winter',
        body: 'ἦν names the season as a state. The grave on χειμὼν softened because this verb follows.',
        lines: [
          { form: 'χειμὼν ἦν', sound: 'khee-MON AYN', gloss: 'it was winter', note: 'ἦν is the verb. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ἐγένετο name?', answer: 'A coming to be. The Dedication came to be in Jerusalem.' },
      { prompt: 'What does ἦν name?', answer: 'A state. It was winter.' },
      { prompt: 'Why is the accent on χειμὼν a grave?', answer: 'It is an acute that softened because ἦν follows.' },
    ],
  }),
  research({
    slug: 'research-before-abraham',
    title: 'Before Abraham came to be, I am',
    aim: 'Hold John 8:58 as evidence of γενέσθαι standing next to εἰμί.',
    practices: ['γενέσθαι is an infinitive, not a main verb', 'εἰμί is the verb of ἐγὼ εἰμί'],
    reference: 'John 8:58',
    chapter: 8,
    noteTitle: 'A coming to be, and I am',
    note: 'Εἶπεν is the narrative verb. λέγω is the verb of I say to you. γενέσθαι is an infinitive after πρὶν, so it is not a main verb. It names Abraham coming to be. εἰμί is the verb of ἐγὼ εἰμί. It names a state: I am. Machen parses εἰμί as I am, and γενέσθαι as the infinitive of γίνομαι, to come to be. The grave on πρὶν softened because Ἀβραὰμ follows. The grave on Ἀβραὰμ softened because γενέσθαι follows. The grave on ἐγὼ softened because εἰμί follows.',
    steps: [
      {
        title: 'Before Abraham came to be',
        body: 'γενέσθαι is the infinitive. It is not the main verb. The headword is γίνομαι.',
        lines: [
          { form: 'πρὶν Ἀβραὰμ γενέσθαι', sound: 'prin a-bra-AM ghe-NES-thahee', gloss: 'before Abraham came to be', note: 'γενέσθαι is an infinitive. The grave on πρὶν and on Ἀβραὰμ softened because the next word follows.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'I am',
        body: 'εἰμί is the verb. The reader prints the accent on this form. The grave on ἐγὼ softened because εἰμί follows.',
        lines: [
          { form: 'ἐγὼ εἰμί', sound: 'e-GO ee-MEE', gloss: 'I am', note: 'εἰμί is the verb. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is γενέσθαι the main verb?', answer: 'No. It is an infinitive after πρὶν. It names Abraham coming to be.' },
      { prompt: 'What does εἰμί name?', answer: 'A state. I am.' },
      { prompt: 'Why is the accent on ἐγὼ a grave?', answer: 'It is an acute that softened because εἰμί follows.' },
    ],
  }),
  research({
    slug: 'research-the-difference',
    title: 'What the lines show',
    aim: 'State the difference between εἰμί and γίνομαι from the lines in this set.',
    practices: ['εἰμί names the state in these lines', 'γίνομαι names the coming or the change in these lines'],
    reference: 'John 8:58',
    chapter: 8,
    noteTitle: 'The answer from these lines',
    note: 'In these lines, ἦν, εἰμι, and εἰμί name a state: the Word was, life was in him, that man was not the light, Jesus is the light, the mother of Jesus was there, it was the Sabbath, it was winter, and he said, I am. ἐγένετο, γέγονεν, γενήσεται, γενέσθαι, and γίνου name a coming or a change: all things came to be, a man came to be, the Word became flesh, water will become a spring, a man became well, a wedding and the Dedication came to be, and Thomas is told not to become unbelieving. Where both verbs stand in one of these lines, the form of γίνομαι is the coming or the change, and the form of εἰμί is the state.',
    steps: [
      {
        title: 'The state',
        body: 'The forms of εἰμί in this set name what was or is. ἦν says the Word was. εἰμι says he is the light. εἰμί says I am.',
        lines: [
          { form: 'Ἐν ἀρχῇ ἦν ὁ λόγος', sound: 'en ar-KHAY AYN ho LO-gos', gloss: 'the Word was', note: 'A state. The headword is εἰμί.', href: '/lexicon/G1510' },
          { form: 'ἐγώ εἰμι τὸ φῶς τοῦ κόσμου', sound: 'e-GO EE-mee to FOS too KOS-moo', gloss: 'I am the light', note: 'A state. εἰμι has no accent in the reader.', href: '/lexicon/G1510' },
          { form: 'ἐγὼ εἰμί', sound: 'e-GO ee-MEE', gloss: 'I am', note: 'A state. The headword is εἰμί.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The coming or the change',
        body: 'The forms of γίνομαι in this set name a coming or a change. ἐγένετο is all things. γενέσθαι is Abraham coming to be. γίνου is the command not to become unbelieving.',
        lines: [
          { form: 'πάντα δι᾽ αὐτοῦ ἐγένετο', sound: 'PAN-ta dee ow-TOO e-GHE-ne-to', gloss: 'all things came to be', note: 'A coming to be. The headword is γίνομαι.', href: '/lexicon/G1096' },
          { form: 'πρὶν Ἀβραὰμ γενέσθαι', sound: 'prin a-bra-AM ghe-NES-thahee', gloss: 'before Abraham came to be', note: 'An infinitive of coming to be.', href: '/lexicon/G1096' },
          { form: 'μὴ γίνου ἄπιστος ἀλλὰ πιστός', sound: 'may GHEE-noo A-pis-tos al-LA pis-TOS', gloss: 'do not become unbelieving', note: 'An imperative of becoming.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'In these lines, what do ἦν, εἰμι, and εἰμί name?', answer: 'A state: what was or is.' },
      { prompt: 'In these lines, what do ἐγένετο, γέγονεν, γενήσεται, γενέσθαι, and γίνου name?', answer: 'A coming or a change.' },
      { prompt: 'Where both verbs stand in one of these lines, which form is the state?', answer: 'The form of εἰμί. The form of γίνομαι is the coming or the change.' },
    ],
  }),
]
