import type { CourseLesson } from './types'

const john15 = '/word/read?book=John&chapter=15&translation=ESV'
const john16 = '/word/read?book=John&chapter=16&translation=ESV'
const john17 = '/word/read?book=John&chapter=17&translation=ESV'
const john18 = '/word/read?book=John&chapter=18&translation=ESV'
const john19 = '/word/read?book=John&chapter=19&translation=ESV'
const john20 = '/word/read?book=John&chapter=20&translation=ESV'
const john21 = '/word/read?book=John&chapter=21&translation=ESV'

function trueVine(): CourseLesson {
  return {
    slug: 'true-vine',
    title: 'I am the true vine',
    aim: 'Read John 15:1–4 and recognize μή with the participle μὴ φέρον.',
    practices: ['In 15:2, find the participle with μή and name the main verb.', 'In 15:4, say which verbs sit inside ἐάν.'],
    passage: { reference: 'John 15:1–4', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'μή with a participle',
        body: 'In 15:2 the phrase μὴ φέρον καρπόν describes the branch: the branch that does not bear fruit. The μή belongs with the participle, not with the main verb. The main verb of that clause is αἴρει, he takes away. The next clause has its own main verb, καθαίρει, he prunes.',
      },
    ],
    steps: [
      {
        title: 'The vine and the vinedresser',
        body: 'These two lines name the vine and the vinedresser. Each has a form of εἰμί. Read the article with its noun: ἡ ἄμπελος, ὁ γεωργός.',
        lines: [
          { form: 'Ἐγώ εἰμι ἡ ἄμπελος ἡ ἀληθινή', sound: 'e-GO ee-MEE hay AM-pe-los hay a-lay-thee-NAY', gloss: 'I am the true vine', href: '/lexicon/G288' },
          { form: 'ὁ πατήρ μου ὁ γεωργός ἐστιν', sound: 'ho pa-TAYR moo ho ghe-or-GOS ES-tin', gloss: 'my Father is the vinedresser', href: '/lexicon/G1092' },
        ],
      },
      {
        title: 'Two kinds of branches',
        body: 'In the first line, μή goes with the participle φέρον: the branch that does not bear fruit. The main verb is αἴρει. In the second line the participle has no μή, and the main verb is καθαίρει. The ἵνα clause tells the purpose: that it may bear more fruit.',
        lines: [
          { form: 'πᾶν κλῆμα ἐν ἐμοὶ μὴ φέρον καρπὸν', sound: 'PAN KLAY-ma en e-MOY may FE-ron kar-PON', gloss: 'every branch in me that does not bear fruit', note: 'μή with the attributive participle: the branch that does not bear fruit.', href: '/lexicon/G5342' },
          { form: 'αἴρει αὐτό', sound: 'AHEE-ree ow-TO', gloss: 'he takes away', note: 'αἴρει is the main verb of this clause.', href: '/lexicon/G142' },
          { form: 'πᾶν τὸ καρπὸν φέρον καθαίρει αὐτὸ', sound: 'PAN to kar-PON FE-ron ka-THAHEE-ree ow-TO', gloss: 'every branch that does bear fruit he prunes', note: 'καθαίρει is the main verb of the second clause.', href: '/lexicon/G2508' },
          { form: 'ἵνα καρπὸν πλείονα φέρῃ', sound: 'HEE-na kar-PON PLEE-o-na FE-ray', gloss: 'that it may bear more fruit', note: 'ἵνα is purpose here: in order that. φέρῃ is not the main verb.', href: '/lexicon/G5342' },
        ],
      },
      {
        title: 'Clean and abiding',
        body: 'In 15:3 λελάληκα is perfect, I have spoken, and it is the main verb. ὃν is relative. In 15:4 μείνατε is an aorist imperative, abide. μένῃ and μένητε sit inside ἐάν, so they are not main verbs. The second half borrows δύναται: neither can you.',
        lines: [
          { form: 'ἤδη ὑμεῖς καθαροί ἐστε', sound: 'AY-day hoo-MICE ka-tha-ROY ES-te', gloss: 'already you are clean', href: '/lexicon/G2513' },
          { form: 'διὰ τὸν λόγον ὃν λελάληκα ὑμῖν', sound: 'dee-A ton LO-gon hon le-LA-lay-ka hoo-MIN', gloss: 'because of the word that I have spoken to you', note: 'λελάληκα is perfect, I have spoken, and it is the main verb. ὃν is a relative pronoun.', href: '/lexicon/G2980' },
          { form: 'μείνατε ἐν ἐμοὶ', sound: 'MEE-na-te en e-MOY', gloss: 'abide in me', note: 'μείνατε is an aorist imperative.', href: '/lexicon/G3306' },
          { form: 'ἐὰν μὴ μένῃ ἐν τῇ ἀμπέλῳ', sound: 'e-AN may ME-nay en tay am-PE-lo', gloss: 'unless it abides in the vine', note: 'μένῃ is inside ἐάν, so it is not the main verb.', href: '/lexicon/G3306' },
          { form: 'οὕτως οὐδὲ ὑμεῖς ἐὰν μὴ ἐν ἐμοὶ μένητε', sound: 'HOO-toce oo-DE hoo-MICE e-AN may en e-MOY ME-nay-te', gloss: 'neither can you, unless you abide in me', note: 'μένητε is inside ἐάν. The line borrows δύναται, you can.', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'In πᾶν κλῆμα ἐν ἐμοὶ μὴ φέρον καρπόν, what does μή go with?', answer: 'It goes with the participle φέρον: the branch that does not bear fruit.' },
      { prompt: 'What is the main verb of the clause αἴρει αὐτό?', answer: 'αἴρει, he takes away.' },
      { prompt: 'In 15:4, what kind of imperative is μείνατε?', answer: 'Aorist imperative: abide.' },
    ],
  }
}

function thrownAway(): CourseLesson {
  return {
    slug: 'thrown-away',
    title: 'Thrown away like a branch',
    aim: 'Read John 15:5–8 and recognize the aorists ἐβλήθη and ἐξηράνθη.',
    practices: ['In 15:6, name the tense of ἐβλήθη and ἐξηράνθη.', 'In 15:8, say whether the ἵνα clause is purpose.'],
    passage: { reference: 'John 15:5–8', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Aorists in a proverb',
        body: 'In 15:6 ἐβλήθη and ἐξηράνθη are aorist. The Greek pictures the throw and the withering as done. The reader’s English is present: he is thrown away, and withers. συνάγουσιν, βάλλουσιν, and καίεται are present, and they are the main verbs of the clauses that follow.',
      },
    ],
    steps: [
      {
        title: 'Abiding and fruit',
        body: 'The first line has a participle ὁ μένων as its subject, and φέρει is the main verb. The second line states the lack: οὐ δύνασθε ποιεῖν οὐδέν. In the third line μένῃ is inside ἐάν, so it is not a main verb.',
        lines: [
          { form: 'ὁ μένων ἐν ἐμοὶ κἀγὼ ἐν αὐτῷ οὗτος φέρει καρπὸν πολύν', sound: 'ho ME-non en e-MOY ka-GO en ow-TO HOO-tos FE-ree kar-PON po-LOON', gloss: 'whoever abides in me and I in him, he it is that bears much fruit', href: '/lexicon/G3306' },
          { form: 'χωρὶς ἐμοῦ οὐ δύνασθε ποιεῖν οὐδέν', sound: 'kho-RIS e-MOO oo DOO-nas-the poy-IN oo-DEN', gloss: 'apart from me you can do nothing', href: '/lexicon/G5565' },
          { form: 'ἐὰν μή τις μένῃ ἐν ἐμοί', sound: 'e-AN may tis ME-nay en e-MOY', gloss: 'if anyone does not abide in me', note: 'μένῃ is inside ἐάν, so it is not the main verb.', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'The branch thrown and withered',
        body: 'Here the Greek uses aorist verbs: ἐβλήθη and ἐξηράνθη. The ESV reads them as present, he is thrown away and withers. Keep the Greek tense in your note and let the English gloss follow the ESV sense.',
        lines: [
          { form: 'ἐβλήθη ἔξω ὡς τὸ κλῆμα καὶ ἐξηράνθη', sound: 'e-BLAY-thay EX-o hos to KLAY-ma kahee e-xay-RAN-thay', gloss: 'he is thrown away like a branch and withers', note: 'ἐβλήθη and ἐξηράνθη are aorist. The ESV renders them as present.', href: '/lexicon/G906' },
          { form: 'συνάγουσιν αὐτὰ καὶ εἰς τὸ πῦρ βάλλουσιν καὶ καίεται', sound: 'soo-NA-goo-sin ow-TA kahee ice to POOR BAL-loo-sin kahee KAHEE-e-tahee', gloss: 'the branches are gathered, thrown into the fire, and burned', note: 'Three present verbs, each a main verb of its clause.', href: '/lexicon/G4863' },
        ],
      },
      {
        title: 'Ask, and the Father is glorified',
        body: 'In 15:7 μείνητε and μείνῃ are inside ἐάν. αἰτήσασθε is an aorist imperative, ask. γενήσεται is future, it will be done, and it is the main verb of that result. In 15:8 ἐδοξάσθη is aorist passive, is glorified, and it is the main verb. The ἵνα clause tells what “by this” points to. It is not purpose.',
        lines: [
          { form: 'ὃ ἐὰν θέλητε αἰτήσασθε καὶ γενήσεται ὑμῖν', sound: 'ho e-AN THE-lay-te ahee-TAY-sas-the kahee ghe-NAY-se-tahee hoo-MIN', gloss: 'ask whatever you wish, and it will be done for you', note: 'αἰτήσασθε is an aorist imperative. γενήσεται is future and is the main verb of the result.', href: '/lexicon/G154' },
          { form: 'ἐν τούτῳ ἐδοξάσθη ὁ πατήρ μου', sound: 'en TOO-to e-do-XA-sthay ho pa-TAYR moo', gloss: 'by this my Father is glorified', note: 'ἐδοξάσθη is aorist passive and is the main verb.', href: '/lexicon/G1392' },
          { form: 'ἵνα καρπὸν πολὺν φέρητε καὶ γένησθε ἐμοὶ μαθηταί', sound: 'HEE-na kar-PON po-LOON FE-ray-te kahee GHE-nay-sthe e-MOY ma-thay-TAHEE', gloss: 'that you bear much fruit and so prove to be my disciples', note: 'This ἵνα tells what “by this” points to. It is not purpose. φέρητε and γένησθε are inside it.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are ἐβλήθη and ἐξηράνθη, and how does the ESV read them?', answer: 'They are aorist. The ESV reads them as present: he is thrown away and withers.' },
      { prompt: 'In 15:7, what kind of imperative is αἰτήσασθε?', answer: 'Aorist imperative: ask.' },
      { prompt: 'In 15:8, does the ἵνα clause give a purpose?', answer: 'No. It tells what “by this” points to: that you bear much fruit and prove to be my disciples.' },
    ],
  }
}

function abideInMyLove(): CourseLesson {
  return {
    slug: 'abide-in-my-love',
    title: 'Abide in My Love',
    aim: 'Read John 15:9–12 and tell a purpose ἵνα from a ἵνα that names the commandment.',
    practices: ['In 15:11, say what the ἵνα is for.', 'In 15:12, say what the ἵνα names.'],
    passage: { reference: 'John 15:9–12', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Two kinds of ἵνα',
        body: 'In 15:11 the ἵνα is purpose: these things I have spoken so that my joy may be in you. ᾖ and πληρωθῇ sit inside that purpose clause. In 15:12 the ἵνα names the commandment: this is my commandment, that you love one another. It does not mean in order that.',
      },
    ],
    steps: [
      {
        title: 'Loved and abiding',
        body: 'In 15:9 ἠγάπησεν and ἠγάπησα are aorist, has loved and have loved. The ESV keeps that sense. In the next line μείνατε is an aorist imperative, abide.',
        lines: [
          { form: 'καθὼς ἠγάπησέν με ὁ πατήρ κἀγὼ ὑμᾶς ἠγάπησα', sound: 'ka-THOCE ay-GA-pay-sen me ho pa-TAYR ka-GO hoo-MAS ay-GA-pay-sa', gloss: 'as the Father has loved me, so have I loved you', note: 'ἠγάπησεν and ἠγάπησα are aorist.', href: '/lexicon/G25' },
          { form: 'μείνατε ἐν τῇ ἀγάπῃ τῇ ἐμῇ', sound: 'MEE-na-te en tay a-GA-pay tay e-MAY', gloss: 'abide in my love', note: 'μείνατε is an aorist imperative.', href: '/lexicon/G26' },
        ],
      },
      {
        title: 'Keeping and remaining',
        body: 'In 15:10 τηρήσητε is inside ἐάν. μενεῖτε is future, you will abide, and it is the main verb. τετήρηκα is perfect, I have kept. μένω is present, I abide, and it is the main verb of that clause. αὐτοῦ is genitive, his.',
        lines: [
          { form: 'ἐὰν τὰς ἐντολάς μου τηρήσητε', sound: 'e-AN tas en-to-LAS moo tay-RAY-say-te', gloss: 'if you keep my commandments', note: 'τηρήσητε is inside ἐάν, so it is not the main verb.', href: '/lexicon/G5083' },
          { form: 'μενεῖτε ἐν τῇ ἀγάπῃ μου', sound: 'me-NEE-te en tay a-GA-pay moo', gloss: 'you will abide in my love', note: 'μενεῖτε is future and is the main verb.', href: '/lexicon/G3306' },
          { form: 'τὰς ἐντολὰς τοῦ πατρός μου τετήρηκα', sound: 'tas en-to-LAS too pa-TROS moo te-TAY-ray-ka', gloss: 'I have kept my Father\'s commandments', note: 'τετήρηκα is perfect, I have kept.', href: '/lexicon/G5083' },
          { form: 'καὶ μένω αὐτοῦ ἐν τῇ ἀγάπῃ', sound: 'kahee ME-no ow-TOO en tay a-GA-pay', gloss: 'and abide in his love', note: 'μένω is present and is the main verb. αὐτοῦ is genitive, his.', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'Joy and the commandment',
        body: 'In 15:11 the ἵνα is purpose, and ᾖ is inside it. In 15:12 the ἵνα names the commandment: this is my commandment, that you love one another. It is not purpose.',
        lines: [
          { form: 'ἵνα ἡ χαρὰ ἡ ἐμὴ ἐν ὑμῖν ᾖ', sound: 'HEE-na hay kha-RA hay e-MAY en hoo-MIN AY', gloss: 'that my joy may be in you', note: 'This ἵνα is purpose: in order that. ᾖ is inside it.', href: '/lexicon/G5479' },
          { form: 'καὶ ἡ χαρὰ ὑμῶν πληρωθῇ', sound: 'kahee hay kha-RA hoo-MON play-ro-THAY', gloss: 'and that your joy may be full', note: 'πληρωθῇ is inside the purpose ἵνα.', href: '/lexicon/G4137' },
          { form: 'αὕτη ἐστὶν ἡ ἐντολὴ ἡ ἐμὴ', sound: 'HOW-tay es-TIN hay en-to-LAY hay e-MAY', gloss: 'this is my commandment', href: '/lexicon/G1785' },
          { form: 'ἵνα ἀγαπᾶτε ἀλλήλους', sound: 'HEE-na a-ga-PA-te al-LAY-looce', gloss: 'that you love one another', note: 'This ἵνα names the commandment. It does not mean in order that.', href: '/lexicon/G25' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 15:11, what kind of ἵνα is it?', answer: 'Purpose: in order that my joy may be in you.' },
      { prompt: 'In 15:12, does the ἵνα give a purpose?', answer: 'No. It names the commandment: that you love one another.' },
      { prompt: 'What tense is τετήρηκα, and what does it mean?', answer: 'Perfect: I have kept.' },
    ],
  }
}

function iChoseYou(): CourseLesson {
  return {
    slug: 'i-chose-you',
    title: 'I chose you',
    aim: 'Read John 15:13–17 and recognize the aorist middle ἐξελεξάμην.',
    practices: ['In 15:16, find the middle verb that means I chose.', 'In 15:13 and 15:17, say what each ἵνα does.'],
    passage: { reference: 'John 15:13–17', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'The aorist middle ἐξελεξάμην',
        body: 'ἐξελεξάμην is aorist middle: I chose. The same middle is in ἐξελέξασθε, you chose. In 15:16 ἐξελεξάμην is the main verb. ἔθηκα, I appointed, is the main verb of the next clause.',
      },
    ],
    steps: [
      {
        title: 'Greater love has no one',
        body: '15:13 ἵνα τις θῇ tells what the greater love is, that someone lay down his life. It is not purpose. ὑπὲρ τῶν φίλων is for his friends; τῶν φίλων is genitive after ὑπέρ.',
        lines: [
          { form: 'μείζονα ταύτης ἀγάπην οὐδεὶς ἔχει', sound: 'MEE-dzo-na TOW-tace a-GA-payn oo-DICE E-khee', gloss: 'Greater love has no one than this', note: 'ταύτης is genitive, than this.', href: '/lexicon/G2192' },
          { form: 'ἵνα τις τὴν ψυχὴν αὐτοῦ θῇ ὑπὲρ τῶν φίλων αὐτοῦ', sound: 'HEE-na tis tayn psoo-KHAYN ow-TOO THAY hoo-PER ton FEE-lon ow-TOO', gloss: 'that someone lay down his life for his friends', note: 'ἵνα tells what the greater love is, not purpose.', href: '/lexicon/G5087' },
          { form: 'ὑμεῖς φίλοι μού ἐστε ἐὰν ποιῆτε ἃ ἐγὼ ἐντέλλομαι ὑμῖν', sound: 'hoo-MICE FEE-loy MOO ES-te e-AN poy-AY-te ha e-GO en-TEL-lo-mahee hoo-MIN', gloss: 'you are my friends if you do what I command you', note: 'ἐστε is the main verb; ποιῆτε is inside ἐάν; ἃ is relative.', href: '/lexicon/G5384' },
        ],
      },
      {
        title: 'I have called you friends',
        body: '15:15 εἴρηκα, I have called, is perfect and is the main verb of the friends clause. οἶδεν is inside the first ὅτι. ἐγνώρισα is inside the second ὅτι, not the main verb. ἃ ἤκουσα is relative.',
        lines: [
          { form: 'οὐκέτι λέγω ὑμᾶς δούλους', sound: 'oo-KE-tee LE-go hoo-MAS DOO-looce', gloss: 'no longer do I call you servants', href: '/lexicon/G1401' },
          { form: 'ὑμᾶς δὲ εἴρηκα φίλους', sound: 'hoo-MAS de EE-ray-ka FEE-looce', gloss: 'but I have called you friends', note: 'εἴρηκα is perfect and is the main verb.', href: '/lexicon/G2046' },
          { form: 'Οὐχ ὑμεῖς με ἐξελέξασθε ἀλλ᾽ ἐγὼ ἐξελεξάμην ὑμᾶς', sound: 'ookh hoo-MICE me ex-e-LEX-a-sthe all e-GO ex-e-le-XA-mayn hoo-MAS', gloss: 'you did not choose me, but I chose you', note: 'ἐξελέξασθε and ἐξελεξάμην are both aorist middle.', href: '/lexicon/G1586' },
        ],
      },
      {
        title: 'I appointed you',
        body: '15:16 ἐξελεξάμην is the main verb, I chose. ἔθηκα, I appointed, is the main verb of the next clause. The first ἵνα is purpose: that you should go and bear fruit. ὑπάγητε, φέρητε, and μένῃ are inside it. The second ἵνα is also purpose, so that he may give. αἰτήσητε is inside ὅ τι ἄν. δῷ is inside the ἵνα, not the main verb. 15:17 ἐντέλλομαι is the main verb, I command. This ἵνα is purpose, so that you will love.',
        lines: [
          { form: 'ἔθηκα ὑμᾶς ἵνα ὑμεῖς ὑπάγητε καὶ καρπὸν φέρητε', sound: 'E-thay-ka hoo-MAS HEE-na hoo-MICE hoo-PA-ghay-te kahee kar-PON FE-ray-te', gloss: 'I appointed you that you should go and bear fruit', note: 'ἔθηκα is the main verb; the ἵνα is purpose.', href: '/lexicon/G5087' },
          { form: 'Ταῦτα ἐντέλλομαι ὑμῖν ἵνα ἀγαπᾶτε ἀλλήλους', sound: 'TOW-ta en-TEL-lo-mahee hoo-MIN HEE-na a-ga-PA-te al-LAY-looce', gloss: 'these things I command you, so that you will love one another', note: 'ἐντέλλομαι is the main verb; this ἵνα is purpose.', href: '/lexicon/G1781' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 15:16, which form is the main verb meaning I chose?', answer: 'ἐξελεξάμην' },
      { prompt: 'In 15:16, which middle form means you chose?', answer: 'ἐξελέξασθε' },
      { prompt: 'In 15:13, does ἵνα introduce purpose or tell what the greater love is?', answer: 'It tells what the greater love is, that someone lay down his life.' },
    ],
  }
}

function ifTheWorldHates(): CourseLesson {
  return {
    slug: 'if-the-world-hates',
    title: 'If the world hates you',
    aim: 'Read John 15:18–21 and recognize εἰ ἦτε ... ἂν ἐφίλει, would love.',
    practices: ['In 15:19, find the verb with ἄν and say what it means.', 'In 15:20, name the case of τοῦ κυρίου after μείζων.'],
    passage: { reference: 'John 15:18–21', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Contrary to fact: εἰ ἦτε ... ἂν ἐφίλει',
        body: 'In εἰ ἐκ τοῦ κόσμου ἦτε ὁ κόσμος ἂν τὸ ἴδιον ἐφίλει, ἦτε sits inside εἰ. ἐφίλει with ἄν is the verb of the result: the world would love you as its own. The supposition is not granted.',
      },
    ],
    steps: [
      {
        title: 'If the world hates you',
        body: '15:18 μισεῖ is present inside εἰ. γινώσκετε is a command, know, matching the reader. μεμίσηκεν is perfect inside ὅτι, has hated. ὑμῶν after πρῶτον is genitive, before you.',
        lines: [
          { form: 'εἰ ὁ κόσμος ὑμᾶς μισεῖ γινώσκετε', sound: 'ee ho KOS-mos hoo-MAS mee-SEE ghee-NO-ske-te', gloss: 'if the world hates you, know', note: 'μισεῖ is present inside εἰ; γινώσκετε is a command.', href: '/lexicon/G3404' },
          { form: 'ὅτι ἐμὲ πρῶτον ὑμῶν μεμίσηκεν', sound: 'HO-tee e-ME PRO-ton hoo-MON me-MEE-say-ken', gloss: 'that it has hated me before it hated you', note: 'μεμίσηκεν is perfect inside ὅτι; ὑμῶν is genitive after πρῶτον.', href: '/lexicon/G3404' },
          { form: 'εἰ ἐκ τοῦ κόσμου ἦτε ὁ κόσμος ἂν τὸ ἴδιον ἐφίλει', sound: 'ee ek too KOS-moo AY-te ho KOS-mos an to EE-dee-on e-FEE-lee', gloss: 'if you were of the world, the world would love you as its own', note: 'ἦτε is inside εἰ; ἐφίλει with ἄν is the verb of the result, would love.', href: '/lexicon/G5368' },
          { form: 'ἐγὼ ἐξελεξάμην ὑμᾶς ἐκ τοῦ κόσμου', sound: 'e-GO ex-e-le-XA-mayn hoo-MAS ek too KOS-moo', gloss: 'I chose you out of the world', href: '/lexicon/G1586' },
        ],
      },
      {
        title: 'Remember the word',
        body: '15:20 μνημονεύετε is a command, remember. τοῦ λόγου is genitive after it. μείζων τοῦ κυρίου: τοῦ κυρίου is genitive, greater than his master. διώξουσιν and τηρήσουσιν are future and are the main verbs of those results. ἐδίωξαν and ἐτήρησαν are inside εἰ.',
        lines: [
          { form: 'μνημονεύετε τοῦ λόγου οὗ ἐγὼ εἶπον ὑμῖν', sound: 'mnay-mo-NYOO-e-te too LO-goo hoo e-GO EE-pon hoo-MIN', gloss: 'remember the word that I said to you', note: 'μνημονεύετε is a command; τοῦ λόγου is genitive after it.', href: '/lexicon/G3421' },
          { form: 'οὐκ ἔστιν δοῦλος μείζων τοῦ κυρίου αὐτοῦ', sound: 'ook ES-tin DOO-los MEE-dzon too koo-REE-oo ow-TOO', gloss: 'a servant is not greater than his master', note: 'τοῦ κυρίου is genitive after μείζων.', href: '/lexicon/G3173' },
          { form: 'εἰ ἐμὲ ἐδίωξαν καὶ ὑμᾶς διώξουσιν', sound: 'ee e-ME e-DEE-o-xan kahee hoo-MAS dee-O-xoo-sin', gloss: 'if they persecuted me, they will also persecute you', note: 'ἐδίωξαν is inside εἰ; διώξουσιν is future and is the main verb of the result.', href: '/lexicon/G1377' },
        ],
      },
      {
        title: 'On account of my name',
        body: '15:21 ποιήσουσιν is future, they will do, the main verb. οἴδασιν is inside ὅτι. τὸν πέμψαντα is accusative, the one who sent me.',
        lines: [
          { form: 'ποιήσουσιν εἰς ὑμᾶς διὰ τὸ ὄνομά μου', sound: 'poy-AY-soo-sin ice hoo-MAS dee-A to O-no-ma moo', gloss: 'they will do to you on account of my name', note: 'ποιήσουσιν is future and is the main verb.', href: '/lexicon/G4160' },
          { form: 'ὅτι οὐκ οἴδασιν τὸν πέμψαντά με', sound: 'HO-tee ook OY-da-sin ton PEM-psan-ta me', gloss: 'because they do not know him who sent me', note: 'οἴδασιν is inside ὅτι. τὸν πέμψαντα is accusative, the one who sent.', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 15:18, which present verb inside εἰ means hates?', answer: 'μισεῖ' },
      { prompt: 'In 15:20, which future verb means they will persecute?', answer: 'διώξουσιν' },
      { prompt: 'In 15:19, what does ἐφίλει with ἄν mean?', answer: 'would love, the verb of the result' },
    ],
  }
}

function youAlsoBearWitness(): CourseLesson {
  return {
    slug: 'you-also-bear-witness',
    title: 'You also bear witness',
    aim: 'Read John 15:22–27 and recognize the present μαρτυρεῖτε.',
    practices: ['In 15:27, name the tense of μαρτυρεῖτε and the reader’s English.', 'In 15:25, say what ἵνα πληρωθῇ expresses.'],
    passage: { reference: 'John 15:22–27', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'μαρτυρεῖτε is present',
        body: 'μαρτυρεῖτε is present: you bear witness. The reader’s English is will bear witness. In the ὅτι clause, ἐστε is present, you are. The reader says you have been.',
      },
    ],
    steps: [
      {
        title: 'They would not have been guilty',
        body: 'In 15:22 the condition is contrary to fact. εἴχοσαν is imperfect: they would have had sin. The reader’s English is they would not have been guilty of sin. ἔχουσιν is present, they have, and it is the main verb of the next clause. In 15:23 ὁ μισῶν is a participle, and μισεῖ is the main verb.',
        lines: [
          { form: 'Εἰ μὴ ἦλθον καὶ ἐλάλησα αὐτοῖς ἁμαρτίαν οὐκ εἴχοσαν', sound: 'ee may AYL-thon kahee e-LA-lay-sa ow-TOICE ham-ar-TEE-an ook EE-kho-san', gloss: 'if I had not come and spoken to them, they would not have been guilty of sin', note: 'εἴχοσαν is imperfect, had sin; the reader says would not have been guilty.', href: '/lexicon/G2192' },
          { form: 'νῦν δὲ πρόφασιν οὐκ ἔχουσιν', sound: 'noon de PRO-fa-sin ook E-khoo-sin', gloss: 'but now they have no excuse', note: 'ἔχουσιν is present and is the main verb.', href: '/lexicon/G4392' },
          { form: 'ὁ ἐμὲ μισῶν καὶ τὸν πατέρα μου μισεῖ', sound: 'ho e-ME mee-SON kahee ton pa-TE-ra moo mee-SEE', gloss: 'whoever hates me hates my Father also', note: 'ὁ μισῶν is a participle; μισεῖ is the main verb.', href: '/lexicon/G3404' },
        ],
      },
      {
        title: 'They have seen and hated',
        body: '15:24 ἑωράκασιν and μεμισήκασιν are perfect, have seen and have hated, and they are the main verbs. ἐποίησα is inside εἰ. 15:25 ἵνα πληρωθῇ is purpose, in order that the word be fulfilled. No separate main verb is written. The reader\'s English is must be fulfilled. γεγραμμένος is a perfect participle, written. ἐμίσησαν is inside ὅτι, the quoted words.',
        lines: [
          { form: 'νῦν δὲ καὶ ἑωράκασιν καὶ μεμισήκασιν', sound: 'noon de kahee he-o-RA-ka-sin kahee me-mee-SAY-ka-sin', gloss: 'but now they have seen and hated', note: 'Both verbs are perfect and are the main verbs.', href: '/lexicon/G3708' },
          { form: 'ἀλλ᾽ ἵνα πληρωθῇ ὁ λόγος ὁ ἐν τῷ νόμῳ αὐτῶν γεγραμμένος', sound: 'all HEE-na play-ro-THAY ho LO-gos ho en to NO-mo ow-TON ghe-gram-ME-nos', gloss: 'but the word that is written in their Law must be fulfilled', note: 'ἵνα is purpose; no separate main verb is written; γεγραμμένος is a perfect participle.', href: '/lexicon/G4137' },
          { form: 'ὅτι ἐμίσησάν με δωρεάν', sound: 'HO-tee e-MEE-say-san me do-re-AN', gloss: 'they hated me without a cause', note: 'ἐμίσησαν is inside ὅτι, the quoted words.', href: '/lexicon/G1432' },
        ],
      },
      {
        title: 'He will bear witness',
        body: '15:26 ἔλθῃ is inside ὅταν. πέμψω is future inside the relative ὃν. ἐκπορεύεται is inside the relative ὃ. μαρτυρήσει is future and is the main verb, he will bear witness. 15:27 μαρτυρεῖτε is present, you bear witness, though the reader says will bear witness. ἐστε in the ὅτι is present, you are; the reader says you have been.',
        lines: [
          { form: 'Ὅταν ἔλθῃ ὁ παράκλητος ὃν ἐγὼ πέμψω ὑμῖν', sound: 'HO-tan EL-thay ho pa-RA-klay-tos hon e-GO PEM-pso hoo-MIN', gloss: 'when the Helper comes, whom I will send to you', note: 'ἔλθῃ is inside ὅταν; πέμψω is future inside the relative ὃν.', href: '/lexicon/G3875' },
          { form: 'ἐκεῖνος μαρτυρήσει περὶ ἐμοῦ', sound: 'e-KEE-nos mar-too-RAY-see pe-REE e-MOO', gloss: 'he will bear witness about me', note: 'μαρτυρήσει is future and is the main verb.', href: '/lexicon/G3140' },
          { form: 'καὶ ὑμεῖς δὲ μαρτυρεῖτε', sound: 'kahee hoo-MICE de mar-too-REE-te', gloss: 'and you also will bear witness', note: 'μαρτυρεῖτε is present, you bear witness; the reader says will bear witness.', href: '/lexicon/G3140' },
          { form: 'ὅτι ἀπ᾽ ἀρχῆς μετ᾽ ἐμοῦ ἐστε', sound: 'HO-tee ap ar-KHACE met e-MOO ES-te', gloss: 'because you have been with me from the beginning', note: 'ἐστε is present, you are; the reader says you have been.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 15:27, which present verb means you bear witness?', answer: 'μαρτυρεῖτε' },
      { prompt: 'In 15:24, which two perfect verbs mean have seen and have hated?', answer: 'ἑωράκασιν and μεμισήκασιν' },
      { prompt: 'In 15:27, is ἐστε present or perfect?', answer: 'Present, you are; the reader says you have been.' },
    ],
  }
}

function theHourIsComing(): CourseLesson {
  return {
    slug: 'the-hour-is-coming',
    title: 'The hour is coming',
    aim: 'Read John 16:1–4 and see that after ἔρχεται ὥρα the ἵνα tells what the hour is, not purpose.',
    practices: ['Read John 16:2 aloud and name the verb inside the ἵνα after ὥρα.', 'Read John 16:4 aloud and name the main verb of the last clause.'],
    passage: { reference: 'John 16:1–4', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'After ἔρχεται ὥρα',
        body: 'After ἔρχεται ὥρα, ἵνα tells what the hour is. It does not mean in order that.',
      },
    ],
    steps: [
      {
        title: 'Purpose and the main verb',
        body: 'λελάληκα is perfect and is the main verb. ἵνα is purpose, to keep you from falling away. σκανδαλισθῆτε is not the main verb.',
        lines: [
          { form: 'Ταῦτα λελάληκα ὑμῖν ἵνα μὴ σκανδαλισθῆτε', sound: 'TOW-ta le-LA-lay-ka hoo-MIN HEE-na MAY skan-da-lee-STHAY-te', gloss: 'I have said all these things to you to keep you from falling away', note: 'λελάληκα is perfect and is the main verb. ἵνα is purpose, to keep you from falling away. σκανδαλισθῆτε is not the main verb.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'The hour is coming',
        body: 'This ἵνα tells what the hour is. It is not purpose. δόξῃ is inside it. προσφέρειν is an infinitive. τῷ θεῷ is dative. This ἵνα tells what the hour is. It is not purpose. δόξῃ is inside it. προσφέρειν is an infinitive. τῷ θεῷ is dative.',
        lines: [
          { form: 'ἀποσυναγώγους ποιήσουσιν ὑμᾶς', sound: 'a-po-soo-na-GO-gooce poy-AY-soo-sin hoo-MAS', gloss: 'they will put you out of the synagogues', note: 'This ἵνα tells what the hour is. It is not purpose. δόξῃ is inside it. προσφέρειν is an infinitive. τῷ θεῷ is dative.', href: '/lexicon/G4160' },
          { form: 'ἔρχεται ὥρα ἵνα πᾶς ὁ ἀποκτείνας ὑμᾶς δόξῃ λατρείαν προσφέρειν τῷ θεῷ', sound: 'ER-khe-tahee HO-ra HEE-na PAS HO a-pok-TEE-nas hoo-MAS DO-xay lat-REE-an pro-SFE-rin TO the-O', gloss: 'the hour is coming when whoever kills you will think he is offering service to God', note: 'This ἵνα tells what the hour is. It is not purpose. δόξῃ is inside it. προσφέρειν is an infinitive. τῷ θεῷ is dative.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Remember that I told you',
        body: 'ποιήσουσιν is the main verb. ἔγνωσαν is aorist inside ὅτι. This ἵνα is purpose. ἔλθῃ is inside ὅταν. μνημονεύητε is inside ἵνα. εἶπον is inside ὅτι. εἶπον is the main verb. ἤμην is inside ὅτι.',
        lines: [
          { form: 'καὶ ταῦτα ποιήσουσιν ὅτι οὐκ ἔγνωσαν τὸν πατέρα οὐδὲ ἐμέ', sound: 'kahee TOW-ta poy-AY-soo-sin HO-tee OOK E-gno-san TON pa-TE-ra oo-DE e-ME', gloss: 'and they will do these things because they have not known the Father, nor me', note: 'ποιήσουσιν is the main verb. ἔγνωσαν is aorist inside ὅτι.', href: '/lexicon/G4160' },
          { form: 'ἵνα ὅταν ἔλθῃ ἡ ὥρα αὐτῶν μνημονεύητε αὐτῶν ὅτι ἐγὼ εἶπον ὑμῖν', sound: 'HEE-na HO-tan EL-thay HAY HO-ra ow-TON mnay-mo-NYOO-ay-te ow-TON HO-tee e-GO EE-pon hoo-MIN', gloss: 'that when their hour comes you may remember that I told them to you', note: 'This ἵνα is purpose. ἔλθῃ is inside ὅταν. μνημονεύητε is inside ἵνα. εἶπον is inside ὅτι.', href: '/lexicon/G3421' },
          { form: 'ταῦτα δὲ ὑμῖν ἐξ ἀρχῆς οὐκ εἶπον ὅτι μεθ᾽ ὑμῶν ἤμην', sound: 'TOW-ta DE hoo-MIN EX ar-KHACE OOK EE-pon HO-tee METH hoo-MON AY-mayn', gloss: 'I did not say these things to you from the beginning, because I was with you', note: 'εἶπον is the main verb. ἤμην is inside ὅτι.', href: '/lexicon/G2036' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 16:2, what does the ἵνα after ἔρχεται ὥρα do?', answer: 'It tells what the hour is. It is not purpose.' },
      { prompt: 'In 16:4, which verb is the main verb of the last clause?', answer: 'εἶπον.' },
      { prompt: 'In 16:1, what does ἵνα μὴ σκανδαλισθῆτε express?', answer: 'Purpose: to keep you from falling away.' },
    ],
  }
}

function ifIDoNotGo(): CourseLesson {
  return {
    slug: 'if-i-do-not-go',
    title: 'If I do not go away',
    aim: 'Read John 16:5–7 and see that ἐλεύσεται is future: he will come.',
    practices: ['Read John 16:7 aloud and name the main verb of the result clause.', 'Read John 16:5 aloud and name the verb inside ποῦ.'],
    passage: { reference: 'John 16:5–7', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'ἐλεύσεται',
        body: 'ἐλεύσεται is future: he will come.',
      },
    ],
    steps: [
      {
        title: 'Where are you going',
        body: 'ὑπάγω is the main verb. πέμψαντα is a participle, the one who sent. ἐρωτᾷ is the main verb. ὑπάγεις is inside ποῦ.',
        lines: [
          { form: 'νῦν δὲ ὑπάγω πρὸς τὸν πέμψαντά με', sound: 'NOON DE hoo-PA-go PROS TON PEM-psan-ta ME', gloss: 'but now I am going to him who sent me', note: 'ὑπάγω is the main verb. πέμψαντα is a participle, the one who sent.', href: '/lexicon/G5217' },
          { form: 'καὶ οὐδεὶς ἐξ ὑμῶν ἐρωτᾷ με ποῦ ὑπάγεις;', sound: 'kahee oo-DICE EX hoo-MON e-ro-TA ME POO hoo-PA-ghis', gloss: 'and none of you asks me, Where are you going?', note: 'ἐρωτᾷ is the main verb. ὑπάγεις is inside ποῦ.', href: '/lexicon/G2065' },
        ],
      },
      {
        title: 'Sorrow has filled your heart',
        body: 'πεπλήρωκεν is perfect and is the main verb. λελάληκα is inside ὅτι. τὴν καρδίαν is accusative. συμφέρει is the main verb. This ἵνα tells what is advantageous. It is not purpose. ἀπέλθω is inside it.',
        lines: [
          { form: 'ἀλλ᾽ ὅτι ταῦτα λελάληκα ὑμῖν ἡ λύπη πεπλήρωκεν ὑμῶν τὴν καρδίαν', sound: 'ALL HO-tee TOW-ta le-LA-lay-ka hoo-MIN HAY LOO-pay pe-PLAY-ro-ken hoo-MON TAYN kar-DEE-an', gloss: 'but because I have said these things to you, sorrow has filled your heart', note: 'πεπλήρωκεν is perfect and is the main verb. λελάληκα is inside ὅτι. τὴν καρδίαν is accusative.', href: '/lexicon/G4137' },
          { form: 'συμφέρει ὑμῖν ἵνα ἐγὼ ἀπέλθω', sound: 'soom-FE-ree hoo-MIN HEE-na e-GO a-PEL-tho', gloss: 'it is to your advantage that I go away', note: 'συμφέρει is the main verb. This ἵνα tells what is advantageous. It is not purpose. ἀπέλθω is inside it.', href: '/lexicon/G4851' },
        ],
      },
      {
        title: 'If I go, I will send him',
        body: 'ἐλεύσεται is future and is the main verb. ἀπέλθω is inside ἐάν. πέμψω is future and is the main verb. πορευθῶ is inside ἐάν.',
        lines: [
          { form: 'ἐὰν γὰρ μὴ ἀπέλθω ὁ παράκλητος οὐκ ἐλεύσεται πρὸς ὑμᾶς', sound: 'e-AN GAR MAY a-PEL-tho HO pa-RA-klay-tos OOK e-LYOO-se-tahee PROS hoo-MAS', gloss: 'for if I do not go away, the Helper will not come to you', note: 'ἐλεύσεται is future and is the main verb. ἀπέλθω is inside ἐάν.', href: '/lexicon/G2064' },
          { form: 'ἐὰν δὲ πορευθῶ πέμψω αὐτὸν πρὸς ὑμᾶς', sound: 'e-AN DE po-ryoo-THO PEM-pso ow-TON PROS hoo-MAS', gloss: 'but if I go, I will send him to you', note: 'πέμψω is future and is the main verb. πορευθῶ is inside ἐάν.', href: '/lexicon/G3992' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 16:7, what tense is ἐλεύσεται, and what does it mean?', answer: 'Future: he will come.' },
      { prompt: 'In 16:7, what does the ἵνα after συμφέρει tell?', answer: 'What is advantageous, that I go away. It is not purpose.' },
      { prompt: 'In 16:5, where is ὑπάγεις?', answer: 'Inside ποῦ, not the main verb.' },
    ],
  }
}

function heWillConvict(): CourseLesson {
  return {
    slug: 'he-will-convict',
    title: 'He will convict the world',
    aim: 'Read John 16:8–11 and see that κέκριται is perfect: the ruler is judged, a judgment that stands.',
    practices: ['Read John 16:11 aloud and name the tense of κέκριται.', 'Read John 16:8 aloud and name the main verb.'],
    passage: { reference: 'John 16:8–11', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'κέκριται',
        body: 'κέκριται is perfect: the ruler is judged, a judgment that stands.',
      },
    ],
    steps: [
      {
        title: 'When he comes',
        body: 'ἐλέγξει is future and is the main verb. ἐλθών is a participle. περὶ takes the genitive.',
        lines: [
          { form: 'καὶ ἐλθὼν ἐκεῖνος ἐλέγξει τὸν κόσμον περὶ ἁμαρτίας καὶ περὶ δικαιοσύνης καὶ περὶ κρίσεως', sound: 'kahee el-THON e-KEE-nos e-LENG-xee TON KOS-mon pe-REE ha-mar-TEE-as kahee pe-REE dee-kahee-o-SOO-nace kahee pe-REE KREE-se-oce', gloss: 'and when he comes, he will convict the world concerning sin and righteousness and judgment', note: 'ἐλέγξει is future and is the main verb. ἐλθών is a participle. περὶ takes the genitive.', href: '/lexicon/G1651' },
        ],
      },
      {
        title: 'Sin and righteousness',
        body: 'πιστεύουσιν is inside ὅτι. It is not the main verb. ὑπάγω and θεωρεῖτε are inside ὅτι. θεωρεῖτε is present. The reader’s English is you will see.',
        lines: [
          { form: 'περὶ ἁμαρτίας μέν ὅτι οὐ πιστεύουσιν εἰς ἐμέ', sound: 'pe-REE ha-mar-TEE-as MEN HO-tee OO pee-STYOO-oo-sin ICE e-ME', gloss: 'concerning sin, because they do not believe in me', note: 'πιστεύουσιν is inside ὅτι. It is not the main verb.', href: '/lexicon/G4100' },
          { form: 'περὶ δικαιοσύνης δέ ὅτι πρὸς τὸν πατέρα ὑπάγω καὶ οὐκέτι θεωρεῖτέ με', sound: 'pe-REE dee-kahee-o-SOO-nace DE HO-tee PROS TON pa-TE-ra hoo-PA-go kahee oo-KE-tee the-o-REE-te ME', gloss: 'concerning righteousness, because I go to the Father, and you will see me no longer', note: 'ὑπάγω and θεωρεῖτε are inside ὅτι. θεωρεῖτε is present. The reader’s English is you will see.', href: '/lexicon/G2334' },
        ],
      },
      {
        title: 'Judgment',
        body: 'κέκριται is perfect, is judged. It is inside ὅτι. τοῦ κόσμου is genitive.',
        lines: [
          { form: 'περὶ δὲ κρίσεως ὅτι ὁ ἄρχων τοῦ κόσμου τούτου κέκριται', sound: 'pe-REE DE KREE-se-oce HO-tee HO AR-khon TOO KOS-moo TOO-too KE-kree-tahee', gloss: 'concerning judgment, because the ruler of this world is judged', note: 'κέκριται is perfect, is judged. It is inside ὅτι. τοῦ κόσμου is genitive.', href: '/lexicon/G2919' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 16:11, what tense is κέκριται, and what does it mean?', answer: 'Perfect: is judged, a judgment that stands.' },
      { prompt: 'In 16:8, which verb is the main verb, and what is ἐλθών?', answer: 'ἐλέγξει is the main verb; ἐλθών is a participle.' },
      { prompt: 'In 16:9, where is πιστεύουσιν?', answer: 'Inside ὅτι, not the main verb.' },
    ],
  }
}

function heWillGuideYou(): CourseLesson {
  return {
    slug: 'he-will-guide-you',
    title: 'He will guide you into all the truth',
    aim: 'Read John 16:12–15 and see that in 16:15 λαμβάνει is present, inside ὅτι; the reader’s English is he will take.',
    practices: ['Read John 16:13 aloud and name the verb inside ὅσα.', 'Read John 16:15 aloud and name the tense of λαμβάνει.'],
    passage: { reference: 'John 16:12–15', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'λαμβάνει',
        body: 'In 16:15 λαμβάνει is present, inside ὅτι. The reader’s English is he will take.',
      },
    ],
    steps: [
      {
        title: 'Many things to say',
        body: 'ἔχω is the main verb of the first clause. λέγειν is an infinitive. δύνασθε is the main verb of the next clause. βαστάζειν is an infinitive.',
        lines: [
          { form: 'Ἔτι πολλὰ ἔχω ὑμῖν λέγειν ἀλλ᾽ οὐ δύνασθε βαστάζειν ἄρτι', sound: 'E-tee pol-LA E-kho hoo-MIN LE-ghin ALL OO DOO-na-sthe ba-STA-dzin AR-tee', gloss: 'I still have many things to say to you, but you cannot bear them now', note: 'ἔχω is the main verb of the first clause. λέγειν is an infinitive. δύνασθε is the main verb of the next clause. βαστάζειν is an infinitive.', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'He will guide you',
        body: 'ὁδηγήσει is future and is the main verb. ἔλθῃ is inside ὅταν. λαλήσει and ἀναγγελεῖ are future. ἀκούσει is inside ὅσα, not a main verb.',
        lines: [
          { form: 'ὅταν δὲ ἔλθῃ ἐκεῖνος τὸ πνεῦμα τῆς ἀληθείας ὁδηγήσει ὑμᾶς ἐν τῇ ἀληθείᾳ πάσῃ', sound: 'HO-tan DE EL-thay e-KEE-nos TO PNYOO-ma TAYS a-lay-THEE-as ho-day-GHAY-see hoo-MAS EN TAY a-lay-THEE-a PA-say', gloss: 'when the Spirit of truth comes, he will guide you into all the truth', note: 'ὁδηγήσει is future and is the main verb. ἔλθῃ is inside ὅταν.', href: '/lexicon/G3594' },
          { form: 'οὐ γὰρ λαλήσει ἀφ᾽ ἑαυτοῦ ἀλλ᾽ ὅσα ἀκούσει λαλήσει καὶ τὰ ἐρχόμενα ἀναγγελεῖ ὑμῖν', sound: 'OO GAR la-LAY-see AF he-ow-TOO ALL HO-sa a-KOO-see la-LAY-see kahee TA er-KHO-me-na a-nang-ghe-LEE hoo-MIN', gloss: 'for he will not speak on his own authority, but whatever he hears he will speak, and he will declare to you the things that are to come', note: 'λαλήσει and ἀναγγελεῖ are future. ἀκούσει is inside ὅσα, not a main verb.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'He will take what is mine',
        body: 'δοξάσει is future and is the main verb. λήμψεται and ἀναγγελεῖ are inside ὅτι. εἶπον is the main verb. λαμβάνει is present inside ὅτι. The reader’s English is will take. ἀναγγελεῖ is future and is also inside ὅτι.',
        lines: [
          { form: 'ἐκεῖνος ἐμὲ δοξάσει ὅτι ἐκ τοῦ ἐμοῦ λήμψεται καὶ ἀναγγελεῖ ὑμῖν', sound: 'e-KEE-nos e-ME do-XA-see HO-tee EK TOO e-MOO LAYM-pse-tahee kahee a-nang-ghe-LEE hoo-MIN', gloss: 'he will glorify me, for he will take what is mine and declare it to you', note: 'δοξάσει is future and is the main verb. λήμψεται and ἀναγγελεῖ are inside ὅτι.', href: '/lexicon/G1392' },
          { form: 'εἶπον ὅτι ἐκ τοῦ ἐμοῦ λαμβάνει καὶ ἀναγγελεῖ ὑμῖν', sound: 'EE-pon HO-tee EK TOO e-MOO lam-BA-nee kahee a-nang-ghe-LEE hoo-MIN', gloss: 'I said that he will take what is mine and declare it to you', note: 'εἶπον is the main verb. λαμβάνει is present inside ὅτι. The reader’s English is will take. ἀναγγελεῖ is future and is also inside ὅτι.', href: '/lexicon/G2983' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 16:15, what tense is λαμβάνει, and where does it stand?', answer: 'Present, inside ὅτι. The reader’s English is will take.' },
      { prompt: 'In 16:13, where is ἀκούσει?', answer: 'Inside ὅσα, not a main verb.' },
      { prompt: 'In 16:14, which verb is the main verb?', answer: 'δοξάσει.' },
    ],
  }
}

function aLittleWhile(): CourseLesson {
  return {
    slug: 'a-little-while',
    title: 'A little while',
    aim: 'Read John 16:16–19 and see that ὄψεσθε is future, you will see.',
    practices: ['Read John 16:16 aloud and name the future verb ὄψεσθε.', 'Read John 16:19 aloud and name the main verb ἔγνω.'],
    passage: { reference: 'John 16:16–19', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Future ὄψεσθε',
        body: 'ὄψεσθε is future: you will see. θεωρεῖτε is present, though the reader says you will see me no longer.',
      },
    ],
    steps: [
      {
        title: 'A little while',
        body: 'θεωρεῖτε is present. The reader’s English is you will see me no longer. ὄψεσθε is future, you will see, and it is the main verb of the second clause.',
        lines: [
          { form: 'μικρὸν καὶ οὐκέτι θεωρεῖτέ με καὶ πάλιν μικρὸν καὶ ὄψεσθέ με', sound: 'mee-KRON kahee oo-KE-tee the-o-REE-te ME kahee PA-lin mee-KRON kahee O-pse-sthe ME', gloss: 'A little while, and you will see me no longer; and again a little while, and you will see me', note: 'θεωρεῖτε is present. The reader’s English is you will see me no longer. ὄψεσθε is future, you will see, and it is the main verb of the second clause.', href: '/lexicon/G3700' },
        ],
      },
      {
        title: 'What is this?',
        body: 'εἶπαν is the main verb. ἐστιν is inside the question. λέγει is inside the relative ὃ. ἔλεγον is imperfect, they were saying. οἴδαμεν is the main verb of the next clause. λαλεῖ is inside τί.',
        lines: [
          { form: 'εἶπαν οὖν ἐκ τῶν μαθητῶν αὐτοῦ πρὸς ἀλλήλους τί ἐστιν τοῦτο ὃ λέγει ἡμῖν', sound: 'EE-pan OON EK TON ma-thay-TON ow-TOO PROS al-LAY-looce TEE E-stin TOO-to HO LE-ghee hay-MIN', gloss: 'So some of his disciples said to one another, What is this that he says to us', note: 'εἶπαν is the main verb. ἐστιν is inside the question. λέγει is inside the relative ὃ.', href: '/lexicon/G2036' },
          { form: 'ἔλεγον οὖν τί ἐστιν τοῦτο ὃ λέγει τὸ μικρόν; οὐκ οἴδαμεν τί λαλεῖ', sound: 'E-le-gon OON TEE E-stin TOO-to HO LE-ghee TO mee-KRON OOK OY-da-men TEE la-LEE', gloss: 'So they were saying, What does he mean by a little while? We do not know what he is talking about', note: 'ἔλεγον is imperfect, they were saying. οἴδαμεν is the main verb of the next clause. λαλεῖ is inside τί.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Jesus knew',
        body: 'ἔγνω is the main verb. ἤθελον is inside ὅτι. ἐρωτᾶν is an infinitive. εἶπεν is the main verb of the next clause.',
        lines: [
          { form: 'Ἔγνω ὁ Ἰησοῦς ὅτι ἤθελον αὐτὸν ἐρωτᾶν καὶ εἶπεν αὐτοῖς', sound: 'E-gno HO ee-ay-SOOS HO-tee AY-the-lon ow-TON e-ro-TAN kahee EE-pen ow-TOICE', gloss: 'Jesus knew that they wanted to ask him, so he said to them', note: 'ἔγνω is the main verb. ἤθελον is inside ὅτι. ἐρωτᾶν is an infinitive. εἶπεν is the main verb of the next clause.', href: '/lexicon/G1097' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 16:16, what tense is ὄψεσθε, and what does it mean?', answer: 'Future: you will see.' },
      { prompt: 'In John 16:17, what is the main verb, and where is ἐστιν?', answer: 'εἶπαν is the main verb; ἐστιν is inside the question.' },
      { prompt: 'In John 16:19, what is the main verb, and what is ἤθελον?', answer: 'ἔγνω is the main verb; ἤθελον is inside ὅτι.' },
    ],
  }
}

function sorrowToJoy(): CourseLesson {
  return {
    slug: 'sorrow-to-joy',
    title: 'Your sorrow will turn into joy',
    aim: 'Read John 16:20–24 and see that ᾖ πεπληρωμένη is a form of εἰμί with a perfect participle: may be full.',
    practices: ['Read John 16:22 aloud and name the main verb αἴρει.', 'Read John 16:24 aloud and name the purpose ἵνα.'],
    passage: { reference: 'John 16:20–24', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'ᾖ πεπληρωμένη',
        body: 'ᾖ πεπληρωμένη is a form of εἰμί with a perfect participle: may be full. The ἵνα in 16:24 is purpose.',
      },
    ],
    steps: [
      {
        title: 'You will weep',
        body: 'λέγω is the main verb. κλαύσετε and θρηνήσετε are future inside ὅτι. These verbs continue inside the ὅτι of λέγω. λυπηθήσεσθε is future passive, you will be sorrowful.',
        lines: [
          { form: 'Ἀμὴν ἀμὴν λέγω ὑμῖν ὅτι κλαύσετε καὶ θρηνήσετε ὑμεῖς', sound: 'a-MAYN a-MAYN LE-go hoo-MIN HO-tee KLOW-se-te kahee thray-NAY-se-te hoo-MICE', gloss: 'Truly, truly, I say to you, you will weep and lament', note: 'λέγω is the main verb. κλαύσετε and θρηνήσετε are future inside ὅτι.', href: '/lexicon/G3004' },
          { form: 'ὁ δὲ κόσμος χαρήσεται ὑμεῖς λυπηθήσεσθε ἀλλ᾽ ἡ λύπη ὑμῶν εἰς χαρὰν γενήσεται', sound: 'HO DE KOS-mos kha-RAY-se-tahee hoo-MICE loo-pay-THAY-se-sthe ALL HAY LOO-pay hoo-MON ICE kha-RAN ghe-NAY-se-tahee', gloss: 'but the world will rejoice. You will be sorrowful, but your sorrow will turn into joy', note: 'These verbs continue inside the ὅτι of λέγω. λυπηθήσεσθε is future passive, you will be sorrowful.', href: '/lexicon/G3076' },
        ],
      },
      {
        title: 'When a woman gives birth',
        body: 'τίκτῃ is inside ὅταν. ἔχει is the main verb. ἦλθεν is inside ὅτι. γεννήσῃ is inside ὅταν. μνημονεύει is the main verb. τῆς θλίψεως is genitive. ἐγεννήθη is inside ὅτι. ἔχετε is present and is the main verb of the first clause. ὄψομαι and χαρήσεται are future main verbs of the next clauses.',
        lines: [
          { form: 'ἡ γυνὴ ὅταν τίκτῃ λύπην ἔχει ὅτι ἦλθεν ἡ ὥρα αὐτῆς', sound: 'HAY goo-NAY HO-tan TIK-tay LOO-payn E-khee HO-tee AYL-then HAY HO-ra ow-TACE', gloss: 'When a woman is giving birth, she has sorrow because her hour has come', note: 'τίκτῃ is inside ὅταν. ἔχει is the main verb. ἦλθεν is inside ὅτι.', href: '/lexicon/G2192' },
          { form: 'ὅταν δὲ γεννήσῃ τὸ παιδίον οὐκέτι μνημονεύει τῆς θλίψεως διὰ τὴν χαράν ὅτι ἐγεννήθη ἄνθρωπος εἰς τὸν κόσμον', sound: 'HO-tan DE ghen-NAY-say TO pahee-DEE-on oo-KE-tee mnay-mo-NYOO-ee TAYS THLEE-pse-oce dee-A TAYN kha-RAN HO-tee e-ghen-NAY-thay AN-thro-pos ICE TON KOS-mon', gloss: 'but when she has delivered the baby, she no longer remembers the anguish, for joy that a human being has been born into the world', note: 'γεννήσῃ is inside ὅταν. μνημονεύει is the main verb. τῆς θλίψεως is genitive. ἐγεννήθη is inside ὅτι.', href: '/lexicon/G3421' },
          { form: 'Καὶ ὑμεῖς οὖν νῦν μὲν λύπην ἔχετε πάλιν δὲ ὄψομαι ὑμᾶς καὶ χαρήσεται ὑμῶν ἡ καρδία', sound: 'kahee hoo-MICE OON NOON MEN LOO-payn E-khe-te PA-lin DE O-pso-mahee hoo-MAS kahee kha-RAY-se-tahee hoo-MON HAY kar-DEE-a', gloss: 'So also you have sorrow now, but I will see you again, and your hearts will rejoice', note: 'ἔχετε is present and is the main verb of the first clause. ὄψομαι and χαρήσεται are future main verbs of the next clauses.', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Ask and receive',
        body: 'αἴρει is present and is the main verb. The reader’s English is will take. τὴν χαρὰν is accusative. αἰτήσητε is inside ἄν. δώσει is future and is the main verb of the promise. ᾐτήσατε is aorist and is the main verb. αἰτεῖτε is a command. λήμψεσθε is future. This ἵνα is purpose. ᾖ is inside it. πεπληρωμένη is a perfect participle, full.',
        lines: [
          { form: 'καὶ τὴν χαρὰν ὑμῶν οὐδεὶς αἴρει ἀφ᾽ ὑμῶν', sound: 'kahee TAYN kha-RAN hoo-MON oo-DICE AHEE-ree AF hoo-MON', gloss: 'and no one will take your joy from you', note: 'αἴρει is present and is the main verb. The reader’s English is will take. τὴν χαρὰν is accusative.', href: '/lexicon/G142' },
          { form: 'Ἀμὴν ἀμὴν λέγω ὑμῖν ἄν τι αἰτήσητε τὸν πατέρα ἐν τῷ ὀνόματί μου δώσει ὑμῖν', sound: 'a-MAYN a-MAYN LE-go hoo-MIN AN TEE ahee-TAY-say-te TON pa-TE-ra EN TO o-NO-ma-tee MOO DO-see hoo-MIN', gloss: 'Truly, truly, I say to you, whatever you ask of the Father in my name, he will give it to you', note: 'αἰτήσητε is inside ἄν. δώσει is future and is the main verb of the promise.', href: '/lexicon/G1325' },
          { form: 'ἕως ἄρτι οὐκ ᾐτήσατε οὐδὲν ἐν τῷ ὀνόματί μου αἰτεῖτε καὶ λήμψεσθε', sound: 'HE-os AR-tee OOK ay-TAY-sa-te oo-DEN EN TO o-NO-ma-tee MOO ahee-TEE-te kahee LAYM-pse-sthe', gloss: 'Until now you have asked nothing in my name. Ask, and you will receive', note: 'ᾐτήσατε is aorist and is the main verb. αἰτεῖτε is a command. λήμψεσθε is future.', href: '/lexicon/G154' },
          { form: 'ἵνα ἡ χαρὰ ὑμῶν ᾖ πεπληρωμένη', sound: 'HEE-na HAY kha-RA hoo-MON AY pe-play-ro-ME-nay', gloss: 'that your joy may be full', note: 'This ἵνα is purpose. ᾖ is inside it. πεπληρωμένη is a perfect participle, full.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 16:20, why is λέγω the main verb?', answer: 'The futures stand inside ὅτι after λέγω.' },
      { prompt: 'In John 16:22, what tense is αἴρει, and what does the reader say?', answer: 'αἴρει is present; the reader says will take.' },
      { prompt: 'In John 16:24, what is the ἵνα, and what is ᾖ πεπληρωμένη?', answer: 'The ἵνα is purpose; ᾖ πεπληρωμένη is a form of εἰμί with a perfect participle: may be full.' },
    ],
  }
}

function inFigures(): CourseLesson {
  return {
    slug: 'in-figures',
    title: 'In figures of speech',
    aim: 'Read John 16:25–28 and see that πεφιλήκατε and πεπιστεύκατε are perfect: you have loved and have believed.',
    practices: ['Read John 16:27 aloud and name the two perfects πεφιλήκατε and πεπιστεύκατε.', 'Read John 16:28 aloud and name the perfect ἐλήλυθα.'],
    passage: { reference: 'John 16:25–28', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Two perfects',
        body: 'πεφιλήκατε and πεπιστεύκατε are perfect: you have loved and have believed. They stand inside ὅτι after φιλεῖ.',
      },
    ],
    steps: [
      {
        title: 'I have said these things',
        body: 'λελάληκα is perfect and is the main verb. ἔρχεται is the main verb. λαλήσω and ἀπαγγελῶ are future inside ὅτε.',
        lines: [
          { form: 'Ταῦτα ἐν παροιμίαις λελάληκα ὑμῖν', sound: 'TOW-ta EN pa-roy-MEE-aheece le-LA-lay-ka hoo-MIN', gloss: 'I have said these things to you in figures of speech', note: 'λελάληκα is perfect and is the main verb.', href: '/lexicon/G2980' },
          { form: 'ἔρχεται ὥρα ὅτε οὐκέτι ἐν παροιμίαις λαλήσω ὑμῖν ἀλλὰ παρρησίᾳ περὶ τοῦ πατρὸς ἀπαγγελῶ ὑμῖν', sound: 'ER-khe-tahee HO-ra HO-te oo-KE-tee EN pa-roy-MEE-aheece la-LAY-so hoo-MIN al-LA par-ray-SEE-a pe-REE TOO pat-ROS a-pang-ghe-LO hoo-MIN', gloss: 'The hour is coming when I will no longer speak to you in figures of speech but will tell you plainly about the Father', note: 'ἔρχεται is the main verb. λαλήσω and ἀπαγγελῶ are future inside ὅτε.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'In that day',
        body: 'αἰτήσεσθε is future and is the main verb of the first clause. λέγω is the main verb of the next. ἐρωτήσω is inside ὅτι. φιλεῖ is the main verb. πεφιλήκατε and πεπιστεύκατε are perfect inside ὅτι. ἐξῆλθον is inside the second ὅτι.',
        lines: [
          { form: 'ἐν ἐκείνῃ τῇ ἡμέρᾳ ἐν τῷ ὀνόματί μου αἰτήσεσθε καὶ οὐ λέγω ὑμῖν ὅτι ἐγὼ ἐρωτήσω τὸν πατέρα περὶ ὑμῶν', sound: 'EN e-KEE-nay TAY hay-ME-ra EN TO o-NO-ma-tee MOO ahee-TAY-se-sthe kahee OO LE-go hoo-MIN HO-tee e-GO e-ro-TAY-so TON pa-TE-ra pe-REE hoo-MON', gloss: 'In that day you will ask in my name, and I do not say to you that I will ask the Father on your behalf', note: 'αἰτήσεσθε is future and is the main verb of the first clause. λέγω is the main verb of the next. ἐρωτήσω is inside ὅτι.', href: '/lexicon/G154' },
          { form: 'αὐτὸς γὰρ ὁ πατὴρ φιλεῖ ὑμᾶς ὅτι ὑμεῖς ἐμὲ πεφιλήκατε καὶ πεπιστεύκατε ὅτι ἐγὼ παρὰ τοῦ θεοῦ ἐξῆλθον', sound: 'ow-TOS GAR HO pa-TAYR fee-LEE hoo-MAS HO-tee hoo-MICE e-ME pe-fee-LAY-ka-te kahee pe-pee-STYOO-ka-te HO-tee e-GO pa-RA TOO the-OO e-XAYL-thon', gloss: 'for the Father himself loves you, because you have loved me and have believed that I came from God', note: 'φιλεῖ is the main verb. πεφιλήκατε and πεπιστεύκατε are perfect inside ὅτι. ἐξῆλθον is inside the second ὅτι.', href: '/lexicon/G5368' },
        ],
      },
      {
        title: 'I came and have come',
        body: 'ἐξῆλθον is aorist, I came. ἐλήλυθα is perfect, I have come. ἀφίημι and πορεύομαι are present. Each is a main verb of its clause.',
        lines: [
          { form: 'ἐξῆλθον παρὰ τοῦ πατρὸς καὶ ἐλήλυθα εἰς τὸν κόσμον πάλιν ἀφίημι τὸν κόσμον καὶ πορεύομαι πρὸς τὸν πατέρα', sound: 'e-XAYL-thon pa-RA TOO pat-ROS kahee e-LAY-loo-tha ICE TON KOS-mon PA-lin a-FEE-ay-mee TON KOS-mon kahee po-RYOO-o-mahee PROS TON pa-TE-ra', gloss: 'I came from the Father and have come into the world, and now I am leaving the world and going to the Father', note: 'ἐξῆλθον is aorist, I came. ἐλήλυθα is perfect, I have come. ἀφίημι and πορεύομαι are present. Each is a main verb of its clause.', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 16:25, what is the main verb, and what tense is it?', answer: 'λελάληκα is the main verb, and it is perfect.' },
      { prompt: 'In John 16:27, what are the two perfects, and where do they stand?', answer: 'πεφιλήκατε and πεπιστεύκατε; they stand inside ὅτι after φιλεῖ.' },
      { prompt: 'In John 16:28, what is ἐλήλυθα, and what are ἀφίημι and πορεύομαι?', answer: 'ἐλήλυθα is perfect, I have come; ἀφίημι and πορεύομαι are present main verbs.' },
    ],
  }
}

function iHaveOvercome(): CourseLesson {
  return {
    slug: 'i-have-overcome',
    title: 'I have overcome the world',
    aim: 'Read John 16:29–33 and see that νενίκηκα is perfect: I have overcome.',
    practices: ['Read John 16:32 aloud and name the ἵνα that tells what the hour is.', 'Read John 16:33 aloud and name the perfect νενίκηκα.'],
    passage: { reference: 'John 16:29–33', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Perfect νενίκηκα',
        body: 'νενίκηκα is perfect: I have overcome. The ἵνα in 16:33 is purpose.',
      },
    ],
    steps: [
      {
        title: 'Now you are speaking plainly',
        body: 'λέγουσιν is present. The reader’s English is said. λαλεῖς and λέγεις are present. οἴδαμεν is the main verb. οἶδας is inside ὅτι. This ἵνα tells what the need is. It is not purpose. ἐρωτᾷ is inside it. πιστεύομεν is the main verb. ἐξῆλθες is inside ὅτι.',
        lines: [
          { form: 'Λέγουσιν οἱ μαθηταὶ αὐτοῦ ἴδε νῦν ἐν παρρησίᾳ λαλεῖς καὶ παροιμίαν οὐδεμίαν λέγεις', sound: 'LE-goo-sin HOY ma-thay-TAHEE ow-TOO EE-de NOON EN par-ray-SEE-a la-LICE kahee pa-roy-MEE-an oo-de-MEE-an LE-ghice', gloss: 'His disciples said, Ah, now you are speaking plainly and not using figurative speech', note: 'λέγουσιν is present. The reader’s English is said. λαλεῖς and λέγεις are present.', href: '/lexicon/G3004' },
          { form: 'νῦν οἴδαμεν ὅτι οἶδας πάντα καὶ οὐ χρείαν ἔχεις ἵνα τίς σε ἐρωτᾷ', sound: 'NOON OY-da-men HO-tee OY-das PAN-ta kahee OO KHREE-an E-khice HEE-na TIS SE e-ro-TA', gloss: 'Now we know that you know all things and do not need anyone to question you', note: 'οἴδαμεν is the main verb. οἶδας is inside ὅτι. This ἵνα tells what the need is. It is not purpose. ἐρωτᾷ is inside it.', href: '/lexicon/G1492' },
          { form: 'ἐν τούτῳ πιστεύομεν ὅτι ἀπὸ θεοῦ ἐξῆλθες', sound: 'EN TOO-to pee-STYOO-o-men HO-tee a-PO the-OO e-XAYL-thes', gloss: 'this is why we believe that you came from God', note: 'πιστεύομεν is the main verb. ἐξῆλθες is inside ὅτι.', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'The hour has come',
        body: 'ἀπεκρίθη is the main verb. πιστεύετε is present, the question. ἔρχεται is present and ἐλήλυθεν is perfect. This ἵνα tells what the hour is. It is not purpose. σκορπισθῆτε and ἀφῆτε are inside it. εἰμί is the main verb. ἐστιν is inside ὅτι.',
        lines: [
          { form: 'ἀπεκρίθη αὐτοῖς Ἰησοῦς ἄρτι πιστεύετε;', sound: 'a-pe-KREE-thay ow-TOICE ee-ay-SOOS AR-tee pee-STYOO-e-te', gloss: 'Jesus answered them, Do you now believe?', note: 'ἀπεκρίθη is the main verb. πιστεύετε is present, the question.', href: '/lexicon/G611' },
          { form: 'ἰδοὺ ἔρχεται ὥρα καὶ ἐλήλυθεν ἵνα σκορπισθῆτε ἕκαστος εἰς τὰ ἴδια κἀμὲ μόνον ἀφῆτε', sound: 'ee-DOO ER-khe-tahee HO-ra kahee e-LAY-loo-then HEE-na skor-pee-STHAY-te HE-ka-stos ICE TA EE-dee-a ka-ME MO-non a-FAY-te', gloss: 'Behold, the hour is coming, indeed it has come, when you will be scattered, each to his own home, and will leave me alone', note: 'ἔρχεται is present and ἐλήλυθεν is perfect. This ἵνα tells what the hour is. It is not purpose. σκορπισθῆτε and ἀφῆτε are inside it.', href: '/lexicon/G4650' },
          { form: 'καὶ οὐκ εἰμὶ μόνος ὅτι ὁ πατὴρ μετ᾽ ἐμοῦ ἐστιν', sound: 'kahee OOK ee-MEE MO-nos HO-tee HO pa-TAYR MET e-MOO E-stin', gloss: 'Yet I am not alone, for the Father is with me', note: 'εἰμί is the main verb. ἐστιν is inside ὅτι.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Take heart',
        body: 'λελάληκα is perfect and is the main verb. This ἵνα is purpose. ἔχητε is inside it. ἔχετε is present. The reader’s English is you will have. θαρσεῖτε is a command. νενίκηκα is perfect, I have overcome, and it is the main verb of that clause.',
        lines: [
          { form: 'ταῦτα λελάληκα ὑμῖν ἵνα ἐν ἐμοὶ εἰρήνην ἔχητε', sound: 'TOW-ta le-LA-lay-ka hoo-MIN HEE-na EN e-MOY ee-RAY-nayn E-khay-te', gloss: 'I have said these things to you, that in me you may have peace', note: 'λελάληκα is perfect and is the main verb. This ἵνα is purpose. ἔχητε is inside it.', href: '/lexicon/G2980' },
          { form: 'ἐν τῷ κόσμῳ θλῖψιν ἔχετε ἀλλὰ θαρσεῖτε ἐγὼ νενίκηκα τὸν κόσμον', sound: 'EN TO KOS-mo THLEE-psin E-khe-te al-LA thar-SEE-te e-GO ne-NEE-kay-ka TON KOS-mon', gloss: 'In the world you will have tribulation. But take heart; I have overcome the world', note: 'ἔχετε is present. The reader’s English is you will have. θαρσεῖτε is a command. νενίκηκα is perfect, I have overcome, and it is the main verb of that clause.', href: '/lexicon/G3528' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 16:30, what is the main verb, and where is ἐξῆλθες?', answer: 'πιστεύομεν is the main verb; ἐξῆλθες is inside ὅτι.' },
      { prompt: 'In John 16:32, what does the ἵνα after ὥρα tell?', answer: 'It tells what the hour is, not purpose; σκορπισθῆτε and ἀφῆτε are inside it.' },
      { prompt: 'In John 16:33, what is νενίκηκα, and what is the ἵνα?', answer: 'νενίκηκα is perfect, I have overcome; the ἵνα is purpose.' },
    ],
  }
}

function beforeTheWorld(): CourseLesson {
  return {
    slug: 'before-the-world',
    title: 'Before the world existed',
    aim: 'Recognize an articular infinitive and distinguish purpose ἵνα from ἵνα that tells what something is.',
    practices: ['Read John 17:1 and mark the aorist imperative δόξασόν.', 'Read John 17:5 and mark the infinitive εἶναι.'],
    passage: { reference: 'John 17:1–5', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Articular infinitive',
        body: 'πρὸ τοῦ τὸν κόσμον εἶναι means before the world existed. The article τοῦ marks the infinitive εἶναι, and τὸν κόσμον is its accusative subject. The infinitive is not a main verb.',
      },
    ],
    steps: [
      {
        title: 'Lifting eyes and asking glory',
        body: 'Jesus lifts his eyes to heaven and speaks to the Father. He asks for glory, and the request has a purpose. The purpose is that the Son may glorify the Father.',
        lines: [
          { form: 'ἐπάρας τοὺς ὀφθαλμοὺς αὐτοῦ εἰς τὸν οὐρανὸν', sound: 'e-PA-ras TOOCE of-thal-MOOCE ow-TOO ICE TON oo-ra-NON', gloss: 'he lifted up his eyes to heaven', note: 'ἐπάρας is an aorist participle, having lifted. εἶπεν is the main verb.', href: '/lexicon/G1869' },
          { form: 'εἶπεν πάτερ ἐλήλυθεν ἡ ὥρα δόξασόν σου τὸν υἱόν ἵνα ὁ υἱὸς δοξάσῃ σέ', sound: 'EE-pen PA-ter e-LAY-loo-then HAY HO-ra DO-xa-son SOO TON hwee-ON HEE-na HO hwee-OS do-XA-say SE', gloss: 'Father, the hour has come; glorify your Son that the Son may glorify you', note: 'ἐλήλυθεν is perfect, has come. δόξασόν is an aorist imperative, glorify. This ἵνα is purpose. δοξάσῃ is inside it.', href: '/lexicon/G1392' },
        ],
      },
      {
        title: 'Authority and eternal life',
        body: 'The Father gave the Son authority over all flesh. The purpose is to give eternal life to those whom the Father has given him. Then Jesus says what eternal life is.',
        lines: [
          { form: 'καθὼς ἔδωκας αὐτῷ ἐξουσίαν πάσης σαρκός ἵνα πᾶν ὃ δέδωκας αὐτῷ δώσῃ αὐτοῖς ζωὴν', sound: 'ka-THOCE E-do-kas ow-TO e-xoo-SEE-an PA-sace sar-KOS HEE-na PAN HO DE-do-kas ow-TO DO-say ow-TOICE dzo-AYN', gloss: 'since you have given him authority over all flesh, to give eternal life to all whom you have given him', note: 'ἔδωκας is the main verb. This ἵνα is purpose, to give. δώσῃ is inside it. ὃ δέδωκας is relative. πάσης σαρκός is genitive.', href: '/lexicon/G1325' },
          { form: 'αὕτη δέ ἐστιν ἡ αἰώνιος ζωὴ ἵνα γινώσκωσιν σὲ τὸν μόνον ἀληθινὸν θεὸν καὶ ὃν ἀπέστειλας Ἰησοῦν Χριστόν', sound: 'HOW-tay DE E-stin HAY ahee-O-nee-os dzo-AY HEE-na ghee-NO-sko-sin SE TON MO-non a-lay-thee-NON the-ON kahee HON a-PE-stee-las ee-ay-SOON khree-STON', gloss: 'And this is eternal life, that they know you, the only true God, and Jesus Christ whom you have sent', note: 'ἐστιν is the main verb. This ἵνα tells what eternal life is. It is not purpose. γινώσκωσιν is inside it. ὃν ἀπέστειλας is relative.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Glory before the world',
        body: 'Jesus says he glorified the Father on earth by finishing the work given to him. He asks to be glorified with the glory he had before the world existed. The last line names that time with an articular infinitive.',
        lines: [
          { form: 'ἐγώ σε ἐδόξασα ἐπὶ τῆς γῆς τὸ ἔργον τελειώσας ὃ δέδωκάς μοι ἵνα ποιήσω', sound: 'e-GO SE e-DO-xa-sa e-PEE TAYS GHAYS TO ER-gon te-lee-O-sas HO DE-do-kas MOY HEE-na poy-AY-so', gloss: 'I glorified you on earth, having accomplished the work that you gave me to do', note: 'ἐδόξασα is the main verb. τελειώσας is an aorist participle. ὃ δέδωκας is relative. ποιήσω is inside ἵνα, purpose, to do.', href: '/lexicon/G1392' },
          { form: 'πρὸ τοῦ τὸν κόσμον εἶναι', sound: 'PRO TOO TON KOS-mon EE-nahee', gloss: 'before the world existed', note: 'εἶναι is an infinitive with the article. It is not a main verb. τὸν κόσμον is accusative, the subject of the infinitive.', href: '/lexicon/G1511' },
          { form: 'παρὰ σεαυτῷ τῇ δόξῃ ᾗ εἶχον', sound: 'pa-RA se-ow-TO TAY DO-xay HAY EE-khon', gloss: 'with the glory that I had with you', note: 'ᾗ is a relative, dative. εἶχον is inside the relative, not the main verb.', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 17:1, what is the force of δόξασόν?', answer: 'It is an aorist imperative, glorify.' },
      { prompt: 'In John 17:3, does ἵνα state purpose?', answer: 'No. It tells what eternal life is.' },
      { prompt: 'In John 17:5, what is the case and role of τὸν κόσμον?', answer: 'It is accusative, the subject of the infinitive εἶναι.' },
    ],
  }
}

function theyHaveKept(): CourseLesson {
  return {
    slug: 'they-have-kept',
    title: 'They have kept your word',
    aim: 'Recognize perfect main verbs and track relative and ὅτι clauses.',
    practices: ['Read John 17:6 and mark the perfect τετήρηκαν.', 'Read John 17:8 and mark the inner ὅτι clauses.'],
    passage: { reference: 'John 17:6–8', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Perfect main verbs',
        body: 'τετήρηκαν is perfect: they have kept. It is a main verb of its own clause. In the next verse ἔγνωκαν is also perfect, and εἰσιν stands inside ὅτι.',
      },
    ],
    steps: [
      {
        title: 'Name manifested, word kept',
        body: 'Jesus says he manifested the Father\'s name to the people given to him. They belonged to the Father, and he gave them to Jesus. They have kept the Father\'s word.',
        lines: [
          { form: 'Ἐφανέρωσά σου τὸ ὄνομα τοῖς ἀνθρώποις οὓς ἔδωκάς μοι ἐκ τοῦ κόσμου', sound: 'e-fa-NE-ro-sa SOO TO O-no-ma TOICE an-THRO-poice HOOS E-do-kas MOY EK TOO KOS-moo', gloss: 'I have manifested your name to the people whom you gave me out of the world', note: 'ἐφανέρωσα is aorist and is the main verb. οὓς is relative. ἔδωκας is inside the relative.', href: '/lexicon/G5319' },
          { form: 'σοὶ ἦσαν κἀμοὶ αὐτοὺς ἔδωκας καὶ τὸν λόγον σου τετήρηκαν', sound: 'SOY AY-san ka-MOY ow-TOOCE E-do-kas kahee TON LO-gon SOO te-TAY-ray-kan', gloss: 'Yours they were, and you gave them to me, and they have kept your word', note: 'ἦσαν, ἔδωκας, and τετήρηκαν are main verbs of their clauses. τετήρηκαν is perfect, they have kept.', href: '/lexicon/G5083' },
        ],
      },
      {
        title: 'Knowing what is from the Father',
        body: 'Now they know that everything given to Jesus is from the Father. The main verb is perfect, and the clause after ὅτι holds εἰσιν.',
        lines: [
          { form: 'νῦν ἔγνωκαν ὅτι πάντα ὅσα δέδωκάς μοι παρὰ σοῦ εἰσιν', sound: 'NOON E-gno-kan HO-tee PAN-ta HO-sa DE-do-kas MOY pa-RA SOO EE-sin', gloss: 'Now they know that everything that you have given me is from you', note: 'ἔγνωκαν is perfect and is the main verb. εἰσιν is inside ὅτι. δέδωκας is inside ὅσα.', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'Words received and believed',
        body: 'The verse opens with ὅτι, for. Jesus says he gave them the words the Father gave him, and they received them. They came to know and believe that Jesus came from the Father and was sent by him.',
        lines: [
          { form: 'ὅτι τὰ ῥήματα ἃ ἔδωκάς μοι δέδωκα αὐτοῖς', sound: 'HO-tee TA HRAY-ma-ta HA E-do-kas MOY DE-do-ka ow-TOICE', gloss: 'For I have given them the words that you gave me', note: 'The verse opens with ὅτι, for. δέδωκα stands inside it. ἃ ἔδωκας is relative.', href: '/lexicon/G1325' },
          { form: 'καὶ αὐτοὶ ἔλαβον καὶ ἔγνωσαν ἀληθῶς ὅτι παρὰ σοῦ ἐξῆλθον καὶ ἐπίστευσαν ὅτι σύ με ἀπέστειλας', sound: 'kahee ow-TOY E-la-bon kahee E-gno-san a-lay-THOCE HO-tee pa-RA SOO e-XAYL-thon kahee e-PEE-styoo-san HO-tee SOO ME a-PE-stee-las', gloss: 'and they have received them and have come to know in truth that I came from you; and they have believed that you sent me', note: 'ἔλαβον and ἔγνωσαν continue inside that ὅτι. ἐξῆλθον and ἀπέστειλας stand inside the inner ὅτι clauses.', href: '/lexicon/G2983' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 17:6, what is the force of τετήρηκαν?', answer: 'It is perfect, they have kept.' },
      { prompt: 'In John 17:7, where does εἰσιν stand?', answer: 'It is inside ὅτι.' },
      { prompt: 'In John 17:8, what does the opening ὅτι mean?', answer: 'For.' },
    ],
  }
}

function keepThemInYourName(): CourseLesson {
  return {
    slug: 'keep-them-in-your-name',
    title: 'Holy Father, keep them',
    aim: 'Recognize an aorist imperative and purpose ἵνα in a prayer for keeping.',
    practices: ['Read John 17:11 and mark the aorist imperative τήρησον.', 'Read John 17:12 and mark the purpose ἵνα.'],
    passage: { reference: 'John 17:9–12', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Aorist imperative',
        body: 'τήρησον is an aorist imperative: keep. It is the request of Jesus to the Holy Father. The ἵνα that follows states the purpose of the keeping.',
      },
    ],
    steps: [
      {
        title: 'Praying for those given',
        body: 'Jesus prays for those whom the Father has given him. He does not pray for the world, because those given to him belong to the Father. Jesus says that he himself is glorified in them.',
        lines: [
          { form: 'Ἐγὼ περὶ αὐτῶν ἐρωτῶ οὐ περὶ τοῦ κόσμου ἐρωτῶ ἀλλὰ περὶ ὧν δέδωκάς μοι ὅτι σοί εἰσιν', sound: 'e-GO pe-REE ow-TON e-ro-TO OO pe-REE TOO KOS-moo e-ro-TO al-LA pe-REE HON DE-do-kas MOY HO-tee SOY EE-sin', gloss: 'I am praying for them. I am not praying for the world but for those whom you have given me, for they are yours', note: 'ἐρωτῶ is the main verb. ὧν is relative. δέδωκας is inside it. εἰσιν is inside ὅτι.', href: '/lexicon/G2065' },
          { form: 'καὶ τὰ ἐμὰ πάντα σά ἐστιν καὶ τὰ σὰ ἐμά καὶ δεδόξασμαι ἐν αὐτοῖς', sound: 'kahee TA e-MA PAN-ta SA E-stin kahee TA SA e-MA kahee de-DO-xas-mahee EN ow-TOICE', gloss: 'All mine are yours, and yours are mine, and I am glorified in them', note: 'ἐστιν is the main verb of the first clause. δεδόξασμαι is perfect, I am glorified, and it is the main verb of the last clause.', href: '/lexicon/G1392' },
        ],
      },
      {
        title: 'Keep them in your name',
        body: 'Jesus asks the Holy Father to keep them in his name. The purpose is that they may be one, even as the Father and Son are one.',
        lines: [
          { form: 'Πάτερ ἅγιε τήρησον αὐτοὺς ἐν τῷ ὀνόματί σου ᾧ δέδωκάς μοι ἵνα ὦσιν ἓν καθὼς ἡμεῖς', sound: 'PA-ter HA-ghee-e TAY-ray-son ow-TOOCE EN TO o-NO-ma-tee SOO HO DE-do-kas MOY HEE-na O-sin HEN ka-THOCE hay-MICE', gloss: 'Holy Father, keep them in your name, which you have given me, that they may be one, even as we are one', note: 'τήρησον is an aorist imperative, keep. ᾧ is relative. This ἵνα is purpose. ὦσιν is inside it.', href: '/lexicon/G5083' },
        ],
      },
      {
        title: 'Guarded while present',
        body: 'While Jesus was with them, he kept them in the Father\'s name. He guarded them, and none was lost except the son of destruction. The purpose is that the Scripture might be fulfilled.',
        lines: [
          { form: 'ὅτε ἤμην μετ᾽ αὐτῶν ἐγὼ ἐτήρουν αὐτοὺς ἐν τῷ ὀνόματί σου ᾧ δέδωκάς μοι', sound: 'HO-te AY-mayn MET ow-TON e-GO e-TAY-roon ow-TOOCE EN TO o-NO-ma-tee SOO HO DE-do-kas MOY', gloss: 'While I was with them, I kept them in your name, which you have given me', note: 'ἤμην is inside ὅτε. ἐτήρουν is the main verb. δέδωκας is inside ᾧ.', href: '/lexicon/G5083' },
          { form: 'καὶ ἐφύλαξα καὶ οὐδεὶς ἐξ αὐτῶν ἀπώλετο εἰ μὴ ὁ υἱὸς τῆς ἀπωλείας ἵνα ἡ γραφὴ πληρωθῇ', sound: 'kahee e-FOO-la-xa kahee oo-DICE EX ow-TON a-PO-le-to EE MAY HO hwee-OS TAYS a-po-LEE-as HEE-na HAY gra-FAY play-ro-THAY', gloss: 'I have guarded them, and not one of them has been lost except the son of destruction, that the Scripture might be fulfilled', note: 'ἐφύλαξα and ἀπώλετο are main verbs. εἰ μή means except. This ἵνα is purpose. πληρωθῇ is inside it.', href: '/lexicon/G622' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 17:11, what is the force of τήρησον?', answer: 'It is an aorist imperative, keep.' },
      { prompt: 'In John 17:11, what does the ἵνα clause state?', answer: 'It states purpose.' },
      { prompt: 'In John 17:12, what does εἰ μή mean?', answer: 'Except.' },
    ],
  }
}

function notOfTheWorld(): CourseLesson {
  return {
    slug: 'not-of-the-world',
    title: 'Not of the world',
    aim: 'Distinguish purpose ἵνα from ἵνα that tells what is asked.',
    practices: ['Read John 17:13 and mark the purpose ἵνα.', 'Read John 17:15 and mark the two ἵνα clauses that tell what is asked.'],
    passage: { reference: 'John 17:13–16', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'ἵνα after ἐρωτῶ',
        body: 'The ἵνα after ἐρωτῶ tells what is asked. It is not purpose. The same form can state purpose elsewhere, as in 17:13, so each ἵνα must be read in its clause.',
      },
    ],
    steps: [
      {
        title: 'Joy fulfilled in the world',
        body: 'Jesus says he is coming to the Father and speaks these things in the world. The purpose is that they may have his joy fulfilled in themselves.',
        lines: [
          { form: 'νῦν δὲ πρὸς σὲ ἔρχομαι καὶ ταῦτα λαλῶ ἐν τῷ κόσμῳ ἵνα ἔχωσιν τὴν χαρὰν τὴν ἐμὴν πεπληρωμένην ἐν ἑαυτοῖς', sound: 'NOON DE PROS SE ER-kho-mahee kahee TOW-ta la-LO EN TO KOS-mo HEE-na E-kho-sin TAYN kha-RAN TAYN e-MAYN pe-play-ro-ME-nayn EN he-ow-TOICE', gloss: 'But now I am coming to you, and these things I speak in the world, that they may have my joy fulfilled in themselves', note: 'ἔρχομαι and λαλῶ are main verbs. This ἵνα is purpose. ἔχωσιν is inside it. πεπληρωμένην is a perfect participle, fulfilled.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'Hated because not of the world',
        body: 'Jesus has given them the Father\'s word, and the world has hated them. The reason is that they are not of the world, just as Jesus is not of the world.',
        lines: [
          { form: 'ἐγὼ δέδωκα αὐτοῖς τὸν λόγον σου καὶ ὁ κόσμος ἐμίσησεν αὐτούς ὅτι οὐκ εἰσὶν ἐκ τοῦ κόσμου καθὼς ἐγὼ οὐκ εἰμὶ ἐκ τοῦ κόσμου', sound: 'e-GO DE-do-ka ow-TOICE TON LO-gon SOO kahee HO KOS-mos e-MEE-say-sen ow-TOOCE HO-tee OOK ee-SIN EK TOO KOS-moo ka-THOCE e-GO OOK ee-MEE EK TOO KOS-moo', gloss: 'I have given them your word, and the world has hated them because they are not of the world, just as I am not of the world', note: 'δέδωκα is perfect and is the main verb. ἐμίσησεν is the main verb of the next clause. εἰσίν is inside ὅτι.', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'Keep them from the evil one',
        body: 'Jesus does not ask that they be taken out of the world. He asks that they be kept from the evil one. They are not of the world, just as he is not of the world.',
        lines: [
          { form: 'οὐκ ἐρωτῶ ἵνα ἄρῃς αὐτοὺς ἐκ τοῦ κόσμου ἀλλ᾽ ἵνα τηρήσῃς αὐτοὺς ἐκ τοῦ πονηροῦ', sound: 'OOK e-ro-TO HEE-na A-race ow-TOOCE EK TOO KOS-moo ALL HEE-na tay-RAY-sace ow-TOOCE EK TOO po-nay-ROO', gloss: 'I do not ask that you take them out of the world, but that you keep them from the evil one', note: 'ἐρωτῶ is the main verb. Both ἵνα clauses tell what is asked. They are not purpose. ἄρῃς and τηρήσῃς are inside them.', href: '/lexicon/G2065' },
          { form: 'ἐκ τοῦ κόσμου οὐκ εἰσὶν καθὼς ἐγὼ οὐκ εἰμὶ ἐκ τοῦ κόσμου', sound: 'EK TOO KOS-moo OOK ee-SIN ka-THOCE e-GO OOK ee-MEE EK TOO KOS-moo', gloss: 'They are not of the world, just as I am not of the world', note: 'εἰσίν is the main verb. εἰμί stands inside καθὼς.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 17:13, what does the ἵνα clause state?', answer: 'It states purpose.' },
      { prompt: 'In John 17:15, do the two ἵνα clauses state purpose?', answer: 'No. They tell what is asked.' },
      { prompt: 'In John 17:14, where does εἰσίν stand?', answer: 'It is inside ὅτι.' },
    ],
  }
}

function sanctifyThem(): CourseLesson {
  return {
    slug: 'sanctify-them',
    title: 'Sanctify them in the truth',
    aim: 'To read John 17:17–19 and see how aorist imperative, main verbs, and a perfect participle work in Jesus\' prayer.',
    practices: ['Read John 17:17 aloud and identify the aorist imperative.', 'Read John 17:19 aloud and find the perfect participle.'],
    passage: { reference: 'John 17:17–19', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'A perfect participle with εἰμί',
        body: 'In 17:19 the phrase ὦσιν ἡγιασμένοι is εἰμί with a perfect participle. It means may be sanctified. The participle describes a completed state.',
      },
    ],
    steps: [
      {
        title: 'Sanctify them in the truth',
        body: 'Jesus asks the Father to sanctify them in the truth. He then states that the Father\'s word is truth. The first verb is a command, and the second clause has its own main verb.',
        lines: [
          { form: 'ἁγίασον αὐτοὺς ἐν τῇ ἀληθείᾳ ὁ λόγος ὁ σὸς ἀλήθειά ἐστιν', sound: 'ha-GHEE-a-son ow-TOOCE EN TAY a-lay-THEE-a HO LO-gos HO SOS a-LAY-thee-a E-stin', gloss: 'Sanctify them in the truth; your word is truth', note: 'ἁγίασον is an aorist imperative, sanctify. ἐστιν is the main verb of the next clause. τῇ ἀληθείᾳ is dative.', href: '/lexicon/G37' },
        ],
      },
      {
        title: 'As you sent me',
        body: 'Jesus compares the Father\'s sending of him with his own sending of the disciples into the world. The main verb is the one Jesus uses for his own action. The Father\'s sending is placed inside a comparison clause.',
        lines: [
          { form: 'καθὼς ἐμὲ ἀπέστειλας εἰς τὸν κόσμον κἀγὼ ἀπέστειλα αὐτοὺς εἰς τὸν κόσμον', sound: 'ka-THOCE e-ME a-PE-stee-las ICE TON KOS-mon ka-GO a-PE-stee-la ow-TOOCE ICE TON KOS-mon', gloss: 'As you sent me into the world, so I have sent them into the world', note: 'ἀπέστειλα is the main verb. ἀπέστειλας stands inside καθὼς.', href: '/lexicon/G649' },
        ],
      },
      {
        title: 'I consecrate myself',
        body: 'Jesus consecrates himself for the sake of his disciples. He gives the purpose: that they also may be sanctified in truth. The purpose clause contains a form of εἰμί with a perfect participle.',
        lines: [
          { form: 'καὶ ὑπὲρ αὐτῶν ἐγὼ ἁγιάζω ἐμαυτόν ἵνα ὦσιν καὶ αὐτοὶ ἡγιασμένοι ἐν ἀληθείᾳ', sound: 'kahee hoo-PER ow-TON e-GO ha-ghee-A-dzo e-mow-TON HEE-na O-sin kahee ow-TOY hay-ghee-as-ME-noy EN a-lay-THEE-a', gloss: 'And for their sake I consecrate myself, that they also may be sanctified in truth', note: 'ἁγιάζω is present and is the main verb. The reader’s English is I consecrate. This ἵνα is purpose. ὦσιν is inside it. ἡγιασμένοι is a perfect participle. αὐτῶν is genitive after ὑπέρ.', href: '/lexicon/G37' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the aorist imperative in 17:17?', answer: 'ἁγίασον' },
      { prompt: 'What is the main verb of 17:18?', answer: 'ἀπέστειλα' },
      { prompt: 'What kind of participle is ἡγιασμένοι?', answer: 'A perfect participle' },
    ],
  }
}

function thatTheyMayBeOne(): CourseLesson {
  return {
    slug: 'that-they-may-be-one',
    title: 'That they may be one',
    aim: 'To read John 17:20–23 and recognize purpose ἵνα clauses, a present participle, and perfect participles.',
    practices: ['Read John 17:21 aloud and mark each ἵνα clause.', 'Read John 17:23 aloud and find the perfect participle.'],
    passage: { reference: 'John 17:20–23', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Those who believe',
        body: 'In 17:20 the phrase τῶν πιστευόντων is a present participle. It means those who believe. The reader\'s English says who will believe.',
      },
    ],
    steps: [
      {
        title: 'I do not ask for these only',
        body: 'Jesus prays not only for the disciples present with him. He also prays for those who will believe through their word. The main verb is I ask, and the believers are described with a participle.',
        lines: [
          { form: 'οὐ περὶ τούτων δὲ ἐρωτῶ μόνον ἀλλὰ καὶ περὶ τῶν πιστευόντων διὰ τοῦ λόγου αὐτῶν εἰς ἐμέ', sound: 'OO pe-REE TOO-ton DE e-ro-TO MO-non al-LA kahee pe-REE TON pee-styoo-ON-ton dee-A TOO LO-goo ow-TON ICE e-ME', gloss: 'I do not ask for these only, but also for those who will believe in me through their word', note: 'ἐρωτῶ is the main verb. τῶν πιστευόντων is a present participle, those who believe. The reader’s English is who will believe.', href: '/lexicon/G2065' },
        ],
      },
      {
        title: 'That they may all be one',
        body: 'Jesus asks that all believers may be one, just as he and the Father are in each other. He adds a second purpose: that the world may believe the Father sent him. Each purpose clause has its own verb inside it.',
        lines: [
          { form: 'ἵνα πάντες ἓν ὦσιν καθὼς σύ πάτερ ἐν ἐμοὶ κἀγὼ ἐν σοί', sound: 'HEE-na PAN-tes HEN O-sin ka-THOCE SOO PA-ter EN e-MOY ka-GO EN SOY', gloss: 'that they may all be one, just as you, Father, are in me, and I in you', note: 'This ἵνα is purpose. ὦσιν is inside it.', href: '/lexicon/G1510' },
          { form: 'ἵνα καὶ αὐτοὶ ἐν ἡμῖν ὦσιν ἵνα ὁ κόσμος πιστεύῃ ὅτι σύ με ἀπέστειλας', sound: 'HEE-na kahee ow-TOY EN hay-MIN O-sin HEE-na HO KOS-mos pee-STYOO-ay HO-tee SOO ME a-PE-stee-las', gloss: 'that they also may be in us, so that the world may believe that you have sent me', note: 'Both ἵνα clauses are purpose. ὦσιν and πιστεύῃ are inside them. ἀπέστειλας is inside ὅτι.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The glory you have given me',
        body: 'Jesus has given his disciples the glory the Father gave him. He states the purpose: that they may be one as he and the Father are one. He then adds a further purpose: that the world may know the Father sent him and loved them.',
        lines: [
          { form: 'κἀγὼ τὴν δόξαν ἣν δέδωκάς μοι δέδωκα αὐτοῖς ἵνα ὦσιν ἓν καθὼς ἡμεῖς ἕν', sound: 'ka-GO TAYN DO-xan HAYN DE-do-kas MOY DE-do-ka ow-TOICE HEE-na O-sin HEN ka-THOCE hay-MICE HEN', gloss: 'The glory that you have given me I have given to them, that they may be one even as we are one', note: 'δέδωκα is perfect and is the main verb. ἣν δέδωκας is relative. This ἵνα is purpose. ὦσιν is inside it.', href: '/lexicon/G1325' },
          { form: 'ἵνα ὦσιν τετελειωμένοι εἰς ἕν ἵνα γινώσκῃ ὁ κόσμος ὅτι σύ με ἀπέστειλας καὶ ἠγάπησας αὐτοὺς καθὼς ἐμὲ ἠγάπησας', sound: 'HEE-na O-sin te-te-lee-o-ME-noy ICE HEN HEE-na ghee-NO-skay HO KOS-mos HO-tee SOO ME a-PE-stee-las kahee ay-GA-pay-sas ow-TOOCE ka-THOCE e-ME ay-GA-pay-sas', gloss: 'that they may become perfectly one, so that the world may know that you sent me and loved them even as you loved me', note: 'Both ἵνα clauses are purpose. ὦσιν and γινώσκῃ are inside them. τετελειωμένοι is a perfect participle. ἀπέστειλας and ἠγάπησας are inside ὅτι.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is τῶν πιστευόντων in 17:20?', answer: 'A present participle' },
      { prompt: 'In 17:21, what kind of clause is ἵνα πάντες ἓν ὦσιν?', answer: 'A purpose clause' },
      { prompt: 'What kind of participle is τετελειωμένοι in 17:23?', answer: 'A perfect participle' },
    ],
  }
}

function whereIAm(): CourseLesson {
  return {
    slug: 'where-i-am',
    title: 'Where I am',
    aim: 'To read John 17:24–26 and distinguish a ἵνα that tells what is desired from purpose ἵνα clauses.',
    practices: ['Read John 17:24 aloud and find the ἵνα after θέλω.', 'Read John 17:26 aloud and identify the future verb.'],
    passage: { reference: 'John 17:24–26', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'A ἵνα that tells what is desired',
        body: 'In 17:24 the ἵνα after θέλω tells what is desired. It is not purpose. The second ἵνα in that verse is purpose, to see.',
      },
    ],
    steps: [
      {
        title: 'Father, I desire',
        body: 'Jesus expresses his desire that those the Father gave him may be with him where he is. The first ἵνα tells what he desires, not a purpose. The verb I am stands inside a relative clause.',
        lines: [
          { form: 'Πάτερ ὃ δέδωκάς μοι θέλω ἵνα ὅπου εἰμὶ ἐγὼ κἀκεῖνοι ὦσιν μετ᾽ ἐμοῦ', sound: 'PA-ter HO DE-do-kas MOY THE-lo HEE-na HO-poo ee-MEE e-GO ka-KEE-noy O-sin MET e-MOO', gloss: 'Father, I desire that they also, whom you have given me, may be with me where I am', note: 'θέλω is the main verb. ὃ δέδωκας is relative. This ἵνα tells what is desired. It is not purpose. εἰμί is inside ὅπου. ὦσιν is inside the ἵνα.', href: '/lexicon/G2309' },
        ],
      },
      {
        title: 'To see my glory',
        body: 'Jesus states the purpose of their being with him: to see his glory. That glory is the glory the Father gave him because he loved him before the world began. The purpose clause has its own verb.',
        lines: [
          { form: 'ἵνα θεωρῶσιν τὴν δόξαν τὴν ἐμὴν ἣν δέδωκάς μοι ὅτι ἠγάπησάς με πρὸ καταβολῆς κόσμου', sound: 'HEE-na the-o-RO-sin TAYN DO-xan TAYN e-MAYN HAYN DE-do-kas MOY HO-tee ay-GA-pay-sas ME PRO ka-ta-bo-LACE KOS-moo', gloss: 'to see my glory that you have given me because you loved me before the foundation of the world', note: 'This ἵνα is purpose, to see. θεωρῶσιν is inside it. ἣν δέδωκας is relative. ἠγάπησας is inside ὅτι.', href: '/lexicon/G2334' },
        ],
      },
      {
        title: 'I made known your name',
        body: 'Jesus calls the Father righteous and notes that the world does not know him. He says he knows the Father and that his disciples know the Father sent him. He has made the Father\'s name known and will continue to make it known, with the purpose that the Father\'s love may be in them.',
        lines: [
          { form: 'πάτερ δίκαιε καὶ ὁ κόσμος σε οὐκ ἔγνω ἐγὼ δέ σε ἔγνων καὶ οὗτοι ἔγνωσαν ὅτι σύ με ἀπέστειλας', sound: 'PA-ter DEE-kahee-e kahee HO KOS-mos SE OOK E-gno e-GO DE SE E-gnon kahee HOO-toy E-gno-san HO-tee SOO ME a-PE-stee-las', gloss: 'O righteous Father, even though the world does not know you, I know you, and these know that you have sent me', note: 'ἔγνω is aorist. The reader’s English is does not know. ἔγνων is aorist, I know. ἔγνωσαν is the main verb of the last clause. ἀπέστειλας is inside ὅτι.', href: '/lexicon/G1097' },
          { form: 'καὶ ἐγνώρισα αὐτοῖς τὸ ὄνομά σου καὶ γνωρίσω ἵνα ἡ ἀγάπη ἣν ἠγάπησάς με ἐν αὐτοῖς ᾖ κἀγὼ ἐν αὐτοῖς', sound: 'kahee e-GNO-ree-sa ow-TOICE TO O-no-ma SOO kahee gno-REE-so HEE-na HAY a-GA-pay HAYN ay-GA-pay-sas ME EN ow-TOICE AY ka-GO EN ow-TOICE', gloss: 'I made known to them your name, and I will continue to make it known, that the love with which you have loved me may be in them, and I in them', note: 'ἐγνώρισα is aorist and is a main verb. γνωρίσω is future, I will make it known. This ἵνα is purpose. ᾖ is inside it. ἣν ἠγάπησας is relative.', href: '/lexicon/G1107' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 17:24, what does the ἵνα after θέλω tell?', answer: 'It tells what is desired, not purpose.' },
      { prompt: 'What kind of verb is γνωρίσω in 17:26?', answer: 'Future' },
      { prompt: 'In 17:26, what kind of clause is ἵνα ἡ ἀγάπη ... ἐν αὐτοῖς ᾖ?', answer: 'A purpose clause' },
    ],
  }
}

function acrossTheBrook(): CourseLesson {
  return {
    slug: 'across-the-brook',
    title: 'Across the brook',
    aim: 'Read how Jesus went out across the Kidron, and see that an aorist participle tells what had already been done while the main verb carries the action.',
    practices: ['Read John 18:1 aloud and name the main verb ἐξῆλθεν.', 'Read John 18:2–3 and point to the participle ὁ παραδιδούς.'],
    passage: { reference: 'John 18:1–3', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'An aorist participle and the main verb',
        body: 'An aorist participle such as εἰπών tells what had already been done. The main verb is still ἐξῆλθεν, he went out.',
      },
    ],
    steps: [
      {
        title: 'He went out',
        body: 'Jesus had finished speaking, and then he went out with his disciples. The participle tells what came first, but the sentence moves on its main verb. The garden is described with a relative clause, and its verb is not the main verb of the sentence.',
        lines: [
          { form: 'Ταῦτα εἰπὼν Ἰησοῦς ἐξῆλθεν σὺν τοῖς μαθηταῖς αὐτοῦ πέραν τοῦ χειμάρρου τοῦ Κεδρὼν', sound: 'TOW-ta ee-PON ee-ay-SOOS e-XAYL-then SOON TOICE ma-thay-TAHEECE ow-TOO PE-ran TOO khee-MAR-roo TOO ke-DRON', gloss: 'When Jesus had spoken these words, he went out with his disciples across the brook Kidron', note: 'εἰπών is an aorist participle, when he had spoken. ἐξῆλθεν is the main verb, he went out.', href: '/lexicon/G2036' },
          { form: 'ὅπου ἦν κῆπος εἰς ὃν εἰσῆλθεν αὐτὸς καὶ οἱ μαθηταὶ αὐτοῦ', sound: 'HO-poo AYN KAY-pos ICE HON ee-SAYL-then ow-TOS kahee HOY ma-thay-TAHEE ow-TOO', gloss: 'where there was a garden, which he and his disciples entered', note: 'ἦν is inside ὅπου. εἰσῆλθεν is inside the relative ὃν. The main verb of the sentence is ἐξῆλθεν.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Judas knew the place',
        body: 'Judas is named with a participle that describes him as the one who betrayed Jesus. The main verb says he knew the place. The reason is given in a ὅτι clause, and the verb inside it is not the main verb.',
        lines: [
          { form: 'ἤιδει δὲ καὶ Ἰούδας ὁ παραδιδοὺς αὐτὸν τὸν τόπον ὅτι πολλάκις συνήχθη Ἰησοῦς ἐκεῖ μετὰ τῶν μαθητῶν αὐτοῦ', sound: 'AY-ee-dee DE kahee ee-OO-das HO pa-ra-dee-DOOCE ow-TON TON TO-pon HO-tee pol-LA-kis soo-NAYKH-thay ee-ay-SOOS e-KEE me-TA TON ma-thay-TON ow-TOO', gloss: 'Now Judas, who betrayed him, also knew the place, for Jesus often met there with his disciples', note: 'ἤιδει is the main verb, knew. ὁ παραδιδούς is a participle, who betrayed. συνήχθη is inside ὅτι.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Judas came with the band',
        body: 'Judas took the band and the officers, and then the sentence says he comes. The participle tells what he had already done, and the present verb is the main verb. The last line lists what they carried, with genitive nouns after μετά.',
        lines: [
          { form: 'Ὁ οὖν Ἰούδας λαβὼν τὴν σπεῖραν καὶ ἐκ τῶν ἀρχιερέων καὶ ἐκ τῶν Φαρισαίων ὑπηρέτας ἔρχεται', sound: 'HO OON ee-OO-das la-BON TAYN SPEE-ran kahee EK TON ar-khee-e-RE-on kahee EK TON fa-ree-SAHEE-on hoo-pay-RE-tas ER-khe-tahee', gloss: 'So Judas, having procured a band of soldiers and some officers from the chief priests and the Pharisees, comes', note: 'λαβών is an aorist participle, having taken. ἔρχεται is present. The reader says went. ἔρχεται is the main verb.', href: '/lexicon/G2983' },
          { form: 'ἐκεῖ μετὰ φανῶν καὶ λαμπάδων καὶ ὅπλων', sound: 'e-KEE me-TA fa-NON kahee lam-PA-don kahee HO-plon', gloss: 'there with lanterns and torches and weapons', note: 'φανῶν, λαμπάδων, and ὅπλων are genitive after μετά.', href: '/lexicon/G2985' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Ταῦτα εἰπὼν Ἰησοῦς ἐξῆλθεν, which word is the main verb?', answer: 'ἐξῆλθεν' },
      { prompt: 'What does the aorist participle εἰπών tell you?', answer: 'What had already been done, when he had spoken' },
      { prompt: 'In the garden sentence, why is εἰσῆλθεν not the main verb?', answer: 'It is inside the relative ὃν' },
    ],
  }
}

function iAmHe(): CourseLesson {
  return {
    slug: 'i-am-he',
    title: 'I am he',
    aim: 'Read the arrest scene and learn that ἐγώ εἰμι is I am, with the reader supplying he.',
    practices: ['Read John 18:4–5 aloud and say I am he at ἐγώ εἰμι.', 'Read John 18:8–9 and find the ἵνα of purpose.'],
    passage: { reference: 'John 18:4–9', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'I am he',
        body: 'ἐγώ εἰμι is I am. The reader supplies he: I am he.',
      },
    ],
    steps: [
      {
        title: 'Jesus came forward',
        body: 'Jesus knew what was coming, and the participle says so without becoming the main verb. He came out and speaks to them, asking whom they seek. The answer he gives is I am, and the reader supplies he.',
        lines: [
          { form: 'Ἰησοῦς οὖν εἰδὼς πάντα τὰ ἐρχόμενα ἐπ᾽ αὐτὸν ἐξῆλθεν καὶ λέγει αὐτοῖς τίνα ζητεῖτε;', sound: 'ee-ay-SOOS OON ee-DOCE PAN-ta TA er-KHO-me-na EP ow-TON e-XAYL-then kahee LE-ghee ow-TOICE TEE-na dzay-TEE-te', gloss: 'Then Jesus, knowing all that would happen to him, came forward and said to them, Whom do you seek?', note: 'εἰδώς is a participle, knowing. ἐξῆλθεν and λέγει are main verbs. λέγει is present. The reader says said.', href: '/lexicon/G1492' },
          { form: 'λέγει αὐτοῖς ἐγώ εἰμι', sound: 'LE-ghee ow-TOICE e-GO EE-mee', gloss: 'Jesus said to them, I am he', note: 'ἐγώ εἰμι is I am. The reader supplies he.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'They drew back',
        body: 'Judas is standing with them, and that standing is the main verb of his line. When Jesus speaks, the ὡς clause holds its own verb, and the main verbs tell what the crowd did. They drew back and fell to the ground.',
        lines: [
          { form: 'εἱστήκει δὲ καὶ Ἰούδας ὁ παραδιδοὺς αὐτὸν μετ᾽ αὐτῶν', sound: 'hee-STAY-kee DE kahee ee-OO-das HO pa-ra-dee-DOOCE ow-TON MET ow-TON', gloss: 'Judas, who betrayed him, was standing with them', note: 'εἱστήκει means was standing, and it is the main verb. ὁ παραδιδούς is a participle.', href: '/lexicon/G2476' },
          { form: 'ὡς οὖν εἶπεν αὐτοῖς ἐγώ εἰμι ἀπῆλθον εἰς τὰ ὀπίσω καὶ ἔπεσαν χαμαί', sound: 'hos OON EE-pen ow-TOICE e-GO EE-mee a-PAYL-thon ICE TA o-PEE-so kahee E-pe-san kha-MAHEE', gloss: 'When Jesus said to them, I am he, they drew back and fell to the ground', note: 'εἶπεν is inside ὡς. ἀπῆλθον and ἔπεσαν are the main verbs.', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'Let these men go',
        body: 'Jesus asks again, and they answer with the same name. He tells them again who he is, and the verb inside ὅτι is not the main verb. The command to let the men go stands, and the purpose clause explains the word that was fulfilled.',
        lines: [
          { form: 'Πάλιν οὖν ἐπηρώτησεν αὐτούς τίνα ζητεῖτε; οἱ δὲ εἶπαν Ἰησοῦν τὸν Ναζωραῖον', sound: 'PA-lin OON e-pay-RO-tay-sen ow-TOOCE TEE-na dzay-TEE-te HOY DE EE-pan ee-ay-SOON TON na-dzo-RAHEE-on', gloss: 'So he asked them again, Whom do you seek? And they said, Jesus of Nazareth', note: 'ἐπηρώτησεν and εἶπαν are main verbs.', href: '/lexicon/G1905' },
          { form: 'ἀπεκρίθη Ἰησοῦς εἶπον ὑμῖν ὅτι ἐγώ εἰμι εἰ οὖν ἐμὲ ζητεῖτε ἄφετε τούτους ὑπάγειν', sound: 'a-pe-KREE-thay ee-ay-SOOS EE-pon hoo-MIN HO-tee e-GO EE-mee EE OON e-ME dzay-TEE-te A-fe-te TOO-tooce hoo-PA-ghin', gloss: 'Jesus answered, I told you that I am he. So, if you seek me, let these men go', note: 'εἰμί is inside ὅτι. ζητεῖτε is inside εἰ. ἄφετε is a command. ὑπάγειν is an infinitive.', href: '/lexicon/G863' },
          { form: 'ἵνα πληρωθῇ ὁ λόγος ὃν εἶπεν ὅτι οὓς δέδωκάς μοι οὐκ ἀπώλεσα ἐξ αὐτῶν οὐδένα', sound: 'HEE-na play-ro-THAY HO LO-gos HON EE-pen HO-tee HOOS DE-do-kas MOY OOK a-PO-le-sa EX ow-TON oo-DE-na', gloss: 'This was to fulfill the word that he had spoken: Of those whom you gave me I have lost not one', note: 'This ἵνα is purpose. πληρωθῇ is inside it. εἶπεν is inside ὃν. ἀπώλεσα is inside ὅτι.', href: '/lexicon/G4137' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐγώ εἰμι mean, and what does the reader supply?', answer: 'It means I am; the reader supplies he, I am he' },
      { prompt: 'In the line with ὡς, which verbs are the main verbs?', answer: 'ἀπῆλθον and ἔπεσαν' },
      { prompt: 'What kind of ἵνα is in the last line?', answer: 'A ἵνα of purpose' },
    ],
  }
}

function theCupHeGave(): CourseLesson {
  return {
    slug: 'the-cup-he-gave',
    title: 'The cup the Father gave',
    aim: 'Read Peter\'s strike and Jesus\' question, and learn that οὐ μή with the subjunctive πίω is a strong question.',
    practices: ['Read John 18:10 aloud and name the three main verbs.', 'Read John 18:11 and say the question with οὐ μή.'],
    passage: { reference: 'John 18:10–14', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'A strong question',
        body: 'οὐ μή with the subjunctive πίω is a strong question: shall I not drink it?',
      },
    ],
    steps: [
      {
        title: 'Peter drew the sword',
        body: 'Peter has a sword, and the participle says so while the main verbs carry the action. He drew it, struck the servant, and cut off his right ear. A short line then gives the servant\'s name.',
        lines: [
          { form: 'Σίμων οὖν Πέτρος ἔχων μάχαιραν εἵλκυσεν αὐτὴν καὶ ἔπαισεν τὸν τοῦ ἀρχιερέως δοῦλον καὶ ἀπέκοψεν αὐτοῦ τὸ ὠτάριον τὸ δεξιόν', sound: 'SEE-mon OON PET-ros E-khon MA-khahee-ran HIL-koo-sen ow-TAYN kahee E-pahee-sen TON TOO ar-khee-e-RE-oce DOO-lon kahee a-PE-ko-psen ow-TOO TO o-TA-ree-on TO de-xee-ON', gloss: 'Then Simon Peter, having a sword, drew it and struck the high priest’s servant and cut off his right ear', note: 'ἔχων is a participle. εἵλκυσεν, ἔπαισεν, and ἀπέκοψεν are main verbs. τοῦ ἀρχιερέως is genitive.', href: '/lexicon/G1670' },
          { form: 'ἦν δὲ ὄνομα τῷ δούλῳ Μάλχος', sound: 'AYN DE O-no-ma TO DOO-lo MAL-khos', gloss: 'The servant’s name was Malchus', note: 'ἦν is the main verb. τῷ δούλῳ is dative.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Shall I not drink it?',
        body: 'Jesus gives a command to put the sword away. Then he asks a question with οὐ μή and the subjunctive, which expects a strong answer. The cup is described by a relative clause, and the verb inside it is not the main verb.',
        lines: [
          { form: 'βάλε τὴν μάχαιραν εἰς τὴν θήκην', sound: 'BA-le TAYN MA-khahee-ran ICE TAYN THAY-kayn', gloss: 'Put your sword into its sheath', note: 'βάλε is an aorist imperative, put.', href: '/lexicon/G906' },
          { form: 'τὸ ποτήριον ὃ δέδωκέν μοι ὁ πατὴρ οὐ μὴ πίω αὐτό;', sound: 'TO po-TAY-ree-on HO DE-do-ken MOY HO pa-TAYR OO MAY PEE-o ow-TO', gloss: 'shall I not drink the cup that the Father has given me?', note: 'οὐ μή with πίω is the question. πίω is subjunctive. δέδωκεν is inside the relative ὃ.', href: '/lexicon/G4095' },
        ],
      },
      {
        title: 'They arrested and bound him',
        body: 'The band, the captain, and the officers arrest Jesus and bind him. They lead him first to Annas, and the reason is given with a relative clause about Caiaphas. The last line recalls what Caiaphas had advised, with the verb inside ὅτι.',
        lines: [
          { form: 'Ἡ οὖν σπεῖρα καὶ ὁ χιλίαρχος καὶ οἱ ὑπηρέται τῶν Ἰουδαίων συνέλαβον τὸν Ἰησοῦν καὶ ἔδησαν αὐτὸν', sound: 'HAY OON SPEE-ra kahee HO khee-LEE-ar-khos kahee HOY hoo-pay-RE-tahee TON ee-oo-DAHEE-on soo-NE-la-bon TON ee-ay-SOON kahee E-day-san ow-TON', gloss: 'So the band of soldiers and their captain and the officers of the Jews arrested Jesus and bound him', note: 'συνέλαβον and ἔδησαν are the main verbs. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G4815' },
          { form: 'καὶ ἤγαγον πρὸς Ἅνναν πρῶτον ἦν γὰρ πενθερὸς τοῦ Καϊάφα ὃς ἦν ἀρχιερεὺς τοῦ ἐνιαυτοῦ ἐκείνου', sound: 'kahee AY-ga-gon PROS HAN-nan PRO-ton AYN GAR pen-the-ROS TOO ka-ee-A-fa HOS AYN ar-khee-e-RYOOCE TOO e-nee-ow-TOO e-KEE-noo', gloss: 'First they led him to Annas, for he was the father-in-law of Caiaphas, who was high priest that year', note: 'ἤγαγον is a main verb. The second ἦν is inside ὃς. τοῦ Καϊάφα is genitive.', href: '/lexicon/G71' },
          { form: 'ἦν δὲ Καϊάφας ὁ συμβουλεύσας τοῖς Ἰουδαίοις ὅτι συμφέρει ἕνα ἄνθρωπον ἀποθανεῖν ὑπὲρ τοῦ λαοῦ', sound: 'AYN DE ka-ee-A-fas HO soom-boo-LYOO-sas TOICE ee-oo-DAHEE-oice HO-tee soom-FE-ree HE-na AN-thro-pon a-po-tha-NIN hoo-PER TOO la-OO', gloss: 'It was Caiaphas who had advised the Jews that it would be expedient that one man should die for the people', note: 'συμβουλεύσας is an aorist participle. συμφέρει is inside ὅτι. ἀποθανεῖν is an infinitive.', href: '/lexicon/G4823' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of question is οὐ μὴ πίω αὐτό;?', answer: 'A strong question: shall I not drink it?' },
      { prompt: 'In the first line, which verbs are the main verbs?', answer: 'εἵλκυσεν, ἔπαισεν, and ἀπέκοψεν' },
      { prompt: 'Where is the verb ἤγαγον in its sentence?', answer: 'It is a main verb' },
    ],
  }
}

function peterAtTheDoor(): CourseLesson {
  return {
    slug: 'peter-at-the-door',
    title: 'Peter at the door',
    aim: 'Read Peter at the courtyard door and learn that εἱστήκει is pluperfect, meaning was standing, and is the main verb here.',
    practices: ['Read John 18:16 aloud and name the main verb εἱστήκει.', 'Read John 18:18 and find the pluperfect εἱστήκεισαν.'],
    passage: { reference: 'John 18:15–18', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Was standing',
        body: 'εἱστήκει is pluperfect. It means was standing, and here it is the main verb.',
      },
    ],
    steps: [
      {
        title: 'Peter followed',
        body: 'Peter followed Jesus, and another disciple goes with him. The imperfect verb tells of following and is the main verb. The other disciple was known to the high priest, and he entered the courtyard.',
        lines: [
          { form: 'Ἠκολούθει δὲ τῷ Ἰησοῦ Σίμων Πέτρος καὶ ἄλλος μαθητής', sound: 'ay-ko-LOO-thee DE TO ee-ay-SOO SEE-mon PET-ros kahee AL-los ma-thay-TACE', gloss: 'Simon Peter followed Jesus, and so did another disciple', note: 'ἠκολούθει is imperfect, followed, and it is the main verb. τῷ Ἰησοῦ is dative.', href: '/lexicon/G190' },
          { form: 'ὁ δὲ μαθητὴς ἐκεῖνος ἦν γνωστὸς τῷ ἀρχιερεῖ καὶ συνεισῆλθεν τῷ Ἰησοῦ εἰς τὴν αὐλὴν τοῦ ἀρχιερέως', sound: 'HO DE ma-thay-TACE e-KEE-nos AYN gno-STOS TO ar-khee-e-REE kahee soo-nee-SAYL-then TO ee-ay-SOO ICE TAYN ow-LAYN TOO ar-khee-e-RE-oce', gloss: 'Since that disciple was known to the high priest, he entered with Jesus into the courtyard of the high priest', note: 'ἦν and συνεισῆλθεν are main verbs. τοῦ ἀρχιερέως is genitive.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Peter stood outside',
        body: 'Peter is outside at the door, and the pluperfect verb means was standing. The other disciple goes out, speaks to the servant girl, and brings Peter in. Those three verbs are the main verbs of that line.',
        lines: [
          { form: 'Ὁ δὲ Πέτρος εἱστήκει πρὸς τῇ θύρᾳ ἔξω', sound: 'HO DE PET-ros hee-STAY-kee PROS TAY THOO-ra E-xo', gloss: 'Peter stood outside at the door', note: 'εἱστήκει is pluperfect, was standing. τῇ θύρᾳ is dative after πρός.', href: '/lexicon/G2476' },
          { form: 'ἐξῆλθεν οὖν ὁ μαθητὴς ὁ ἄλλος ὁ γνωστὸς τοῦ ἀρχιερέως καὶ εἶπεν τῇ θυρωρῷ καὶ εἰσήγαγεν τὸν Πέτρον', sound: 'e-XAYL-then OON HO ma-thay-TACE HO AL-los HO gno-STOS TOO ar-khee-e-RE-oce kahee EE-pen TAY thoo-ro-RO kahee ee-SAY-ga-ghen TON PET-ron', gloss: 'So the other disciple, who was known to the high priest, went out and spoke to the servant girl who kept watch at the door, and brought Peter in', note: 'ἐξῆλθεν, εἶπεν, and εἰσήγαγεν are main verbs. τῇ θυρωρῷ is dative.', href: '/lexicon/G1831' },
        ],
      },
      {
        title: 'Warming themselves',
        body: 'The servant girl asks Peter a question with μή, which looks for the answer no. He gives that answer. Then the servants and officers stand and warm themselves, and Peter stands with them.',
        lines: [
          { form: 'λέγει οὖν τῷ Πέτρῳ ἡ παιδίσκη ἡ θυρωρός μὴ καὶ σὺ ἐκ τῶν μαθητῶν εἶ τοῦ ἀνθρώπου τούτου; λέγει ἐκεῖνος οὐκ εἰμί', sound: 'LE-ghee OON TO PET-ro HAY pahee-DEE-skay HAY thoo-ro-ROS MAY kahee SOO EK TON ma-thay-TON EE TOO an-THRO-poo TOO-too LE-ghee e-KEE-nos OOK ee-MEE', gloss: 'The servant girl at the door said to Peter, You also are not one of this man’s disciples, are you? He said, I am not', note: 'λέγει is present. The reader says said. The question with μή looks for the answer no. εἰμί answers it.', href: '/lexicon/G3004' },
          { form: 'εἱστήκεισαν δὲ οἱ δοῦλοι καὶ οἱ ὑπηρέται ἀνθρακιὰν πεποιηκότες ὅτι ψῦχος ἦν καὶ ἐθερμαίνοντο ἦν δὲ καὶ ὁ Πέτρος μετ᾽ αὐτῶν ἑστὼς καὶ θερμαινόμενος', sound: 'hee-STAY-kee-san DE HOY DOO-loy kahee HOY hoo-pay-RE-tahee an-thra-kee-AN pe-poy-ay-KO-tes HO-tee PSOO-khos AYN kahee e-ther-MAHEE-non-to AYN DE kahee HO PET-ros MET ow-TON he-STOCE kahee ther-mahee-NO-me-nos', gloss: 'Now the servants and officers had made a charcoal fire, because it was cold, and they were standing and warming themselves. Peter also was with them, standing and warming himself', note: 'εἱστήκεισαν is pluperfect, were standing. πεποιηκότες is a perfect participle, having made. ἦν is inside ὅτι. ἑστώς is a participle, standing.', href: '/lexicon/G2476' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἱστήκει mean, and what tense is it?', answer: 'It means was standing, and it is pluperfect' },
      { prompt: 'In the line about the other disciple, which verbs are main verbs?', answer: 'ἐξῆλθεν, εἶπεν, and εἰσήγαγεν' },
      { prompt: 'What answer does the question with μή look for?', answer: 'No' },
    ],
  }
}

function thoseWhoHaveHeard(): CourseLesson {
  return {
    slug: 'those-who-have-heard',
    title: 'Those who have heard',
    aim: 'Read the questioning of Jesus and learn that τοὺς ἀκηκοότας is a perfect participle, those who have heard.',
    practices: ['Read John 18:20 aloud and name the perfect verb λελάληκα.', 'Read John 18:21 and point to the perfect participle τοὺς ἀκηκοότας.'],
    passage: { reference: 'John 18:19–24', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Those who have heard',
        body: 'τοὺς ἀκηκοότας is a perfect participle: those who have heard.',
      },
    ],
    steps: [
      {
        title: 'The high priest questioned him',
        body: 'The high priest questioned Jesus about his disciples and his teaching. The main verb is questioned. Jesus answers that he has spoken openly to the world, and that perfect verb is the main verb of his answer.',
        lines: [
          { form: 'Ὁ οὖν ἀρχιερεὺς ἠρώτησεν τὸν Ἰησοῦν περὶ τῶν μαθητῶν αὐτοῦ καὶ περὶ τῆς διδαχῆς αὐτοῦ', sound: 'HO OON ar-khee-e-RYOOCE ay-RO-tay-sen TON ee-ay-SOON pe-REE TON ma-thay-TON ow-TOO kahee pe-REE TAYS dee-da-KHACE ow-TOO', gloss: 'The high priest then questioned Jesus about his disciples and his teaching', note: 'ἠρώτησεν is the main verb. περί takes the genitive.', href: '/lexicon/G2065' },
          { form: 'ἐγὼ παρρησίᾳ λελάληκα τῷ κόσμῳ', sound: 'e-GO par-ray-SEE-a le-LA-lay-ka TO KOS-mo', gloss: 'I have spoken openly to the world', note: 'λελάληκα is perfect and is the main verb. τῷ κόσμῳ is dative.', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'Ask those who have heard',
        body: 'Jesus says he taught in synagogues and in the temple, and the verb inside ὅπου is not the main verb. He says nothing in secret. Then he tells them to ask those who have heard, and that participle is perfect.',
        lines: [
          { form: 'ἐγὼ πάντοτε ἐδίδαξα ἐν συναγωγῇ καὶ ἐν τῷ ἱερῷ ὅπου πάντες οἱ Ἰουδαῖοι συνέρχονται καὶ ἐν κρυπτῷ ἐλάλησα οὐδέν', sound: 'e-GO PAN-to-te e-DEE-da-xa EN soo-na-go-GHAY kahee EN TO hee-e-RO HO-poo PAN-tes HOY ee-oo-DAHEE-oy soo-NER-khon-tahee kahee EN kroop-TO e-LA-lay-sa oo-DEN', gloss: 'I have always taught in synagogues and in the temple, where all Jews come together. I have said nothing in secret', note: 'ἐδίδαξα is a main verb. συνέρχονται is inside ὅπου. ἐλάλησα is the main verb of the last clause.', href: '/lexicon/G1321' },
          { form: 'τί με ἐρωτᾷς; ἐρώτησον τοὺς ἀκηκοότας τί ἐλάλησα αὐτοῖς ἴδε οὗτοι οἴδασιν ἃ εἶπον ἐγώ', sound: 'TEE ME e-ro-TAS e-RO-tay-son TOOCE a-kay-ko-O-tas TEE e-LA-lay-sa ow-TOICE EE-de HOO-toy OY-da-sin HA EE-pon e-GO', gloss: 'Why do you ask me? Ask those who have heard me what I said to them; they know what I said', note: 'ἐρώτησον is an aorist imperative. τοὺς ἀκηκοότας is a perfect participle. ἐλάλησα is inside τί. εἶπον is inside ἅ.', href: '/lexicon/G191' },
        ],
      },
      {
        title: 'One of the officers struck him',
        body: 'An officer struck Jesus, and the genitive absolute tells when it happened. Jesus answers with two conditions, and the verbs inside εἰ are not the main verbs. The last line says Annas sent him bound to Caiaphas.',
        lines: [
          { form: 'ταῦτα δὲ αὐτοῦ εἰπόντος εἷς παρεστηκὼς τῶν ὑπηρετῶν ἔδωκεν ῥάπισμα τῷ Ἰησοῦ εἰπών οὕτως ἀποκρίνῃ τῷ ἀρχιερεῖ;', sound: 'TOW-ta DE ow-TOO ee-PON-tos HICE pa-re-stay-KOCE TON hoo-pay-re-TON E-do-ken HRA-pis-ma TO ee-ay-SOO ee-PON HOO-toce a-po-KREE-nay TO ar-khee-e-REE', gloss: 'When he had said these things, one of the officers standing by struck Jesus with his hand, saying, Is that how you answer the high priest?', note: 'αὐτοῦ εἰπόντος is a genitive absolute, when he had said. ἔδωκεν is the main verb. τῷ Ἰησοῦ is dative.', href: '/lexicon/G2036' },
          { form: 'ἀπεκρίθη αὐτῷ Ἰησοῦς εἰ κακῶς ἐλάλησα μαρτύρησον περὶ τοῦ κακοῦ εἰ δὲ καλῶς τί με δέρεις;', sound: 'a-pe-KREE-thay ow-TO ee-ay-SOOS EE ka-KOCE e-LA-lay-sa mar-TOO-ray-son pe-REE TOO ka-KOO EE DE ka-LOCE TEE ME DE-ris', gloss: 'If what I said is wrong, bear witness about the wrong; but if what I said is right, why do you strike me?', note: 'ἐλάλησα is inside εἰ. μαρτύρησον is an aorist imperative. δέρεις is the main verb of the question.', href: '/lexicon/G3140' },
          { form: 'Ἀπέστειλεν οὖν αὐτὸν ὁ Ἅννας δεδεμένον πρὸς Καϊάφαν τὸν ἀρχιερέα', sound: 'a-PE-stee-len OON ow-TON HO HAN-nas de-de-ME-non PROS ka-ee-A-fan TON ar-khee-e-RE-a', gloss: 'Annas then sent him bound to Caiaphas the high priest', note: 'ἀπέστειλεν is the main verb. δεδεμένον is a perfect participle, bound.', href: '/lexicon/G1210' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is τοὺς ἀκηκοότας, and what does it mean?', answer: 'A perfect participle: those who have heard' },
      { prompt: 'In the line with ὅπου, which verb is inside that clause?', answer: 'συνέρχονται' },
      { prompt: 'In the last line, which word is the main verb?', answer: 'ἀπέστειλεν' },
    ],
  }
}

function peterDeniedAgain(): CourseLesson {
  return {
    slug: 'peter-denied-again',
    title: 'Peter denied it',
    aim: 'Read John 18:25–27 and see that ἠρνήσατο is an aorist main verb meaning he denied.',
    practices: ['Read John 18:25 aloud and name the main verb ἦν.', 'Read John 18:27 aloud and point to the two aorist main verbs.'],
    passage: { reference: 'John 18:25–27', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Aorist main verb',
        body: 'ἠρνήσατο is aorist. It means he denied, and it is a main verb.',
      },
    ],
    steps: [
      {
        title: 'Standing and warming',
        body: 'Peter is by the fire. The participle describes him, while the main verb carries the sentence. The question that follows uses a verb of its own.',
        lines: [
          { form: 'ἦν δὲ Σίμων Πέτρος ἑστὼς καὶ θερμαινόμενος', sound: 'AYN DE SEE-mon PET-ros he-STOCE kahee ther-mahee-NO-me-nos', gloss: 'Now Simon Peter was standing and warming himself', note: 'ἑστώς is a participle, standing. ἦν is the main verb.', href: '/lexicon/G2476' },
          { form: 'εἶπον οὖν αὐτῷ μὴ καὶ σὺ ἐκ τῶν μαθητῶν αὐτοῦ εἶ;', sound: 'EE-pon OON ow-TO MAY kahee SOO EK TON ma-thay-TON ow-TOO EE', gloss: 'So they said to him, You also are not one of his disciples, are you?', note: 'εἶπον is the main verb. The question uses μή. εἶ is the verb of the question.', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'He denied it',
        body: 'Peter answers the question with a denial. The aorist verb is a main verb, and a second main verb introduces his words.',
        lines: [
          { form: 'ἠρνήσατο ἐκεῖνος καὶ εἶπεν οὐκ εἰμί', sound: 'ayr-NAY-sa-to e-KEE-nos kahee EE-pen OOK ee-MEE', gloss: 'He denied it and said, I am not', note: 'ἠρνήσατο is aorist, he denied, and it is a main verb. εἶπεν is also a main verb.', href: '/lexicon/G720' },
        ],
      },
      {
        title: 'Again denied',
        body: 'A relative of the man Peter had struck asks the next question. Peter denies again, and the rooster crowed.',
        lines: [
          { form: 'λέγει εἷς ἐκ τῶν δούλων τοῦ ἀρχιερέως συγγενὴς ὢν οὗ ἀπέκοψεν Πέτρος τὸ ὠτίον οὐκ ἐγώ σε εἶδον ἐν τῷ κήπῳ μετ᾽ αὐτοῦ;', sound: 'LE-ghee HICE EK TON DOO-lon TOO ar-khee-e-RE-oce soong-ghe-NACE ON HOO a-PE-ko-psen PET-ros TO o-TEE-on OOK e-GO SE EE-don EN TO KAY-po MET ow-TOO', gloss: 'One of the servants of the high priest, a relative of the man whose ear Peter had cut off, asked, Did I not see you in the garden with him?', note: 'λέγει is present. The reader says asked. ὤν is a participle. οὗ is relative, and ἀπέκοψεν is inside it. εἶδον is the verb of the question.', href: '/lexicon/G1492' },
          { form: 'πάλιν οὖν ἠρνήσατο Πέτρος καὶ εὐθέως ἀλέκτωρ ἐφώνησεν', sound: 'PA-lin OON ayr-NAY-sa-to PET-ros kahee yoo-THE-oce a-LEK-tor e-FO-nay-sen', gloss: 'Peter again denied it, and at once a rooster crowed', note: 'ἠρνήσατο and ἐφώνησεν are aorist main verbs.', href: '/lexicon/G720' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἠρνήσατο, and is it a main verb?', answer: 'It is aorist, it means he denied, and it is a main verb.' },
      { prompt: 'In the question about the garden, which verb is the verb of the question?', answer: 'εἶδον.' },
      { prompt: 'Which two verbs in the last line are aorist main verbs?', answer: 'ἠρνήσατο and ἐφώνησεν.' },
    ],
  }
}

function soTheyWouldNotBeDefiled(): CourseLesson {
  return {
    slug: 'so-they-would-not-be-defiled',
    title: 'So they would not be defiled',
    aim: 'Read John 18:28–32 and see that both μιανθῶσιν and φάγωσιν stand inside one purpose ἵνα.',
    practices: ['Read John 18:28 aloud and find the ἵνα with its two verbs.', 'Read John 18:32 aloud and name the verb inside the ἵνα.'],
    passage: { reference: 'John 18:28–32', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'One purpose ἵνα',
        body: 'Both μιανθῶσιν and φάγωσιν stand inside one ἵνα. That ἵνα is purpose: so that they would not be defiled, but could eat the Passover.',
      },
    ],
    steps: [
      {
        title: 'They did not enter',
        body: 'They lead Jesus to the headquarters, and the reader says led. It is early. The leaders stay outside, and the ἵνα gives the purpose.',
        lines: [
          { form: 'Ἄγουσιν οὖν τὸν Ἰησοῦν ἀπὸ τοῦ Καϊάφα εἰς τὸ πραιτώριον ἦν δὲ πρωΐ καὶ αὐτοὶ οὐκ εἰσῆλθον εἰς τὸ πραιτώριον', sound: 'A-goo-sin OON TON ee-ay-SOON a-PO TOO ka-ee-A-fa ICE TO prahee-TO-ree-on AYN DE pro-EE kahee ow-TOY OOK ee-SAYL-thon ICE TO prahee-TO-ree-on', gloss: 'Then they led Jesus from the house of Caiaphas to the governor’s headquarters. It was early morning. They themselves did not enter the governor’s headquarters', note: 'ἄγουσιν is present. The reader says led. ἦν and εἰσῆλθον are main verbs.', href: '/lexicon/G71' },
          { form: 'ἵνα μὴ μιανθῶσιν ἀλλὰ φάγωσιν τὸ πάσχα', sound: 'HEE-na MAY mee-an-THO-sin al-LA FA-go-sin TO PA-skha', gloss: 'so that they would not be defiled, but could eat the Passover', note: 'Both verbs are inside this ἵνα. It is purpose. Neither verb is the main verb.', href: '/lexicon/G3392' },
        ],
      },
      {
        title: 'Pilate goes out',
        body: 'Pilate went outside. φησίν is present, and the reader says said. The leaders answer with a condition: ἦν is inside εἰ, and παρεδώκαμεν with ἄν is the result.',
        lines: [
          { form: 'ἐξῆλθεν οὖν ὁ Πιλᾶτος ἔξω πρὸς αὐτοὺς καὶ φησίν τίνα κατηγορίαν φέρετε κατὰ τοῦ ἀνθρώπου τούτου;', sound: 'e-XAYL-then OON HO pee-LA-tos E-xo PROS ow-TOOCE kahee fay-SIN TEE-na ka-tay-go-REE-an FE-re-te ka-TA TOO an-THRO-poo TOO-too', gloss: 'So Pilate went outside to them and said, What accusation do you bring against this man?', note: 'ἐξῆλθεν is a main verb. φησίν is present. The reader says said. φέρετε is the verb of the question. τοῦ ἀνθρώπου is genitive after κατά.', href: '/lexicon/G1831' },
          { form: 'ἀπεκρίθησαν καὶ εἶπαν αὐτῷ εἰ μὴ ἦν οὗτος κακὸν ποιῶν οὐκ ἄν σοι παρεδώκαμεν αὐτόν', sound: 'a-pe-KREE-thay-san kahee EE-pan ow-TO EE MAY AYN HOO-tos ka-KON poy-ON OOK AN SOY pa-re-DO-ka-men ow-TON', gloss: 'They answered him, If this man were not doing evil, we would not have delivered him over to you', note: 'ἦν is inside εἰ. ποιῶν is a participle. παρεδώκαμεν with ἄν is the result, would have delivered.', href: '/lexicon/G3860' },
        ],
      },
      {
        title: 'Not lawful',
        body: 'Pilate tells them to judge by their own law. They reply that it is not lawful for them to put anyone to death. The last line is purpose: that the word of Jesus might be fulfilled.',
        lines: [
          { form: 'εἶπεν οὖν αὐτοῖς ὁ Πιλᾶτος λάβετε αὐτὸν ὑμεῖς καὶ κατὰ τὸν νόμον ὑμῶν κρίνατε αὐτόν', sound: 'EE-pen OON ow-TOICE HO pee-LA-tos LA-be-te ow-TON hoo-MICE kahee ka-TA TON NO-mon hoo-MON KREE-na-te ow-TON', gloss: 'Pilate said to them, Take him yourselves and judge him by your own law', note: 'εἶπεν is a main verb. λάβετε and κρίνατε are commands. ὑμῶν is genitive.', href: '/lexicon/G2983' },
          { form: 'εἶπον αὐτῷ οἱ Ἰουδαῖοι ἡμῖν οὐκ ἔξεστιν ἀποκτεῖναι οὐδένα', sound: 'EE-pon ow-TO HOY ee-oo-DAHEE-oy hay-MIN OOK E-xe-stin a-pok-TEE-nahee oo-DE-na', gloss: 'The Jews said to him, It is not lawful for us to put anyone to death', note: 'εἶπον is a main verb. ἔξεστιν is the main verb of what they said. ἀποκτεῖναι is an infinitive. ἡμῖν is dative.', href: '/lexicon/G1832' },
          { form: 'ἵνα ὁ λόγος τοῦ Ἰησοῦ πληρωθῇ ὃν εἶπεν σημαίνων ποίῳ θανάτῳ ἤμελλεν ἀποθνῄσκειν', sound: 'HEE-na HO LO-gos TOO ee-ay-SOO play-ro-THAY HON EE-pen say-MAHEE-non POY-o tha-NA-to AY-mel-len a-poth-NAY-skin', gloss: 'This was to fulfill the word that Jesus had spoken to show by what kind of death he was going to die', note: 'This ἵνα is purpose. πληρωθῇ is inside it. εἶπεν is inside ὃν. σημαίνων is a participle. ἀποθνῄσκειν is an infinitive.', href: '/lexicon/G4137' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many ἵνα clauses hold μιανθῶσιν and φάγωσιν, and what kind of ἵνα is it?', answer: 'One ἵνα, and it is purpose.' },
      { prompt: 'In the reply about the law, which verb is the main verb of what they said?', answer: 'ἔξεστιν.' },
      { prompt: 'In the last line, what is πληρωθῇ inside?', answer: 'It is inside the purpose ἵνα.' },
    ],
  }
}

function myKingdom(): CourseLesson {
  return {
    slug: 'my-kingdom',
    title: 'My kingdom',
    aim: 'Read John 18:33–36 and see that ἠγωνίζοντο ἄν means would have been fighting, while ἦν stays inside εἰ.',
    practices: ['Read John 18:36 aloud and find ἦν inside εἰ.', 'Read John 18:36 aloud and name the verb with ἄν.'],
    passage: { reference: 'John 18:33–36', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Would have been fighting',
        body: 'ἠγωνίζοντο ἄν means would have been fighting. ἦν stays inside εἰ and is not that verb.',
      },
    ],
    steps: [
      {
        title: 'Are you the King?',
        body: 'Pilate entered, called Jesus, and asked his question. Those three are main verbs. εἶ is only the verb of the question. Jesus answers with a question of his own.',
        lines: [
          { form: 'Εἰσῆλθεν οὖν πάλιν εἰς τὸ πραιτώριον ὁ Πιλᾶτος καὶ ἐφώνησεν τὸν Ἰησοῦν καὶ εἶπεν αὐτῷ σὺ εἶ ὁ βασιλεὺς τῶν Ἰουδαίων;', sound: 'ee-SAYL-then OON PA-lin ICE TO prahee-TO-ree-on HO pee-LA-tos kahee e-FO-nay-sen TON ee-ay-SOON kahee EE-pen ow-TO SOO EE HO ba-see-LYOOCE TON ee-oo-DAHEE-on', gloss: 'So Pilate entered his headquarters again and called Jesus and said to him, Are you the King of the Jews?', note: 'εἰσῆλθεν, ἐφώνησεν, and εἶπεν are main verbs. εἶ is the verb of the question. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G1525' },
          { form: 'ἀπεκρίθη Ἰησοῦς ἀπὸ σεαυτοῦ σὺ τοῦτο λέγεις ἢ ἄλλοι εἶπόν σοι περὶ ἐμοῦ;', sound: 'a-pe-KREE-thay ee-ay-SOOS a-PO se-ow-TOO SOO TOO-to LE-ghice AY AL-loy EE-pon SOY pe-REE e-MOO', gloss: 'Do you say this of your own accord, or did others say it to you about me?', note: 'λέγεις and εἶπον are the verbs of the two questions. ἐμοῦ is genitive after περί.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Am I a Jew?',
        body: 'Pilate protests and points to the nation and chief priests. Jesus then says his kingdom is not of this world.',
        lines: [
          { form: 'ἀπεκρίθη ὁ Πιλᾶτος μήτι ἐγὼ Ἰουδαῖός εἰμι;', sound: 'a-pe-KREE-thay HO pee-LA-tos MAY-tee e-GO ee-oo-DAHEE-os EE-mee', gloss: 'Am I a Jew?', note: 'εἰμί is the verb of the question. μήτι expects the answer no.', href: '/lexicon/G1510' },
          { form: 'τὸ ἔθνος τὸ σὸν καὶ οἱ ἀρχιερεῖς παρέδωκάν σε ἐμοί τί ἐποίησας;', sound: 'TO ETH-nos TO SON kahee HOY ar-khee-e-RICE pa-RE-do-kan SE e-MOY TEE e-POY-ay-sas', gloss: 'Your own nation and the chief priests have delivered you over to me. What have you done?', note: 'παρέδωκαν is the main verb. ἐμοί is dative. ἐποίησας is the verb of the question.', href: '/lexicon/G3860' },
          { form: 'Ἀπεκρίθη Ἰησοῦς ἡ βασιλεία ἡ ἐμὴ οὐκ ἔστιν ἐκ τοῦ κόσμου τούτου', sound: 'a-pe-KREE-thay ee-ay-SOOS HAY ba-see-LEE-a HAY e-MAY OOK E-stin EK TOO KOS-moo TOO-too', gloss: 'My kingdom is not of this world', note: 'ἔστιν is the main verb.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Not from here',
        body: 'Jesus describes what would have happened if his kingdom were of this world. Then he says plainly that it is not.',
        lines: [
          { form: 'εἰ ἐκ τοῦ κόσμου τούτου ἦν ἡ βασιλεία ἡ ἐμή οἱ ὑπηρέται οἱ ἐμοὶ ἠγωνίζοντο ἂν ἵνα μὴ παραδοθῶ τοῖς Ἰουδαίοις', sound: 'EE EK TOO KOS-moo TOO-too AYN HAY ba-see-LEE-a HAY e-MAY HOY hoo-pay-RE-tahee HOY e-MOY ay-go-NEE-dzon-to AN HEE-na MAY pa-ra-do-THO TOICE ee-oo-DAHEE-oice', gloss: 'If my kingdom were of this world, my servants would have been fighting, that I might not be delivered over to the Jews', note: 'ἦν is inside εἰ. ἠγωνίζοντο with ἄν is the result, would have been fighting. This ἵνα is purpose. παραδοθῶ is inside it. τοῖς Ἰουδαίοις is dative.', href: '/lexicon/G75' },
          { form: 'νῦν δὲ ἡ βασιλεία ἡ ἐμὴ οὐκ ἔστιν ἐντεῦθεν', sound: 'NOON DE HAY ba-see-LEE-a HAY e-MAY OOK E-stin en-TYOO-then', gloss: 'But my kingdom is not from the world', note: 'ἔστιν is the main verb. The Greek says from here. The reader’s English is from the world.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἠγωνίζοντο ἄν mean?', answer: 'Would have been fighting.' },
      { prompt: 'Where does ἦν stand in the conditional sentence?', answer: 'Inside εἰ, and it is not the verb with ἄν.' },
      { prompt: 'What kind of ἵνα is in the conditional sentence?', answer: 'It is purpose.' },
    ],
  }
}

function whatIsTruth(): CourseLesson {
  return {
    slug: 'what-is-truth',
    title: 'What is truth?',
    aim: 'Read John 18:37–40 and see that the ἵνα after συνήθεια tells what the custom is, not purpose.',
    practices: ['Read John 18:37 aloud and find the purpose ἵνα.', 'Read John 18:39 aloud and find the ἵνα after συνήθεια.'],
    passage: { reference: 'John 18:37–40', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'A custom that',
        body: 'ἵνα after συνήθεια tells what the custom is. It is not purpose. The ἵνα in the previous verse, to bear witness, is purpose.',
      },
    ],
    steps: [
      {
        title: 'So you are a king?',
        body: 'Pilate asks whether Jesus is a king. Jesus answers that Pilate is the one saying it. εἰμί stands inside ὅτι. The two perfects, I was born and I have come, are main verbs.',
        lines: [
          { form: 'Εἶπεν οὖν αὐτῷ ὁ Πιλᾶτος οὐκοῦν βασιλεὺς εἶ σύ;', sound: 'EE-pen OON ow-TO HO pee-LA-tos oo-KOON ba-see-LYOOCE EE SOO', gloss: 'Then Pilate said to him, So you are a king?', note: 'εἶπεν is the main verb. εἶ is the verb of the question.', href: '/lexicon/G2036' },
          { form: 'ἀπεκρίθη ὁ Ἰησοῦς σὺ λέγεις ὅτι βασιλεύς εἰμι ἐγὼ εἰς τοῦτο γεγέννημαι καὶ εἰς τοῦτο ἐλήλυθα εἰς τὸν κόσμον', sound: 'a-pe-KREE-thay HO ee-ay-SOOS SOO LE-ghice HO-tee ba-see-LYOOCE EE-mee e-GO ICE TOO-to ghe-GHEN-nay-mahee kahee ICE TOO-to e-LAY-loo-tha ICE TON KOS-mon', gloss: 'You say that I am a king. For this purpose I was born and for this purpose I have come into the world', note: 'λέγεις is a main verb. εἰμί is inside ὅτι. γεγέννημαι and ἐλήλυθα are perfect and are main verbs.', href: '/lexicon/G1080' },
        ],
      },
      {
        title: 'To bear witness',
        body: 'The purpose is to bear witness to the truth. Everyone who is of the truth listens to his voice, and Pilate asks what truth is.',
        lines: [
          { form: 'ἵνα μαρτυρήσω τῇ ἀληθείᾳ', sound: 'HEE-na mar-too-RAY-so TAY a-lay-THEE-a', gloss: 'to bear witness to the truth', note: 'This ἵνα is purpose. μαρτυρήσω is inside it. τῇ ἀληθείᾳ is dative.', href: '/lexicon/G3140' },
          { form: 'πᾶς ὁ ὢν ἐκ τῆς ἀληθείας ἀκούει μου τῆς φωνῆς', sound: 'PAS HO ON EK TAYS a-lay-THEE-as a-KOO-ee MOO TAYS fo-NACE', gloss: 'Everyone who is of the truth listens to my voice', note: 'ὁ ὤν is a participle, who is. ἀκούει is the main verb. τῆς φωνῆς is genitive.', href: '/lexicon/G191' },
          { form: 'Λέγει αὐτῷ ὁ Πιλᾶτος τί ἐστιν ἀλήθεια;', sound: 'LE-ghee ow-TO HO pee-LA-tos TEE E-stin a-LAY-thee-a', gloss: 'Pilate said to him, What is truth?', note: 'λέγει is present. The reader says said. ἐστιν is the verb of the question.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The custom',
        body: 'Pilate went outside and says he finds no guilt. λέγει is present, and the reader says told. He then names a custom. The ἵνα after συνήθεια tells what the custom is. It is not purpose.',
        lines: [
          { form: 'καὶ τοῦτο εἰπὼν πάλιν ἐξῆλθεν πρὸς τοὺς Ἰουδαίους καὶ λέγει αὐτοῖς ἐγὼ οὐδεμίαν εὑρίσκω ἐν αὐτῷ αἰτίαν', sound: 'kahee TOO-to ee-PON PA-lin e-XAYL-then PROS TOOCE ee-oo-DAHEE-ooce kahee LE-ghee ow-TOICE e-GO oo-de-MEE-an hyoo-REE-sko EN ow-TO ahee-TEE-an', gloss: 'After he had said this, he went back outside to the Jews and told them, I find no guilt in him', note: 'εἰπών is a participle. ἐξῆλθεν is a main verb. λέγει is present. The reader says told. εὑρίσκω is the verb of the statement.', href: '/lexicon/G1831' },
          { form: 'ἔστιν δὲ συνήθεια ὑμῖν ἵνα ἕνα ἀπολύσω ὑμῖν ἐν τῷ πάσχα', sound: 'E-stin DE soo-NAY-thee-a hoo-MIN HEE-na HE-na a-po-LOO-so hoo-MIN EN TO PA-skha', gloss: 'But you have a custom that I should release one man for you at the Passover', note: 'ἔστιν is the main verb. This ἵνα tells what the custom is. It is not purpose. ἀπολύσω is inside it. ὑμῖν is dative.', href: '/lexicon/G2443' },
          { form: 'βούλεσθε οὖν ἀπολύσω ὑμῖν τὸν βασιλέα τῶν Ἰουδαίων;', sound: 'BOO-le-sthe OON a-po-LOO-so hoo-MIN TON ba-see-LE-a TON ee-oo-DAHEE-on', gloss: 'So do you want me to release to you the King of the Jews?', note: 'βούλεσθε is the main verb. ἀπολύσω depends on it. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G1014' },
          { form: 'ἐκραύγασαν οὖν πάλιν λέγοντες μὴ τοῦτον ἀλλὰ τὸν Βαραββᾶν ἦν δὲ ὁ Βαραββᾶς λῃστής', sound: 'e-KROW-ga-san OON PA-lin LE-gon-tes MAY TOO-ton al-LA TON ba-rab-BAN AYN DE HO ba-rab-BAS lay-STACE', gloss: 'They cried out again, Not this man, but Barabbas! Now Barabbas was a robber', note: 'ἐκραύγασαν is the main verb. λέγοντες is a participle. ἦν is the main verb of the last clause.', href: '/lexicon/G2905' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ἵνα after συνήθεια tell?', answer: 'It tells what the custom is, and it is not purpose.' },
      { prompt: 'What kind of ἵνα is the one with μαρτυρήσω?', answer: 'It is purpose.' },
      { prompt: 'In the last line, which verb is the main verb of the final clause?', answer: 'ἦν.' },
    ],
  }
}

function crownOfThorns(): CourseLesson {
  return {
    slug: 'crown-of-thorns',
    title: 'A crown of thorns',
    aim: 'Read John 19:1–5 and see how the imperfect ἐδίδοσαν tells of repeated striking.',
    practices: ['Read John 19:3 aloud and name the imperfect verb that means they kept striking.', 'Read John 19:5 aloud and point to the participle that says wearing.'],
    passage: { reference: 'John 19:1–5', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'The imperfect ἐδίδοσαν',
        body: 'ἐδίδοσαν is imperfect. They kept striking him. The reader says struck.',
      },
    ],
    steps: [
      {
        title: 'Pilate takes and flogs Jesus',
        body: 'Pilate took Jesus and flogged him. Both verbs are aorist. The soldiers, having twisted a crown of thorns, put it on his head and arrayed him in a purple robe.',
        lines: [
          { form: 'Τότε οὖν ἔλαβεν ὁ Πιλᾶτος τὸν Ἰησοῦν καὶ ἐμαστίγωσεν', sound: 'TO-te OON E-la-ben HO pee-LA-tos TON ee-ay-SOON kahee e-ma-STEE-go-sen', gloss: 'Then Pilate took Jesus and flogged him', note: 'ἔλαβεν and ἐμαστίγωσεν are aorist main verbs.', href: '/lexicon/G3146' },
          { form: 'καὶ οἱ στρατιῶται πλέξαντες στέφανον ἐξ ἀκανθῶν ἐπέθηκαν αὐτοῦ τῇ κεφαλῇ καὶ ἱμάτιον πορφυροῦν περιέβαλον αὐτὸν', sound: 'kahee HOY stra-tee-O-tahee PLE-xan-tes STE-fa-non EX a-kan-THON e-PE-thay-kan ow-TOO TAY ke-fa-LAY kahee hee-MA-tee-on por-foo-ROON pe-ree-E-ba-lon ow-TON', gloss: 'And the soldiers twisted together a crown of thorns and put it on his head and arrayed him in a purple robe', note: 'πλέξαντες is an aorist participle. ἐπέθηκαν and περιέβαλον are main verbs. τῇ κεφαλῇ is dative. ἀκανθῶν is genitive.', href: '/lexicon/G4120' },
        ],
      },
      {
        title: 'They kept striking him',
        body: 'The soldiers keep coming up to Jesus and hailing him as King of the Jews. They also keep striking him with their hands. The imperfect ἐδίδοσαν shows this was repeated.',
        lines: [
          { form: 'καὶ ἤρχοντο πρὸς αὐτὸν καὶ ἔλεγον χαῖρε ὁ βασιλεὺς τῶν Ἰουδαίων καὶ ἐδίδοσαν αὐτῷ ῥαπίσματα', sound: 'kahee AYR-khon-to PROS ow-TON kahee E-le-gon KHAHEE-re HO ba-see-LYOOCE TON ee-oo-DAHEE-on kahee e-DEE-do-san ow-TO hra-PIS-ma-ta', gloss: 'They came up to him, saying, Hail, King of the Jews! and struck him with their hands', note: 'ἤρχοντο and ἔλεγον are imperfect. ἐδίδοσαν is imperfect, they kept striking. The reader says struck. αὐτῷ is dative.', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'Behold the man',
        body: 'Pilate went out again. λέγει is present, and the reader says said. The ἵνα is purpose: that you may know. εὑρίσκω is inside ὅτι. Jesus came out wearing the crown, and Pilate says, Behold the man.',
        lines: [
          { form: 'Καὶ ἐξῆλθεν πάλιν ἔξω ὁ Πιλᾶτος καὶ λέγει αὐτοῖς ἴδε ἄγω ὑμῖν αὐτὸν ἔξω ἵνα γνῶτε ὅτι οὐδεμίαν αἰτίαν εὑρίσκω ἐν αὐτῷ', sound: 'kahee e-XAYL-then PA-lin E-xo HO pee-LA-tos kahee LE-ghee ow-TOICE EE-de A-go hoo-MIN ow-TON E-xo HEE-na GNO-te HO-tee oo-de-MEE-an ahee-TEE-an hyoo-REE-sko EN ow-TO', gloss: 'Pilate went out again and said to them, See, I am bringing him out to you that you may know that I find no guilt in him', note: 'ἐξῆλθεν is a main verb. λέγει is present. The reader says said. This ἵνα is purpose. γνῶτε is inside it. εὑρίσκω is inside ὅτι.', href: '/lexicon/G1097' },
          { form: 'Ἐξῆλθεν οὖν ὁ Ἰησοῦς ἔξω φορῶν τὸν ἀκάνθινον στέφανον καὶ τὸ πορφυροῦν ἱμάτιον καὶ λέγει αὐτοῖς ἰδοὺ ὁ ἄνθρωπος', sound: 'e-XAYL-then OON HO ee-ay-SOOS E-xo fo-RON TON a-KAN-thee-non STE-fa-non kahee TO por-foo-ROON hee-MA-tee-on kahee LE-ghee ow-TOICE ee-DOO HO AN-thro-pos', gloss: 'So Jesus came out, wearing the crown of thorns and the purple robe. Pilate said to them, Behold the man!', note: 'φορῶν is a participle, wearing. ἐξῆλθεν is a main verb. λέγει is present. The reader says said.', href: '/lexicon/G5409' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:3, what does the imperfect ἐδίδοσαν tell you about the striking?', answer: 'They kept striking him; the reader says struck.' },
      { prompt: 'In John 19:4, what is the ἵνα clause expressing?', answer: 'Purpose: that you may know.' },
      { prompt: 'In John 19:5, what does the participle φορῶν mean?', answer: 'Wearing.' },
    ],
  }
}

function noAuthority(): CourseLesson {
  return {
    slug: 'no-authority',
    title: 'No authority unless given',
    aim: 'Read John 19:6–11 and see ἦν δεδομένον as εἰμί with a perfect participle: it had been given.',
    practices: ['Read John 19:11 aloud and name the perfect participle in ἦν δεδομένον.', 'Read John 19:10 aloud and point to the two infinitives after ἔχω.'],
    passage: { reference: 'John 19:6–11', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'ἦν δεδομένον',
        body: 'ἦν δεδομένον is εἰμί with a perfect participle: it had been given.',
      },
    ],
    steps: [
      {
        title: 'Crucify him',
        body: 'When they saw him, they cried out, Crucify him. εἶδον is inside ὅτε. Pilate tells them to take him and crucify him. λέγει is present, and the reader says said.',
        lines: [
          { form: 'ὅτε οὖν εἶδον αὐτὸν οἱ ἀρχιερεῖς καὶ οἱ ὑπηρέται ἐκραύγασαν λέγοντες σταύρωσον σταύρωσον', sound: 'HO-te OON EE-don ow-TON HOY ar-khee-e-RICE kahee HOY hoo-pay-RE-tahee e-KROW-ga-san LE-gon-tes STOW-ro-son STOW-ro-son', gloss: 'When the chief priests and the officers saw him, they cried out, Crucify him, crucify him!', note: 'εἶδον is inside ὅτε. ἐκραύγασαν is the main verb. λέγοντες is a participle. σταύρωσον is an aorist imperative.', href: '/lexicon/G2905' },
          { form: 'Λέγει αὐτοῖς ὁ Πιλᾶτος λάβετε αὐτὸν ὑμεῖς καὶ σταυρώσατε ἐγὼ γὰρ οὐχ εὑρίσκω ἐν αὐτῷ αἰτίαν', sound: 'LE-ghee ow-TOICE HO pee-LA-tos LA-be-te ow-TON hoo-MICE kahee stow-RO-sa-te e-GO GAR OOKH hyoo-REE-sko EN ow-TO ahee-TEE-an', gloss: 'Pilate said to them, Take him yourselves and crucify him, for I find no guilt in him', note: 'λέγει is present. The reader says said. λάβετε and σταυρώσατε are commands. εὑρίσκω is a main verb.', href: '/lexicon/G4717' },
        ],
      },
      {
        title: 'Pilate is more afraid',
        body: 'The Jews say he ought to die because he made himself the Son of God. ἐποίησεν is inside ὅτι. When Pilate heard that, he was more afraid. ἤκουσεν is inside ὅτε. He entered again and asked where Jesus was from. Jesus gave him no answer.',
        lines: [
          { form: 'ἀπεκρίθησαν αὐτῷ οἱ Ἰουδαῖοι ἡμεῖς νόμον ἔχομεν καὶ κατὰ τὸν νόμον ὀφείλει ἀποθανεῖν ὅτι υἱὸν θεοῦ ἑαυτὸν ἐποίησεν', sound: 'a-pe-KREE-thay-san ow-TO HOY ee-oo-DAHEE-oy hay-MICE NO-mon E-kho-men kahee ka-TA TON NO-mon o-FEE-lee a-po-tha-NIN HO-tee hwee-ON the-OO he-ow-TON e-POY-ay-sen', gloss: 'The Jews answered him, We have a law, and according to that law he ought to die because he has made himself the Son of God', note: 'ἔχομεν and ὀφείλει are main verbs. ἀποθανεῖν is an infinitive. ἐποίησεν is inside ὅτι. θεοῦ is genitive.', href: '/lexicon/G3784' },
          { form: 'Ὅτε οὖν ἤκουσεν ὁ Πιλᾶτος τοῦτον τὸν λόγον μᾶλλον ἐφοβήθη', sound: 'HO-te OON AY-koo-sen HO pee-LA-tos TOO-ton TON LO-gon MAL-lon e-fo-BAY-thay', gloss: 'When Pilate heard this statement, he was even more afraid', note: 'ἤκουσεν is inside ὅτε. ἐφοβήθη is the main verb.', href: '/lexicon/G5399' },
          { form: 'καὶ εἰσῆλθεν εἰς τὸ πραιτώριον πάλιν καὶ λέγει τῷ Ἰησοῦ πόθεν εἶ σύ; ὁ δὲ Ἰησοῦς ἀπόκρισιν οὐκ ἔδωκεν αὐτῷ', sound: 'kahee ee-SAYL-then ICE TO prahee-TO-ree-on PA-lin kahee LE-ghee TO ee-ay-SOO PO-then EE SOO HO DE ee-ay-SOOS a-PO-kree-sin OOK E-do-ken ow-TO', gloss: 'He entered his headquarters again and said to Jesus, Where are you from? But Jesus gave him no answer', note: 'εἰσῆλθεν and ἔδωκεν are main verbs. λέγει is present. The reader says said. εἶ is the verb of the question. τῷ Ἰησοῦ is dative.', href: '/lexicon/G1525' },
        ],
      },
      {
        title: 'Authority from above',
        body: 'Pilate asks two questions. λαλεῖς is present, and the reader says will not speak. ἔχω stands inside ὅτι. Jesus answers that Pilate had no authority unless it had been given from above. ἦν δεδομένον is εἰμί with a perfect participle, and it stands inside εἰ μή.',
        lines: [
          { form: 'λέγει οὖν αὐτῷ ὁ Πιλᾶτος ἐμοὶ οὐ λαλεῖς; οὐκ οἶδας ὅτι ἐξουσίαν ἔχω ἀπολῦσαί σε καὶ ἐξουσίαν ἔχω σταυρῶσαί σε;', sound: 'LE-ghee OON ow-TO HO pee-LA-tos e-MOY OO la-LIS OOK OY-das HO-tee e-xoo-SEE-an E-kho a-po-LOO-sahee SE kahee e-xoo-SEE-an E-kho stow-RO-sahee SE', gloss: 'So Pilate said to him, You will not speak to me? Do you not know that I have authority to release you and authority to crucify you?', note: 'λέγει is present. The reader says said. λαλεῖς is present. The reader says will not speak. ἔχω is inside ὅτι. ἀπολῦσαι and σταυρῶσαι are infinitives.', href: '/lexicon/G1492' },
          { form: 'ἀπεκρίθη αὐτῷ Ἰησοῦς οὐκ εἶχες ἐξουσίαν κατ᾽ ἐμοῦ οὐδεμίαν εἰ μὴ ἦν δεδομένον σοι ἄνωθεν', sound: 'a-pe-KREE-thay ow-TO ee-ay-SOOS OOK EE-khes e-xoo-SEE-an KAT e-MOO oo-de-MEE-an EE MAY AYN de-do-ME-non SOY A-no-then', gloss: 'You would have no authority over me at all unless it had been given you from above', note: 'εἶχες is imperfect. The reader says would have. ἦν δεδομένον is εἰμί with a perfect participle, it had been given. ἦν is inside εἰ μή. σοι is dative.', href: '/lexicon/G1325' },
          { form: 'διὰ τοῦτο ὁ παραδούς μέ σοι μείζονα ἁμαρτίαν ἔχει', sound: 'dee-A TOO-to HO pa-ra-DOOCE ME SOY MEE-dzo-na ha-mar-TEE-an E-khee', gloss: 'Therefore he who delivered me over to you has the greater sin', note: 'ὁ παραδούς is an aorist participle. ἔχει is the main verb. σοι is dative.', href: '/lexicon/G3860' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:11, what is ἦν δεδομένον?', answer: 'εἰμί with a perfect participle: it had been given.' },
      { prompt: 'In John 19:10, what are ἀπολῦσαι and σταυρῶσαι?', answer: 'Infinitives.' },
      { prompt: 'In John 19:9, what is the verb of the question πόθεν εἶ σύ;', answer: 'εἶ.' },
    ],
  }
}

function beholdYourKing(): CourseLesson {
  return {
    slug: 'behold-your-king',
    title: 'Behold your King',
    aim: 'Read John 19:12–16 and see ἵνα σταυρωθῇ as purpose and ἀπολύσῃς inside ἐάν.',
    practices: ['Read John 19:12 aloud and name the verb that stands inside ἐάν.', 'Read John 19:16 aloud and name the purpose clause with ἵνα.'],
    passage: { reference: 'John 19:12–16', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Purpose and condition',
        body: 'ἵνα σταυρωθῇ is purpose: that he might be crucified. ἀπολύσῃς stands inside ἐάν.',
      },
    ],
    steps: [
      {
        title: 'If you release this man',
        body: 'Pilate sought to release him. ἐζήτει is imperfect. The Jews cried out that if he releases this man, he is not Caesar’s friend. ἀπολύσῃς is inside ἐάν. εἶ is the main verb of that result.',
        lines: [
          { form: 'ἐκ τούτου ὁ Πιλᾶτος ἐζήτει ἀπολῦσαι αὐτόν', sound: 'EK TOO-too HO pee-LA-tos e-DZAY-tee a-po-LOO-sahee ow-TON', gloss: 'From then on Pilate sought to release him', note: 'ἐζήτει is imperfect, sought, and it is the main verb. ἀπολῦσαι is an infinitive.', href: '/lexicon/G2212' },
          { form: 'Οἱ δὲ Ἰουδαῖοι ἐκραύγασαν λέγοντες ἐὰν τοῦτον ἀπολύσῃς οὐκ εἶ φίλος τοῦ Καίσαρος πᾶς ὁ βασιλέα ἑαυτὸν ποιῶν ἀντιλέγει τῷ Καίσαρι', sound: 'HOY DE ee-oo-DAHEE-oy e-KROW-ga-san LE-gon-tes e-AN TOO-ton a-po-LOO-sace OOK EE FEE-los TOO KAHEE-sa-ros PAS HO ba-see-LE-a he-ow-TON poy-ON an-tee-LE-ghee TO KAHEE-sa-ree', gloss: 'but the Jews cried out, If you release this man, you are not Caesar’s friend. Everyone who makes himself a king opposes Caesar', note: 'ἐκραύγασαν is the main verb. ἀπολύσῃς is inside ἐάν. εἶ is the main verb of that result. ποιῶν is a participle. ἀντιλέγει is the main verb of the next clause. τῷ Καίσαρι is dative.', href: '/lexicon/G630' },
        ],
      },
      {
        title: 'Behold your King',
        body: 'When Pilate had heard these words, he brought Jesus out and sat down. ἀκούσας is a participle. It was about the sixth hour. He says to the Jews, Behold your King. λέγει is present, and the reader says said.',
        lines: [
          { form: 'Ὁ οὖν Πιλᾶτος ἀκούσας τῶν λόγων τούτων ἤγαγεν ἔξω τὸν Ἰησοῦν καὶ ἐκάθισεν ἐπὶ βήματος εἰς τόπον λεγόμενον Λιθόστρωτον Ἑβραϊστὶ δὲ Γαββαθα', sound: 'HO OON pee-LA-tos a-KOO-sas TON LO-gon TOO-ton AY-ga-ghen E-xo TON ee-ay-SOON kahee e-KA-thee-sen e-PEE BAY-ma-tos ICE TO-pon le-GO-me-non lee-THO-stro-ton he-bra-ee-STEE DE GAB-ba-tha', gloss: 'So when Pilate heard these words, he brought Jesus out and sat down on the judgment seat at a place called The Stone Pavement, and in Aramaic Gabbatha', note: 'ἀκούσας is an aorist participle. ἤγαγεν and ἐκάθισεν are main verbs. λεγόμενον is a participle. τῶν λόγων is genitive.', href: '/lexicon/G191' },
          { form: 'ἦν δὲ παρασκευὴ τοῦ πάσχα ὥρα ἦν ὡς ἕκτη καὶ λέγει τοῖς Ἰουδαίοις ἴδε ὁ βασιλεὺς ὑμῶν', sound: 'AYN DE pa-ra-skyoo-AY TOO PA-skha HO-ra AYN hos HEK-tay kahee LE-ghee TOICE ee-oo-DAHEE-oice EE-de HO ba-see-LYOOCE hoo-MON', gloss: 'Now it was the day of Preparation of the Passover. It was about the sixth hour. He said to the Jews, Behold your King!', note: 'ἦν is a main verb. λέγει is present. The reader says said. τοῖς Ἰουδαίοις is dative. ὑμῶν is genitive.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'We have no king but Caesar',
        body: 'They cried out, Away with him, crucify him. σταυρώσω is future: shall I crucify. The priests say they have no king except Caesar. Then he delivered Jesus over to be crucified. That ἵνα is purpose.',
        lines: [
          { form: 'ἐκραύγασαν οὖν ἐκεῖνοι ἆρον ἆρον σταύρωσον αὐτόν λέγει αὐτοῖς ὁ Πιλᾶτος τὸν βασιλέα ὑμῶν σταυρώσω;', sound: 'e-KROW-ga-san OON e-KEE-noy A-ron A-ron STOW-ro-son ow-TON LE-ghee ow-TOICE HO pee-LA-tos TON ba-see-LE-a hoo-MON stow-RO-so', gloss: 'They cried out, Away with him, away with him, crucify him! Pilate said to them, Shall I crucify your King?', note: 'ἐκραύγασαν is the main verb. ἆρον and σταύρωσον are aorist imperatives. λέγει is present. The reader says said. σταυρώσω is future, the question.', href: '/lexicon/G4717' },
          { form: 'ἀπεκρίθησαν οἱ ἀρχιερεῖς οὐκ ἔχομεν βασιλέα εἰ μὴ Καίσαρα', sound: 'a-pe-KREE-thay-san HOY ar-khee-e-RICE OOK E-kho-men ba-see-LE-a EE MAY KAHEE-sa-ra', gloss: 'The chief priests answered, We have no king but Caesar', note: 'ἀπεκρίθησαν and ἔχομεν are main verbs. εἰ μή means except.', href: '/lexicon/G2192' },
          { form: 'Τότε οὖν παρέδωκεν αὐτὸν αὐτοῖς ἵνα σταυρωθῇ παρέλαβον οὖν τὸν Ἰησοῦν', sound: 'TO-te OON pa-RE-do-ken ow-TON ow-TOICE HEE-na stow-ro-THAY pa-RE-la-bon OON TON ee-ay-SOON', gloss: 'So he delivered him over to them to be crucified. So they took Jesus', note: 'παρέδωκεν and παρέλαβον are main verbs. This ἵνα is purpose. σταυρωθῇ is inside it. αὐτοῖς is dative.', href: '/lexicon/G4717' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:12, where does ἀπολύσῃς stand?', answer: 'Inside ἐάν.' },
      { prompt: 'In John 19:16, what does the ἵνα clause express?', answer: 'Purpose: that he might be crucified.' },
      { prompt: 'In John 19:15, what does εἰ μή mean?', answer: 'Except.' },
    ],
  }
}

function whatIHaveWritten(): CourseLesson {
  return {
    slug: 'what-i-have-written',
    title: 'What I have written',
    aim: 'Read John 19:17–22 and see γέγραφα as perfect and μὴ γράφε as a present imperative.',
    practices: ['Read John 19:22 aloud and point to the two perfect forms of γέγραφα.', 'Read John 19:21 aloud and name the present imperative μὴ γράφε.'],
    passage: { reference: 'John 19:17–22', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Perfect and present imperative',
        body: 'γέγραφα is perfect: I have written. Pilate says it twice. μὴ γράφε is a present imperative: do not write.',
      },
    ],
    steps: [
      {
        title: 'The place of a skull',
        body: 'He went out bearing his own cross. βαστάζων is a participle, and ἐξῆλθεν is the main verb. There, inside ὅπου, they crucified him, with two others on either side.',
        lines: [
          { form: 'καὶ βαστάζων ἑαυτῷ τὸν σταυρὸν ἐξῆλθεν εἰς τὸν λεγόμενον κρανίου τόπον ὃ λέγεται Ἑβραϊστὶ Γολγοθα', sound: 'kahee ba-STA-dzon he-ow-TO TON stow-RON e-XAYL-then ICE TON le-GO-me-non kra-NEE-oo TO-pon HO LE-ghe-tahee he-bra-ee-STEE GOL-go-tha', gloss: 'and he went out, bearing his own cross, to the place called The Place of a Skull, which in Aramaic is called Golgotha', note: 'βαστάζων is a participle. ἐξῆλθεν is the main verb. λέγεται is inside the relative ὃ. κρανίου is genitive.', href: '/lexicon/G941' },
          { form: 'ὅπου αὐτὸν ἐσταύρωσαν καὶ μετ᾽ αὐτοῦ ἄλλους δύο ἐντεῦθεν καὶ ἐντεῦθεν μέσον δὲ τὸν Ἰησοῦν', sound: 'HO-poo ow-TON e-STOW-ro-san kahee MET ow-TOO AL-looce DOO-o en-TYOO-then kahee en-TYOO-then ME-son DE TON ee-ay-SOON', gloss: 'There they crucified him, and with him two others, one on either side, and Jesus between them', note: 'ἐσταύρωσαν is inside ὅπου. It is not a main verb outside that clause.', href: '/lexicon/G4717' },
        ],
      },
      {
        title: 'The inscription on the cross',
        body: 'Pilate wrote an inscription and put it on the cross. ἦν γεγραμμένον is εἰμί with a perfect participle: it was written. Many of the Jews read it. ἦν is inside ὅτι, and ἐσταυρώθη is inside ὅπου.',
        lines: [
          { form: 'Ἔγραψεν δὲ καὶ τίτλον ὁ Πιλᾶτος καὶ ἔθηκεν ἐπὶ τοῦ σταυροῦ ἦν δὲ γεγραμμένον', sound: 'E-gra-psen DE kahee TIT-lon HO pee-LA-tos kahee E-thay-ken e-PEE TOO stow-ROO AYN DE ghe-gram-ME-non', gloss: 'Pilate also wrote an inscription and put it on the cross. It was written', note: 'ἔγραψεν and ἔθηκεν are main verbs. ἦν γεγραμμένον is εἰμί with a perfect participle, it was written. τοῦ σταυροῦ is genitive.', href: '/lexicon/G5087' },
          { form: 'Ἰησοῦς ὁ Ναζωραῖος ὁ βασιλεὺς τῶν Ἰουδαίων', sound: 'ee-ay-SOOS HO na-dzo-RAHEE-os HO ba-see-LYOOCE TON ee-oo-DAHEE-on', gloss: 'Jesus of Nazareth, the King of the Jews', note: 'These are the words that were written. τῶν Ἰουδαίων is genitive.' },
          { form: 'τοῦτον οὖν τὸν τίτλον πολλοὶ ἀνέγνωσαν τῶν Ἰουδαίων ὅτι ἐγγὺς ἦν ὁ τόπος τῆς πόλεως ὅπου ἐσταυρώθη ὁ Ἰησοῦς', sound: 'TOO-ton OON TON TIT-lon pol-LOY a-NE-gno-san TON ee-oo-DAHEE-on HO-tee eng-GOOS AYN HO TO-pos TAYS PO-le-oce HO-poo e-stow-RO-thay HO ee-ay-SOOS', gloss: 'Many of the Jews read this inscription, for the place where Jesus was crucified was near the city', note: 'ἀνέγνωσαν is the main verb. ἦν is inside ὅτι. ἐσταυρώθη is inside ὅπου. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G314' },
        ],
      },
      {
        title: 'What I have written I have written',
        body: 'The inscription was written in Aramaic, in Latin, and in Greek. The chief priests tell Pilate not to write The King of the Jews, but rather that this man said he is King of the Jews. Pilate answers, What I have written I have written.',
        lines: [
          { form: 'καὶ ἦν γεγραμμένον Ἑβραϊστί Ῥωμαϊστί Ἑλληνιστί', sound: 'kahee AYN ghe-gram-ME-non he-bra-ee-STEE hro-ma-ee-STEE hel-lay-nee-STEE', gloss: 'and it was written in Aramaic, in Latin, and in Greek', note: 'ἦν γεγραμμένον is εἰμί with a perfect participle.', href: '/lexicon/G1125' },
          { form: 'ἔλεγον οὖν τῷ Πιλάτῳ οἱ ἀρχιερεῖς τῶν Ἰουδαίων μὴ γράφε ὁ βασιλεὺς τῶν Ἰουδαίων ἀλλ᾽ ὅτι ἐκεῖνος εἶπεν βασιλεύς εἰμι τῶν Ἰουδαίων', sound: 'E-le-gon OON TO pee-LA-to HOY ar-khee-e-RICE TON ee-oo-DAHEE-on MAY GRA-fe HO ba-see-LYOOCE TON ee-oo-DAHEE-on ALL HO-tee e-KEE-nos EE-pen ba-see-LYOOCE EE-mee TON ee-oo-DAHEE-on', gloss: 'So the chief priests of the Jews said to Pilate, Do not write, The King of the Jews, but rather, This man said, I am King of the Jews', note: 'ἔλεγον is imperfect. The reader says said. μὴ γράφε is a present imperative, do not write. εἶπεν and εἰμί are inside ὅτι. τῷ Πιλάτῳ is dative.', href: '/lexicon/G1125' },
          { form: 'ἀπεκρίθη ὁ Πιλᾶτος ὃ γέγραφα γέγραφα', sound: 'a-pe-KREE-thay HO pee-LA-tos HO GHE-gra-fa GHE-gra-fa', gloss: 'Pilate answered, What I have written I have written', note: 'ἀπεκρίθη is the main verb. Both forms of γέγραφα are perfect. The first stands inside the relative ὃ.', href: '/lexicon/G1125' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:22, what tense is γέγραφα?', answer: 'Perfect: I have written.' },
      { prompt: 'In John 19:21, what kind of imperative is μὴ γράφε?', answer: 'A present imperative: do not write.' },
      { prompt: 'In John 19:20, where does ἐσταυρώθη stand?', answer: 'Inside ὅπου.' },
    ],
  }
}

function letUsNotTear(): CourseLesson {
  return {
    slug: 'let-us-not-tear',
    title: 'Let us not tear it',
    aim: 'Read John 19:23–27 and see how the soldiers\' hortatory subjunctives and the purpose ἵνα work.',
    practices: ['Read John 19:24 aloud and name the two hortatory subjunctives.', 'Read John 19:26 aloud and name the main verb.'],
    passage: { reference: 'John 19:23–27', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Hortatory subjunctives',
        body: 'μὴ σχίσωμεν and λάχωμεν are hortatory subjunctives: let us not tear it, but let us cast lots.',
      },
    ],
    steps: [
      {
        title: 'The soldiers divide the garments',
        body: 'When the soldiers had crucified Jesus, they took his garments and divided them. ἐσταύρωσαν is inside ὅτε. ἔλαβον and ἐποίησαν are the main verbs. The tunic was seamless.',
        lines: [
          { form: 'Οἱ οὖν στρατιῶται ὅτε ἐσταύρωσαν τὸν Ἰησοῦν ἔλαβον τὰ ἱμάτια αὐτοῦ καὶ ἐποίησαν τέσσαρα μέρη ἑκάστῳ στρατιώτῃ μέρος', sound: 'HOY OON stra-tee-O-tahee HO-te e-STOW-ro-san TON ee-ay-SOON E-la-bon TA hee-MA-tee-a ow-TOO kahee e-POY-ay-san TES-sa-ra ME-ray he-KA-sto stra-tee-O-tay ME-ros', gloss: 'When the soldiers had crucified Jesus, they took his garments and divided them into four parts, one part for each soldier', note: 'ἐσταύρωσαν is inside ὅτε. ἔλαβον and ἐποίησαν are main verbs. ἑκάστῳ στρατιώτῃ is dative.', href: '/lexicon/G2983' },
          { form: 'καὶ τὸν χιτῶνα ἦν δὲ ὁ χιτὼν ἄραφος ἐκ τῶν ἄνωθεν ὑφαντὸς δι᾽ ὅλου', sound: 'kahee TON khee-TO-na AYN DE HO khee-TON A-ra-fos EK TON A-no-then hoo-fan-TOS DEE HO-loo', gloss: 'also his tunic. But the tunic was seamless, woven in one piece from top to bottom', note: 'ἦν is the main verb of the second clause.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Let us not tear it',
        body: 'They said, Let us not tear it, but let us cast lots. μὴ σχίσωμεν and λάχωμεν are hortatory subjunctives. εἶπαν is the main verb. The ἵνα is purpose: that the Scripture might be fulfilled. Then the soldiers did these things.',
        lines: [
          { form: 'εἶπαν οὖν πρὸς ἀλλήλους μὴ σχίσωμεν αὐτόν ἀλλὰ λάχωμεν περὶ αὐτοῦ τίνος ἔσται', sound: 'EE-pan OON PROS al-LAY-looce MAY SKHEE-so-men ow-TON al-LA LA-kho-men pe-REE ow-TOO TEE-nos E-stahee', gloss: 'so they said to one another, Let us not tear it, but cast lots for it to see whose it shall be', note: 'εἶπαν is the main verb. μὴ σχίσωμεν and λάχωμεν are hortatory subjunctives, let us. ἔσται is future inside τίνος.', href: '/lexicon/G4977' },
          { form: 'ἵνα ἡ γραφὴ πληρωθῇ ἡ λέγουσα διεμερίσαντο τὰ ἱμάτιά μου ἑαυτοῖς καὶ ἐπὶ τὸν ἱματισμόν μου ἔβαλον κλῆρον', sound: 'HEE-na HAY gra-FAY play-ro-THAY HAY LE-goo-sa dee-e-me-REE-san-to TA hee-MA-tee-a MOO he-ow-TOICE kahee e-PEE TON hee-ma-tis-MON MOO E-ba-lon KLAY-ron', gloss: 'This was to fulfill the Scripture which says, They divided my garments among them, and for my clothing they cast lots', note: 'This ἵνα is purpose. πληρωθῇ is inside it. λέγουσα is a participle. διεμερίσαντο and ἔβαλον are the verbs of the quotation.', href: '/lexicon/G4137' },
          { form: 'Οἱ μὲν οὖν στρατιῶται ταῦτα ἐποίησαν', sound: 'HOY MEN OON stra-tee-O-tahee TOW-ta e-POY-ay-san', gloss: 'So the soldiers did these things', note: 'ἐποίησαν is the main verb.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'Standing by the cross',
        body: 'The women were standing by the cross. εἱστήκεισαν is pluperfect. Jesus, having seen his mother and the disciple, says, Woman, behold your son. λέγει is present, and the reader says said.',
        lines: [
          { form: 'Εἱστήκεισαν δὲ παρὰ τῷ σταυρῷ τοῦ Ἰησοῦ ἡ μήτηρ αὐτοῦ καὶ ἡ ἀδελφὴ τῆς μητρὸς αὐτοῦ Μαρία ἡ τοῦ Κλωπᾶ καὶ Μαρία ἡ Μαγδαληνή', sound: 'hee-STAY-kee-san DE pa-RA TO stow-RO TOO ee-ay-SOO HAY MAY-tayr ow-TOO kahee HAY a-del-FAY TAYS mayt-ROS ow-TOO ma-REE-a HAY TOO klo-PA kahee ma-REE-a HAY mag-da-lay-NAY', gloss: 'but standing by the cross of Jesus were his mother and his mother’s sister, Mary the wife of Clopas, and Mary Magdalene', note: 'εἱστήκεισαν is pluperfect, were standing, and it is the main verb. τῷ σταυρῷ is dative. τοῦ Ἰησοῦ is genitive.', href: '/lexicon/G2476' },
          { form: 'Ἰησοῦς οὖν ἰδὼν τὴν μητέρα καὶ τὸν μαθητὴν παρεστῶτα ὃν ἠγάπα λέγει τῇ μητρί γύναι ἴδε ὁ υἱός σου', sound: 'ee-ay-SOOS OON ee-DON TAYN may-TE-ra kahee TON ma-thay-TAYN pa-re-STO-ta HON ay-GA-pa LE-ghee TAY mayt-REE GOO-nahee EE-de HO hwee-OS SOO', gloss: 'When Jesus saw his mother and the disciple whom he loved standing nearby, he said to his mother, Woman, behold, your son!', note: 'ἰδών is an aorist participle. παρεστῶτα is a participle. ἠγάπα is inside ὃν. λέγει is present. The reader says said. τῇ μητρί is dative.', href: '/lexicon/G1492' },
          { form: 'εἶτα λέγει τῷ μαθητῇ ἴδε ἡ μήτηρ σου καὶ ἀπ᾽ ἐκείνης τῆς ὥρας ἔλαβεν ὁ μαθητὴς αὐτὴν εἰς τὰ ἴδια', sound: 'EE-ta LE-ghee TO ma-thay-TAY EE-de HAY MAY-tayr SOO kahee AP e-KEE-nace TAYS HO-ras E-la-ben HO ma-thay-TACE ow-TAYN ICE TA EE-dee-a', gloss: 'Then he said to the disciple, Behold, your mother! And from that hour the disciple took her to his own home', note: 'λέγει is present. The reader says said. ἔλαβεν is the main verb of the next clause. τῷ μαθητῇ is dative. τῆς ὥρας is genitive.', href: '/lexicon/G2983' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:24, what kind of subjunctives are μὴ σχίσωμεν and λάχωμεν?', answer: 'They are hortatory subjunctives: let us not tear it, but let us cast lots.' },
      { prompt: 'In John 19:24, what is the main verb of the clause εἶπαν οὖν πρὸς ἀλλήλους;', answer: 'εἶπαν.' },
      { prompt: 'In John 19:25, what is the main verb, and what is its tense?', answer: 'εἱστήκεισαν, pluperfect, were standing.' },
    ],
  }
}

function itIsFinished(): CourseLesson {
  return {
    slug: 'it-is-finished',
    title: 'It is finished',
    aim: 'Read John 19:28–30 and see the perfect τετέλεσται and the purpose ἵνα.',
    practices: ['Read John 19:28 aloud and name the purpose ἵνα.', 'Read John 19:30 aloud and name the perfect verb.'],
    passage: { reference: 'John 19:28–30', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Perfect and purpose',
        body: 'τετέλεσται is perfect: it is finished. The ἵνα of the Scripture is purpose.',
      },
    ],
    steps: [
      {
        title: 'Knowing that all was finished',
        body: 'Jesus, knowing that all was now finished, said, I thirst. τετέλεσται is perfect, and it stands inside ὅτι. The ἵνα is purpose: that the Scripture might be fulfilled. λέγει is the main verb, and the reader says said.',
        lines: [
          { form: 'Μετὰ τοῦτο εἰδὼς ὁ Ἰησοῦς ὅτι ἤδη πάντα τετέλεσται', sound: 'me-TA TOO-to ee-DOCE HO ee-ay-SOOS HO-tee AY-day PAN-ta te-TE-le-stahee', gloss: 'After this, Jesus, knowing that all was now finished', note: 'εἰδώς is a participle. τετέλεσται is perfect, it is finished, and it is inside ὅτι.', href: '/lexicon/G5055' },
          { form: 'ἵνα τελειωθῇ ἡ γραφή λέγει διψῶ', sound: 'HEE-na te-lee-o-THAY HAY gra-FAY LE-ghee dee-PSO', gloss: 'to fulfill the Scripture, he said, I thirst', note: 'This ἵνα is purpose. τελειωθῇ is inside it. λέγει is the main verb. The reader says said. διψῶ is what he says.', href: '/lexicon/G5048' },
        ],
      },
      {
        title: 'A sponge of sour wine',
        body: 'A jar full of sour wine stands there. They put a sponge full of the sour wine on a hyssop branch and hold it to his mouth.',
        lines: [
          { form: 'σκεῦος ἔκειτο ὄξους μεστόν', sound: 'SKYOO-os E-kee-to O-xooce me-STON', gloss: 'A jar full of sour wine stood there', note: 'ἔκειτο is the main verb, stood. ὄξους is genitive.', href: '/lexicon/G2749' },
          { form: 'σπόγγον οὖν μεστὸν τοῦ ὄξους ὑσσώπῳ περιθέντες προσήνεγκαν αὐτοῦ τῷ στόματι', sound: 'SPONG-gon OON me-STON TOO O-xooce hoos-SO-po pe-ree-THEN-tes pro-SAY-neng-kan ow-TOO TO STO-ma-tee', gloss: 'so they put a sponge full of the sour wine on a hyssop branch and held it to his mouth', note: 'περιθέντες is an aorist participle. προσήνεγκαν is the main verb. The reader says held. τοῦ ὄξους is genitive. τῷ στόματι is dative.', href: '/lexicon/G4374' },
        ],
      },
      {
        title: 'It is finished',
        body: 'When he had received the sour wine, he said, It is finished. ἔλαβεν is inside ὅτε. τετέλεσται is perfect. Then, having bowed his head, he gave up his spirit. παρέδωκεν is the main verb.',
        lines: [
          { form: 'ὅτε οὖν ἔλαβεν τὸ ὄξος ὁ Ἰησοῦς εἶπεν τετέλεσται', sound: 'HO-te OON E-la-ben TO O-xos HO ee-ay-SOOS EE-pen te-TE-le-stahee', gloss: 'When Jesus had received the sour wine, he said, It is finished', note: 'ἔλαβεν is inside ὅτε. εἶπεν is the main verb. τετέλεσται is perfect, it is finished.', href: '/lexicon/G5055' },
          { form: 'καὶ κλίνας τὴν κεφαλὴν παρέδωκεν τὸ πνεῦμα', sound: 'kahee KLEE-nas TAYN ke-fa-LAYN pa-RE-do-ken TO PNYOO-ma', gloss: 'and he bowed his head and gave up his spirit', note: 'κλίνας is an aorist participle. παρέδωκεν is the main verb.', href: '/lexicon/G3860' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:28, what kind of ἵνα is ἵνα τελειωθῇ ἡ γραφή;', answer: 'It is purpose.' },
      { prompt: 'In John 19:30, what is the tense of τετέλεσται?', answer: 'Perfect: it is finished.' },
      { prompt: 'In John 19:30, what is the main verb of καὶ κλίνας τὴν κεφαλὴν παρέδωκεν τὸ πνεῦμα;', answer: 'παρέδωκεν.' },
    ],
  }
}

function bloodAndWater(): CourseLesson {
  return {
    slug: 'blood-and-water',
    title: 'Blood and water',
    aim: 'Read John 19:31–34 and tell the purpose ἵνα from the ἵνα that tells what they asked.',
    practices: ['Read John 19:31 aloud and name the purpose ἵνα.', 'Read John 19:34 aloud and name the two main verbs.'],
    passage: { reference: 'John 19:31–34', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Two ἵνα clauses',
        body: 'The first ἵνα is purpose: so that the bodies would not remain. The second ἵνα tells what they asked. It is not purpose.',
      },
    ],
    steps: [
      {
        title: 'The day of Preparation',
        body: 'The Jews act because it is the day of Preparation. They want the bodies not to remain on the cross on the Sabbath, for that Sabbath is a high day. The first ἵνα is purpose.',
        lines: [
          { form: 'Οἱ οὖν Ἰουδαῖοι ἐπεὶ παρασκευὴ ἦν ἵνα μὴ μείνῃ ἐπὶ τοῦ σταυροῦ τὰ σώματα ἐν τῷ σαββάτῳ', sound: 'HOY OON ee-oo-DAHEE-oy e-PEE pa-ra-skyoo-AY AYN HEE-na MAY MEE-nay e-PEE TOO stow-ROO TA SO-ma-ta EN TO sab-BA-to', gloss: 'The Jews, since it was the day of Preparation, so that the bodies would not remain on the cross on the Sabbath', note: 'ἦν is inside ἐπεὶ. This ἵνα is purpose. μείνῃ is inside it. τοῦ σταυροῦ is genitive. τῷ σαββάτῳ is dative.', href: '/lexicon/G3306' },
          { form: 'ἦν γὰρ μεγάλη ἡ ἡμέρα ἐκείνου τοῦ σαββάτου', sound: 'AYN GAR me-GA-lay HAY hay-ME-ra e-KEE-noo TOO sab-BA-too', gloss: 'for that Sabbath was a high day', note: 'ἦν is the main verb of this clause. τοῦ σαββάτου is genitive.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'They asked Pilate',
        body: 'They ask Pilate that the legs might be broken and that the bodies might be taken away. This ἵνα tells what they asked, not purpose. The soldiers come and break the legs of the first and of the other.',
        lines: [
          { form: 'ἠρώτησαν τὸν Πιλᾶτον ἵνα κατεαγῶσιν αὐτῶν τὰ σκέλη καὶ ἀρθῶσιν', sound: 'ay-RO-tay-san TON pee-LA-ton HEE-na ka-te-a-GO-sin ow-TON TA SKE-lay kahee ar-THO-sin', gloss: 'asked Pilate that their legs might be broken and that they might be taken away', note: 'ἠρώτησαν is the main verb. This ἵνα tells what they asked. It is not purpose. Both verbs are inside it.', href: '/lexicon/G2443' },
          { form: 'ἦλθον οὖν οἱ στρατιῶται καὶ τοῦ μὲν πρώτου κατέαξαν τὰ σκέλη καὶ τοῦ ἄλλου τοῦ συσταυρωθέντος αὐτῷ', sound: 'AYL-thon OON HOY stra-tee-O-tahee kahee TOO MEN PRO-too ka-TE-a-xan TA SKE-lay kahee TOO AL-loo TOO soo-stow-ro-THEN-tos ow-TO', gloss: 'So the soldiers came and broke the legs of the first, and of the other who had been crucified with him', note: 'ἦλθον and κατέαξαν are main verbs. συσταυρωθέντος is an aorist participle. αὐτῷ is dative. τοῦ πρώτου is genitive.', href: '/lexicon/G2608' },
        ],
      },
      {
        title: 'Blood and water',
        body: 'They come to Jesus and see that he is already dead, so they do not break his legs. One soldier pierces his side with a spear. At once blood and water come out.',
        lines: [
          { form: 'ἐπὶ δὲ τὸν Ἰησοῦν ἐλθόντες ὡς εἶδον ἤδη αὐτὸν τεθνηκότα οὐ κατέαξαν αὐτοῦ τὰ σκέλη', sound: 'e-PEE DE TON ee-ay-SOON el-THON-tes hos EE-don AY-day ow-TON teth-nay-KO-ta OO ka-TE-a-xan ow-TOO TA SKE-lay', gloss: 'But when they came to Jesus and saw that he was already dead, they did not break his legs', note: 'ἐλθόντες is an aorist participle. εἶδον is inside ὡς. τεθνηκότα is a perfect participle, dead. κατέαξαν is the main verb.', href: '/lexicon/G2608' },
          { form: 'ἀλλ᾽ εἷς τῶν στρατιωτῶν λόγχῃ αὐτοῦ τὴν πλευρὰν ἔνυξεν καὶ ἐξῆλθεν εὐθὺς αἷμα καὶ ὕδωρ', sound: 'ALL HICE TON stra-tee-o-TON LONG-khay ow-TOO TAYN plyoo-RAN E-noo-xen kahee e-XAYL-then yoo-THOOS HAHEE-ma kahee HOO-dor', gloss: 'But one of the soldiers pierced his side with a spear, and at once there came out blood and water', note: 'ἔνυξεν and ἐξῆλθεν are main verbs. λόγχῃ is dative. τῶν στρατιωτῶν is genitive.', href: '/lexicon/G3572' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:31, what kind of ἵνα is ἵνα μὴ μείνῃ ἐπὶ τοῦ σταυροῦ τὰ σώματα;', answer: 'It is purpose: so that the bodies would not remain.' },
      { prompt: 'In John 19:31, what does the ἵνα after ἠρώτησαν tell?', answer: 'It tells what they asked. It is not purpose.' },
      { prompt: 'In John 19:34, what are the two main verbs?', answer: 'ἔνυξεν and ἐξῆλθεν.' },
    ],
  }
}

function notABone(): CourseLesson {
  return {
    slug: 'not-a-bone',
    title: 'Not one bone',
    aim: 'Read John 19:35–37 and see the future passive συντριβήσεται.',
    practices: ['Read John 19:36 aloud and name the future passive verb.', 'Read John 19:37 aloud and name the main verb.'],
    passage: { reference: 'John 19:35–37', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Future passive',
        body: 'συντριβήσεται is future passive: will be broken.',
      },
    ],
    steps: [
      {
        title: 'The witness is true',
        body: 'The one who saw has borne witness, and his testimony is true. He knows that he tells the truth, so that you also may believe. The ἵνα here is purpose.',
        lines: [
          { form: 'καὶ ὁ ἑωρακὼς μεμαρτύρηκεν καὶ ἀληθινὴ αὐτοῦ ἐστιν ἡ μαρτυρία', sound: 'kahee HO he-o-ra-KOCE me-mar-TOO-ray-ken kahee a-lay-thee-NAY ow-TOO E-stin HAY mar-too-REE-a', gloss: 'He who saw it has borne witness—his testimony is true', note: 'ὁ ἑωρακώς is a perfect participle, he who has seen. μεμαρτύρηκεν is perfect and is a main verb. ἐστιν is a main verb.', href: '/lexicon/G3140' },
          { form: 'καὶ ἐκεῖνος οἶδεν ὅτι ἀληθῆ λέγει ἵνα καὶ ὑμεῖς πιστεύσητε', sound: 'kahee e-KEE-nos OY-den HO-tee a-lay-THAY LE-ghee HEE-na kahee hoo-MICE pee-STYOO-say-te', gloss: 'and he knows that he is telling the truth—that you also may believe', note: 'οἶδεν is a main verb. λέγει is inside ὅτι. This ἵνα is purpose. πιστεύσητε is inside it.', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'Not one bone will be broken',
        body: 'These things took place so that the Scripture might be fulfilled. That ἵνα is purpose. συντριβήσεται is future passive: not one of his bones will be broken.',
        lines: [
          { form: 'ἐγένετο γὰρ ταῦτα ἵνα ἡ γραφὴ πληρωθῇ ὀστοῦν οὐ συντριβήσεται αὐτοῦ', sound: 'e-GHE-ne-to GAR TOW-ta HEE-na HAY gra-FAY play-ro-THAY o-STOON OO soont-ree-BAY-se-tahee ow-TOO', gloss: 'For these things took place that the Scripture might be fulfilled: Not one of his bones will be broken', note: 'ἐγένετο is the main verb. This ἵνα is purpose. πληρωθῇ is inside it. συντριβήσεται is future passive, will be broken. αὐτοῦ is genitive.', href: '/lexicon/G4937' },
        ],
      },
      {
        title: 'They will look on him',
        body: 'Another Scripture speaks as well. It says that they will look on the one whom they pierced. The verb of looking is future.',
        lines: [
          { form: 'καὶ πάλιν ἑτέρα γραφὴ λέγει ὄψονται εἰς ὃν ἐξεκέντησαν', sound: 'kahee PA-lin he-TE-ra gra-FAY LE-ghee O-pson-tahee ICE HON e-xe-KEN-tay-san', gloss: 'And again another Scripture says, They will look on him whom they have pierced', note: 'λέγει is the main verb. ὄψονται is future, they will look. ἐξεκέντησαν is inside the relative ὃν.', href: '/lexicon/G3700' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 19:36, what is the tense and voice of συντριβήσεται?', answer: 'Future passive: will be broken.' },
      { prompt: 'In John 19:35, what kind of ἵνα is ἵνα καὶ ὑμεῖς πιστεύσητε;', answer: 'It is purpose.' },
      { prompt: 'In John 19:37, what is the main verb of the clause?', answer: 'λέγει.' },
    ],
  }
}

function aNewTomb(): CourseLesson {
  return {
    slug: 'a-new-tomb',
    title: 'A new tomb',
    aim: 'Read how Joseph and Nicodemus laid Jesus in a new tomb, and see how a perfect participle with εἰμί says something had been laid.',
    practices: ['Read John 19:41 aloud and name the main verb in the first clause.', 'Read John 19:42 aloud and point to the verb inside ὅτι.'],
    passage: { reference: 'John 19:38–42', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'A perfect participle with εἰμί',
        body: 'ἦν τεθειμένος is εἰμί with a perfect participle: had been laid.',
      },
    ],
    steps: [
      {
        title: 'Joseph asks Pilate',
        body: 'Joseph of Arimathea asked Pilate. ἠρώτησεν is the main verb. He was a disciple, but hidden. κεκρυμμένος is a perfect participle. The ἵνα tells what he asked. It is not purpose. Pilate permitted it, and Joseph came and took the body.',
        lines: [
          { form: 'Μετὰ δὲ ταῦτα ἠρώτησεν τὸν Πιλᾶτον Ἰωσὴφ ὁ ἀπὸ Ἁριμαθαίας ὢν μαθητὴς τοῦ Ἰησοῦ κεκρυμμένος δὲ διὰ τὸν φόβον τῶν Ἰουδαίων', sound: 'me-TA DE TOW-ta ay-RO-tay-sen TON pee-LA-ton ee-o-SAYF HO a-PO ha-ree-ma-THAHEE-as ON ma-thay-TACE TOO ee-ay-SOO ke-kroom-ME-nos DE dee-A TON FO-bon TON ee-oo-DAHEE-on', gloss: 'After these things Joseph of Arimathea, who was a disciple of Jesus, but secretly for fear of the Jews, asked Pilate', note: 'ἠρώτησεν is the main verb. ὤν is a participle. κεκρυμμένος is a perfect participle, hidden. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G2928' },
          { form: 'ἵνα ἄρῃ τὸ σῶμα τοῦ Ἰησοῦ καὶ ἐπέτρεψεν ὁ Πιλᾶτος ἦλθεν οὖν καὶ ἦρεν τὸ σῶμα αὐτοῦ', sound: 'HEE-na A-ray TO SO-ma TOO ee-ay-SOO kahee e-PET-re-psen HO pee-LA-tos AYL-then OON kahee AY-ren TO SO-ma ow-TOO', gloss: 'that he might take away the body of Jesus, and Pilate gave him permission. So he came and took away his body', note: 'This ἵνα tells what he asked. It is not purpose. ἄρῃ is inside it. ἐπέτρεψεν, ἦλθεν, and ἦρεν are main verbs.', href: '/lexicon/G142' },
        ],
      },
      {
        title: 'Nicodemus brings spices',
        body: 'Nicodemus also came, the one who had come to Jesus by night, bringing myrrh and aloes. ἦλθεν is the main verb. ἐλθών is an aorist participle. They took the body and bound it in linen cloths. ἐστίν is inside καθώς, and ἐνταφιάζειν is an infinitive.',
        lines: [
          { form: 'ἦλθεν δὲ καὶ Νικόδημος ὁ ἐλθὼν πρὸς αὐτὸν νυκτὸς τὸ πρῶτον φέρων μίγμα σμύρνης καὶ ἀλόης ὡς λίτρας ἑκατόν', sound: 'AYL-then DE kahee nee-KO-day-mos HO el-THON PROS ow-TON nook-TOS TO PRO-ton FE-ron MIG-ma SMOOR-nace kahee a-LO-ace hos LIT-ras he-ka-TON', gloss: 'Nicodemus also, who earlier had come to Jesus by night, came bringing a mixture of myrrh and aloes, about seventy-five pounds in weight', note: 'ἦλθεν is the main verb. ἐλθών is an aorist participle. φέρων is a participle. νυκτός is genitive. ὡς means about.', href: '/lexicon/G1161' },
          { form: 'ἔλαβον οὖν τὸ σῶμα τοῦ Ἰησοῦ καὶ ἔδησαν αὐτὸ ὀθονίοις μετὰ τῶν ἀρωμάτων καθὼς ἔθος ἐστὶν τοῖς Ἰουδαίοις ἐνταφιάζειν', sound: 'E-la-bon OON TO SO-ma TOO ee-ay-SOO kahee E-day-san ow-TO o-tho-NEE-oice me-TA TON a-ro-MA-ton ka-THOCE E-thos e-STIN TOICE ee-oo-DAHEE-oice en-ta-fee-A-dzin', gloss: 'So they took the body of Jesus and bound it in linen cloths with the spices, as is the burial custom of the Jews', note: 'ἔλαβον and ἔδησαν are main verbs. ἐστίν is inside καθώς. ἐνταφιάζειν is an infinitive. ὀθονίοις is dative.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Laid in the garden tomb',
        body: 'There was a garden where he had been crucified. ἐσταυρώθη is inside ὅπου. In the new tomb no one had yet been laid. ἦν τεθειμένος is εἰμί with a perfect participle, and that ἦν is inside the relative. They laid Jesus there. ἔθηκαν is the main verb, and ἦν in the ὅτι clause is not.',
        lines: [
          { form: 'Ἦν δὲ ἐν τῷ τόπῳ ὅπου ἐσταυρώθη κῆπος καὶ ἐν τῷ κήπῳ μνημεῖον καινὸν ἐν ᾧ οὐδέπω οὐδεὶς ἦν τεθειμένος', sound: 'AYN DE EN TO TO-po HO-poo e-stow-RO-thay KAY-pos kahee EN TO KAY-po mnay-MEE-on kahee-NON EN HO oo-DE-po oo-DICE AYN te-thee-ME-nos', gloss: 'Now in the place where he was crucified there was a garden, and in the garden a new tomb in which no one had yet been laid', note: 'The first ἦν is the main verb. ἐσταυρώθη is inside ὅπου. τεθειμένος is a perfect participle with the second ἦν, had been laid. That ἦν is inside the relative ᾧ.', href: '/lexicon/G5087' },
          { form: 'ἐκεῖ οὖν διὰ τὴν παρασκευὴν τῶν Ἰουδαίων ὅτι ἐγγὺς ἦν τὸ μνημεῖον ἔθηκαν τὸν Ἰησοῦν', sound: 'e-KEE OON dee-A TAYN pa-ra-skyoo-AYN TON ee-oo-DAHEE-on HO-tee eng-GOOS AYN TO mnay-MEE-on E-thay-kan TON ee-ay-SOON', gloss: 'So because of the Jewish day of Preparation, since the tomb was close at hand, they laid Jesus there', note: 'ἔθηκαν is the main verb. ἦν is inside ὅτι. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G5087' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἦν τεθειμένος, what does the perfect participle add to εἰμί?', answer: 'It gives the sense had been laid.' },
      { prompt: 'In the clause ἵνα ἄρῃ τὸ σῶμα τοῦ Ἰησοῦ, does ἵνα state purpose or what Joseph asked?', answer: 'It tells what he asked, not purpose.' },
      { prompt: 'In ἐκεῖ οὖν διὰ τὴν παρασκευὴν τῶν Ἰουδαίων ὅτι ἐγγὺς ἦν τὸ μνημεῖον ἔθηκαν τὸν Ἰησοῦν, which verb is the main verb?', answer: 'ἔθηκαν.' },
    ],
  }
}

function theStoneTakenAway(): CourseLesson {
  return {
    slug: 'the-stone-taken-away',
    title: 'The stone taken away',
    aim: 'Read John 20:1–2 and see how a perfect participle and a genitive absolute carry the scene.',
    practices: ['Read John 20:1 aloud and name the genitive absolute.', 'Read John 20:2 aloud and point to the perfect participle.'],
    passage: { reference: 'John 20:1–2', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Two forms to watch',
        body: 'ἠρμένον is a perfect participle: taken away. σκοτίας οὔσης is a genitive absolute, while it was still dark.',
      },
    ],
    steps: [
      {
        title: 'Early at the tomb',
        body: 'Mary comes to the tomb while it is still dark. The main verb is present in Greek, but the reader says came. The darkness is expressed by a genitive absolute, not by the main verb.',
        lines: [
          { form: 'Τῇ δὲ μιᾷ τῶν σαββάτων Μαρία ἡ Μαγδαληνὴ ἔρχεται πρωῒ', sound: 'TAY DE mee-A TON sab-BA-ton ma-REE-a HAY mag-da-lay-NAY ER-khe-tahee pro-EE', gloss: 'Now on the first day of the week Mary Magdalene came early', note: 'ἔρχεται is present. The reader says came. τῶν σαββάτων is genitive.', href: '/lexicon/G2064' },
          { form: 'σκοτίας ἔτι οὔσης εἰς τὸ μνημεῖον', sound: 'sko-TEE-as E-tee OO-sace ICE TO mnay-MEE-on', gloss: 'while it was still dark, to the tomb', note: 'σκοτίας οὔσης is a genitive absolute, while it was dark. It is not the main verb.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The stone and the run',
        body: 'She sees the stone already taken away. The perfect participle tells the state of the stone. Then she runs to Simon Peter and the other disciple.',
        lines: [
          { form: 'καὶ βλέπει τὸν λίθον ἠρμένον ἐκ τοῦ μνημείου', sound: 'kahee BLE-pee TON LEE-thon ayr-ME-non EK TOO mnay-MEE-oo', gloss: 'and saw that the stone had been taken away from the tomb', note: 'βλέπει is present. The reader says saw. ἠρμένον is a perfect participle, taken away. τοῦ μνημείου is genitive.', href: '/lexicon/G142' },
          { form: 'τρέχει οὖν καὶ ἔρχεται πρὸς Σίμωνα Πέτρον καὶ πρὸς τὸν ἄλλον μαθητὴν ὃν ἐφίλει ὁ Ἰησοῦς καὶ λέγει αὐτοῖς', sound: 'TRE-khee OON kahee ER-khe-tahee PROS SEE-mo-na PET-ron kahee PROS TON AL-lon ma-thay-TAYN HON e-FEE-lee HO ee-ay-SOOS kahee LE-ghee ow-TOICE', gloss: 'So she ran and went to Simon Peter and the other disciple, the one whom Jesus loved, and said to them', note: 'τρέχει, ἔρχεται, and λέγει are present. The reader says ran, went, and said. ἐφίλει is inside ὃν.', href: '/lexicon/G5143' },
        ],
      },
      {
        title: 'They have taken the Lord',
        body: 'She reports what she found. The aorist verb is read as have taken. The question of where he is laid stays inside the clause.',
        lines: [
          { form: 'ἦραν τὸν κύριον ἐκ τοῦ μνημείου καὶ οὐκ οἴδαμεν ποῦ ἔθηκαν αὐτόν', sound: 'AY-ran TON KOO-ree-on EK TOO mnay-MEE-oo kahee OOK OY-da-men POO E-thay-kan ow-TON', gloss: 'They have taken the Lord out of the tomb, and we do not know where they have laid him', note: 'ἦραν is aorist. The reader says have taken. οἴδαμεν is a main verb. ἔθηκαν is inside ποῦ.', href: '/lexicon/G142' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is ἠρμένον?', answer: 'A perfect participle: taken away.' },
      { prompt: 'What is σκοτίας οὔσης?', answer: 'A genitive absolute, while it was still dark.' },
      { prompt: 'In John 20:2, which verb is a main verb?', answer: 'οἴδαμεν is a main verb.' },
    ],
  }
}

function theLinenCloths(): CourseLesson {
  return {
    slug: 'the-linen-cloths',
    title: 'The linen cloths',
    aim: 'Read John 20:3–7 and notice a perfect participle describing the folded cloth.',
    practices: ['Read John 20:5 aloud and name the participle for lying.', 'Read John 20:7 aloud and point to the perfect participle.'],
    passage: { reference: 'John 20:3–7', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Folded up',
        body: 'ἐντετυλιγμένον is a perfect participle: folded up.',
      },
    ],
    steps: [
      {
        title: 'Going to the tomb',
        body: 'Peter went out with the other disciple. ἐξῆλθεν is aorist. ἤρχοντο is imperfect: they were going toward the tomb. The other disciple outran Peter and arrived first.',
        lines: [
          { form: 'Ἐξῆλθεν οὖν ὁ Πέτρος καὶ ὁ ἄλλος μαθητὴς καὶ ἤρχοντο εἰς τὸ μνημεῖον', sound: 'e-XAYL-then OON HO PET-ros kahee HO AL-los ma-thay-TACE kahee AYR-khon-to ICE TO mnay-MEE-on', gloss: 'So Peter went out with the other disciple, and they were going toward the tomb', note: 'ἐξῆλθεν is aorist. ἤρχοντο is imperfect, they were going.', href: '/lexicon/G1831' },
          { form: 'ἔτρεχον δὲ οἱ δύο ὁμοῦ καὶ ὁ ἄλλος μαθητὴς προέδραμεν τάχιον τοῦ Πέτρου καὶ ἦλθεν πρῶτος εἰς τὸ μνημεῖον', sound: 'ET-re-khon DE HOY DOO-o ho-MOO kahee HO AL-los ma-thay-TACE pro-E-dra-men TA-khee-on TOO PET-roo kahee AYL-then PRO-tos ICE TO mnay-MEE-on', gloss: 'Both of them were running together, but the other disciple outran Peter and reached the tomb first', note: 'ἔτρεχον is imperfect. προέδραμεν and ἦλθεν are aorist main verbs. τοῦ Πέτρου is genitive after τάχιον.', href: '/lexicon/G4390' },
        ],
      },
      {
        title: 'Looking in',
        body: 'The other disciple stoops and sees the linen cloths lying there, but he does not go in. Peter then comes, enters, and sees the cloths.',
        lines: [
          { form: 'καὶ παρακύψας βλέπει κείμενα τὰ ὀθόνια οὐ μέντοι εἰσῆλθεν', sound: 'kahee pa-ra-KOO-psas BLE-pee KEE-me-na TA o-THO-nee-a OO MEN-toy ee-SAYL-then', gloss: 'And stooping to look in, he saw the linen cloths lying there, but he did not go in', note: 'παρακύψας is an aorist participle. βλέπει is present. The reader says saw. κείμενα is a participle, lying. εἰσῆλθεν is a main verb.', href: '/lexicon/G3879' },
          { form: 'Ἔρχεται οὖν καὶ Σίμων Πέτρος ἀκολουθῶν αὐτῷ καὶ εἰσῆλθεν εἰς τὸ μνημεῖον καὶ θεωρεῖ τὰ ὀθόνια κείμενα', sound: 'ER-khe-tahee OON kahee SEE-mon PET-ros a-ko-loo-THON ow-TO kahee ee-SAYL-then ICE TO mnay-MEE-on kahee the-o-REE TA o-THO-nee-a KEE-me-na', gloss: 'Then Simon Peter came, following him, and went into the tomb. He saw the linen cloths lying there', note: 'ἔρχεται and θεωρεῖ are present. The reader says came and saw. ἀκολουθῶν is a participle. εἰσῆλθεν is a main verb.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'The face cloth',
        body: 'The face cloth is not lying with the linen cloths. It is folded up by itself. The perfect participle describes it as folded up.',
        lines: [
          { form: 'καὶ τὸ σουδάριον ὃ ἦν ἐπὶ τῆς κεφαλῆς αὐτοῦ οὐ μετὰ τῶν ὀθονίων κείμενον ἀλλὰ χωρὶς ἐντετυλιγμένον εἰς ἕνα τόπον', sound: 'kahee TO soo-DA-ree-on HO AYN e-PEE TAYS ke-fa-LACE ow-TOO OO me-TA TON o-tho-NEE-on KEE-me-non al-LA kho-RIS en-te-too-lig-ME-non ICE HE-na TO-pon', gloss: 'and the face cloth, which had been on Jesus’ head, not lying with the linen cloths but folded up in a place by itself', note: 'ἦν is inside the relative ὃ. κείμενον is a participle. ἐντετυλιγμένον is a perfect participle, folded up.', href: '/lexicon/G1794' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is ἐντετυλιγμένον?', answer: 'A perfect participle: folded up.' },
      { prompt: 'In John 20:5, what does κείμενα describe?', answer: 'The linen cloths lying there.' },
      { prompt: 'In John 20:6, which verb is a main verb?', answer: 'εἰσῆλθεν is a main verb.' },
    ],
  }
}

function heSawAndBelieved(): CourseLesson {
  return {
    slug: 'he-saw-and-believed',
    title: 'He saw and believed',
    aim: 'Read John 20:8–10 and see an infinitive after δεῖ and a pluperfect verb.',
    practices: ['Read John 20:9 aloud and name the infinitive after δεῖ.', 'Read John 20:9 aloud and point to the pluperfect verb.'],
    passage: { reference: 'John 20:8–10', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Must rise',
        body: 'ἀναστῆναι is an infinitive after δεῖ: he must rise. ᾔδεισαν is pluperfect.',
      },
    ],
    steps: [
      {
        title: 'The other disciple enters',
        body: 'The other disciple, who had reached the tomb first, also went in. ἐλθών is an aorist participle. εἰσῆλθεν is the main verb.',
        lines: [
          { form: 'Τότε οὖν εἰσῆλθεν καὶ ὁ ἄλλος μαθητὴς ὁ ἐλθὼν πρῶτος εἰς τὸ μνημεῖον', sound: 'TO-te OON ee-SAYL-then kahee HO AL-los ma-thay-TACE HO el-THON PRO-tos ICE TO mnay-MEE-on', gloss: 'Then the other disciple, who had reached the tomb first, also went in', note: 'ἐλθών is an aorist participle. εἰσῆλθεν is the main verb.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'He saw and believed',
        body: 'Two main verbs carry the response: he saw and believed. Then the text says they did not yet understand the Scripture. The necessity of the resurrection is expressed with an infinitive after δεῖ.',
        lines: [
          { form: 'καὶ εἶδεν καὶ ἐπίστευσεν', sound: 'kahee EE-den kahee e-PEE-styoo-sen', gloss: 'and he saw and believed', note: 'εἶδεν and ἐπίστευσεν are main verbs.', href: '/lexicon/G1492' },
          { form: 'οὐδέπω γὰρ ᾔδεισαν τὴν γραφὴν ὅτι δεῖ αὐτὸν ἐκ νεκρῶν ἀναστῆναι', sound: 'oo-DE-po GAR AY-dee-san TAYN gra-FAYN HO-tee DEE ow-TON EK ne-KRON a-na-STAY-nahee', gloss: 'for as yet they did not understand the Scripture, that he must rise from the dead', note: 'ᾔδεισαν is pluperfect, and it is the main verb. The reader says did not understand. δεῖ is inside ὅτι. ἀναστῆναι is an infinitive.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'They went back',
        body: 'The disciples return. The aorist verb is the main verb. The Greek says to themselves, while the reader says to their homes.',
        lines: [
          { form: 'ἀπῆλθον οὖν πάλιν πρὸς αὐτοὺς οἱ μαθηταί', sound: 'a-PAYL-thon OON PA-lin PROS ow-TOOCE HOY ma-thay-TAHEE', gloss: 'Then the disciples went back to their homes', note: 'ἀπῆλθον is the main verb. The Greek says to themselves. The reader says to their homes.', href: '/lexicon/G565' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ἀναστῆναι after δεῖ?', answer: 'An infinitive: he must rise.' },
      { prompt: 'What kind of verb is ᾔδεισαν?', answer: 'Pluperfect.' },
      { prompt: 'In John 20:8, which verb is the main verb?', answer: 'εἰσῆλθεν is the main verb.' },
    ],
  }
}

function rabboni(): CourseLesson {
  return {
    slug: 'rabboni',
    title: 'Rabboni',
    aim: 'Read John 20:11–16 and notice an aorist passive participle at Mary\'s turning.',
    practices: ['Read John 20:14 aloud and name the participle for turning.', 'Read John 20:16 aloud and point to the aorist passive participle.'],
    passage: { reference: 'John 20:11–16', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Having turned',
        body: 'στραφεῖσα is an aorist passive participle: having turned.',
      },
    ],
    steps: [
      {
        title: 'Mary at the tomb',
        body: 'Mary stands weeping outside the tomb. The pluperfect verb shows her standing. Then she stoops to look in as she weeps.',
        lines: [
          { form: 'Μαρία δὲ εἱστήκει πρὸς τῷ μνημείῳ ἔξω κλαίουσα', sound: 'ma-REE-a DE hee-STAY-kee PROS TO mnay-MEE-o E-xo KLAHEE-oo-sa', gloss: 'But Mary stood weeping outside the tomb', note: 'εἱστήκει is pluperfect, was standing. κλαίουσα is a participle, weeping. τῷ μνημείῳ is dative.', href: '/lexicon/G2476' },
          { form: 'ὡς οὖν ἔκλαιεν παρέκυψεν εἰς τὸ μνημεῖον', sound: 'hos OON E-klahee-en pa-RE-koo-psen ICE TO mnay-MEE-on', gloss: 'and as she wept she stooped to look into the tomb', note: 'ἔκλαιεν is inside ὡς. παρέκυψεν is the main verb.', href: '/lexicon/G2799' },
        ],
      },
      {
        title: 'Angels and turning',
        body: 'She saw two angels sitting where the body had lain. θεωρεῖ is present, and the reader says saw. They spoke to her, and she answered. Then she turned and saw Jesus standing. ἐστράφη is the main verb. ἐστιν is inside ὅτι.',
        lines: [
          { form: 'καὶ θεωρεῖ δύο ἀγγέλους ἐν λευκοῖς καθεζομένους ἕνα πρὸς τῇ κεφαλῇ καὶ ἕνα πρὸς τοῖς ποσίν ὅπου ἔκειτο τὸ σῶμα τοῦ Ἰησοῦ', sound: 'kahee the-o-REE DOO-o ang-GHE-looce EN lyoo-KOICE ka-the-dzo-ME-nooce HE-na PROS TAY ke-fa-LAY kahee HE-na PROS TOICE po-SIN HO-poo E-kee-to TO SO-ma TOO ee-ay-SOO', gloss: 'And she saw two angels in white, sitting where the body of Jesus had lain, one at the head and one at the feet', note: 'θεωρεῖ is present. The reader says saw. καθεζομένους is a participle. ἔκειτο is inside ὅπου. τῇ κεφαλῇ is dative.', href: '/lexicon/G2334' },
          { form: 'καὶ λέγουσιν αὐτῇ ἐκεῖνοι γύναι τί κλαίεις; λέγει αὐτοῖς ὅτι ἦραν τὸν κύριόν μου καὶ οὐκ οἶδα ποῦ ἔθηκαν αὐτόν', sound: 'kahee LE-goo-sin ow-TAY e-KEE-noy GOO-nahee TEE KLAHEE-is LE-ghee ow-TOICE HO-tee AY-ran TON KOO-ree-on MOO kahee OOK OY-da POO E-thay-kan ow-TON', gloss: 'They said to her, Woman, why are you weeping? She said to them, They have taken away my Lord, and I do not know where they have laid him', note: 'λέγουσιν and λέγει are present. The reader says said. ἦραν and οἶδα are inside ὅτι. ἔθηκαν is inside ποῦ.', href: '/lexicon/G3004' },
          { form: 'ταῦτα εἰποῦσα ἐστράφη εἰς τὰ ὀπίσω καὶ θεωρεῖ τὸν Ἰησοῦν ἑστῶτα καὶ οὐκ ᾔδει ὅτι Ἰησοῦς ἐστιν', sound: 'TOW-ta ee-POO-sa e-STRA-fay ICE TA o-PEE-so kahee the-o-REE TON ee-ay-SOON he-STO-ta kahee OOK AY-dee HO-tee ee-ay-SOOS E-stin', gloss: 'Having said this, she turned around and saw Jesus standing, but she did not know that it was Jesus', note: 'εἰποῦσα is an aorist participle. ἐστράφη is a main verb. θεωρεῖ is present. The reader says saw. ᾔδει is a main verb. ἐστιν is inside ὅτι.', href: '/lexicon/G4762' },
        ],
      },
      {
        title: 'Rabboni',
        body: 'Jesus asks why she is weeping and whom she seeks. She supposes him to be the gardener and speaks of carrying him away. Then Jesus says her name, and she turns and calls him Rabboni.',
        lines: [
          { form: 'λέγει αὐτῇ Ἰησοῦς γύναι τί κλαίεις; τίνα ζητεῖς;', sound: 'LE-ghee ow-TAY ee-ay-SOOS GOO-nahee TEE KLAHEE-is TEE-na dzay-TIS', gloss: 'Jesus said to her, Woman, why are you weeping? Whom are you seeking?', note: 'λέγει is present. The reader says said. κλαίεις and ζητεῖς are the verbs of the questions.', href: '/lexicon/G3004' },
          { form: 'ἐκείνη δοκοῦσα ὅτι ὁ κηπουρός ἐστιν λέγει αὐτῷ κύριε εἰ σὺ ἐβάστασας αὐτόν εἰπέ μοι ποῦ ἔθηκας αὐτόν κἀγὼ αὐτὸν ἀρῶ', sound: 'e-KEE-nay do-KOO-sa HO-tee HO kay-poo-ROS E-stin LE-ghee ow-TO KOO-ree-e EE SOO e-BA-sta-sas ow-TON ee-PE MOY POO E-thay-kas ow-TON ka-GO ow-TON a-RO', gloss: 'Supposing him to be the gardener, she said to him, Sir, if you have carried him away, tell me where you have laid him, and I will take him away', note: 'δοκοῦσα is a participle. ἐστιν is inside ὅτι. ἐβάστασας is inside εἰ. εἰπέ is an aorist imperative. ἔθηκας is inside ποῦ. ἀρῶ is future.', href: '/lexicon/G2036' },
          { form: 'λέγει αὐτῇ Ἰησοῦς Μαριάμ στραφεῖσα ἐκείνη λέγει αὐτῷ Ἑβραϊστί ραββουνι ὃ λέγεται διδάσκαλε', sound: 'LE-ghee ow-TAY ee-ay-SOOS ma-ree-AM stra-FEE-sa e-KEE-nay LE-ghee ow-TO he-bra-ee-STEE RAB-boo-nee HO LE-ghe-tahee dee-DA-ska-le', gloss: 'Jesus said to her, Mary. She turned and said to him in Aramaic, Rabboni! (which means Teacher)', note: 'στραφεῖσα is an aorist passive participle, having turned. λέγει is present. The reader says said. λέγεται is inside the relative ὃ.', href: '/lexicon/G4762' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is στραφεῖσα?', answer: 'An aorist passive participle: having turned.' },
      { prompt: 'In John 20:13, what is ἦραν inside?', answer: 'It is inside ὅτι.' },
      { prompt: 'In John 20:16, what does λέγεται belong to?', answer: 'It is inside the relative ὃ.' },
    ],
  }
}

function doNotCling(): CourseLesson {
  return {
    slug: 'do-not-cling',
    title: 'Do not cling to me',
    aim: 'Read John 20:17–18 and see that μὴ ἅπτου is a present imperative and ἀναβέβηκα is perfect.',
    practices: ['Read John 20:17 aloud and name the present imperative.', 'Read John 20:18 aloud and name the perfect verb inside the report.'],
    passage: { reference: 'John 20:17–18', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Two verb forms to watch',
        body: 'In this passage Jesus speaks to Mary. The imperative μὴ ἅπτου tells her not to cling. The perfect ἀναβέβηκα tells what has not yet happened.',
      },
    ],
    steps: [
      {
        title: 'Do not cling',
        body: 'Jesus speaks to Mary and gives a command. He gives the reason for the command with a perfect verb.',
        lines: [
          { form: 'λέγει αὐτῇ Ἰησοῦς μή μου ἅπτου οὔπω γὰρ ἀναβέβηκα πρὸς τὸν πατέρα', sound: 'LE-ghee ow-TAY ee-ay-SOOS MAY MOO HAP-too OO-po GAR a-na-BE-bay-ka PROS TON pa-TE-ra', gloss: 'Jesus said to her, Do not cling to me, for I have not yet ascended to the Father', note: 'λέγει is present. The reader says said. μὴ ἅπτου is a present imperative, do not cling. ἀναβέβηκα is perfect and is a main verb. μου is genitive.', href: '/lexicon/G681' },
        ],
      },
      {
        title: 'Go to my brothers',
        body: 'Jesus sends Mary to his brothers with a message. The message names the Father and God of both Jesus and the disciples.',
        lines: [
          { form: 'πορεύου δὲ πρὸς τοὺς ἀδελφούς μου καὶ εἰπὲ αὐτοῖς ἀναβαίνω πρὸς τὸν πατέρα μου καὶ πατέρα ὑμῶν καὶ θεόν μου καὶ θεὸν ὑμῶν', sound: 'po-RYOO-oo DE PROS TOOCE a-del-FOOCE MOO kahee ee-PE ow-TOICE a-na-BAHEE-no PROS TON pa-TE-ra MOO kahee pa-TE-ra hoo-MON kahee the-ON MOO kahee the-ON hoo-MON', gloss: 'but go to my brothers and say to them, I am ascending to my Father and your Father, to my God and your God', note: 'πορεύου and εἰπέ are imperatives. ἀναβαίνω is present, I am ascending. μου and ὑμῶν are genitive.', href: '/lexicon/G305' },
        ],
      },
      {
        title: 'Mary announced',
        body: 'Mary goes to the disciples and reports what she saw and heard. Her report includes a perfect verb inside the ὅτι clause.',
        lines: [
          { form: 'Ἔρχεται Μαριὰμ ἡ Μαγδαληνὴ ἀγγέλλουσα τοῖς μαθηταῖς ὅτι ἑώρακα τὸν κύριον καὶ ταῦτα εἶπεν αὐτῇ', sound: 'ER-khe-tahee ma-ree-AM HAY mag-da-lay-NAY ang-GHEL-loo-sa TOICE ma-thay-TAHEECE HO-tee he-O-ra-ka TON KOO-ree-on kahee TOW-ta EE-pen ow-TAY', gloss: 'Mary Magdalene went and announced to the disciples, I have seen the Lord—and that he had said these things to her', note: 'ἔρχεται is present. The reader says went. ἀγγέλλουσα is a participle. ἑώρακα is perfect inside ὅτι. εἶπεν is inside that report. τοῖς μαθηταῖς is dative.', href: '/lexicon/G3708' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of imperative is μὴ ἅπτου in John 20:17?', answer: 'It is a present imperative: do not cling.' },
      { prompt: 'What kind of verb is ἀναβέβηκα in John 20:17?', answer: 'It is perfect: I have not yet ascended.' },
      { prompt: 'In John 20:18, what kind of verb is ἑώρακα, and where does it stand?', answer: 'It is perfect, and it stands inside the ὅτι clause.' },
    ],
  }
}

function receiveTheSpirit(): CourseLesson {
  return {
    slug: 'receive-the-spirit',
    title: 'Receive the Holy Spirit',
    aim: 'Read John 20:19–23 and see that ἀφέωνται is perfect: they are forgiven.',
    practices: ['Read John 20:22 aloud and name the aorist imperative.', 'Read John 20:23 aloud and name the perfect verb.'],
    passage: { reference: 'John 20:19–23', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Forgiven',
        body: 'The risen Jesus comes to his disciples and gives them peace. He breathes on them and gives the Spirit. The last line names the result of forgiving: they are forgiven.',
      },
    ],
    steps: [
      {
        title: 'The locked doors',
        body: 'It was evening, the doors locked, where the disciples were. Those are genitive absolutes, and ἦσαν is inside ὅπου. Jesus came and stood among them. ἦλθεν and ἔστη are main verbs. λέγει is present, and the reader says said.',
        lines: [
          { form: 'Οὔσης οὖν ὀψίας τῇ ἡμέρᾳ ἐκείνῃ τῇ μιᾷ σαββάτων καὶ τῶν θυρῶν κεκλεισμένων ὅπου ἦσαν οἱ μαθηταὶ διὰ τὸν φόβον τῶν Ἰουδαίων', sound: 'OO-sace OON o-PSEE-as TAY hay-ME-ra e-KEE-nay TAY mee-A sab-BA-ton kahee TON thoo-RON ke-klis-ME-non HO-poo AY-san HOY ma-thay-TAHEE dee-A TON FO-bon TON ee-oo-DAHEE-on', gloss: 'On the evening of that day, the first day of the week, the doors being locked where the disciples were for fear of the Jews', note: 'ὀψίας οὔσης and θυρῶν κεκλεισμένων are genitive absolutes. κεκλεισμένων is a perfect participle. ἦσαν is inside ὅπου. τῶν Ἰουδαίων is genitive.', href: '/lexicon/G2808' },
          { form: 'ἦλθεν ὁ Ἰησοῦς καὶ ἔστη εἰς τὸ μέσον καὶ λέγει αὐτοῖς εἰρήνη ὑμῖν', sound: 'AYL-then HO ee-ay-SOOS kahee E-stay ICE TO ME-son kahee LE-ghee ow-TOICE ee-RAY-nay hoo-MIN', gloss: 'Jesus came and stood among them and said to them, Peace be with you', note: 'ἦλθεν and ἔστη are main verbs. λέγει is present. The reader says said. ὑμῖν is dative.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'Peace be with you',
        body: 'When he had said this, he showed them his hands and his side. ἔδειξεν and ἐχάρησαν are main verbs. He spoke peace again. ἀπέσταλκεν is perfect inside καθώς. πέμπω is present: I am sending you.',
        lines: [
          { form: 'καὶ τοῦτο εἰπὼν ἔδειξεν τὰς χεῖρας καὶ τὴν πλευρὰν αὐτοῖς ἐχάρησαν οὖν οἱ μαθηταὶ ἰδόντες τὸν κύριον', sound: 'kahee TOO-to ee-PON E-dee-xen TAS KHEE-ras kahee TAYN plyoo-RAN ow-TOICE e-KHA-ray-san OON HOY ma-thay-TAHEE ee-DON-tes TON KOO-ree-on', gloss: 'When he had said this, he showed them his hands and his side. Then the disciples were glad when they saw the Lord', note: 'εἰπών is a participle. ἔδειξεν and ἐχάρησαν are main verbs. ἰδόντες is an aorist participle.', href: '/lexicon/G1166' },
          { form: 'Εἶπεν οὖν αὐτοῖς ὁ Ἰησοῦς πάλιν εἰρήνη ὑμῖν καθὼς ἀπέσταλκέν με ὁ πατὴρ κἀγὼ πέμπω ὑμᾶς', sound: 'EE-pen OON ow-TOICE HO ee-ay-SOOS PA-lin ee-RAY-nay hoo-MIN ka-THOCE a-PE-stal-ken ME HO pa-TAYR ka-GO PEM-po hoo-MAS', gloss: 'Jesus said to them again, Peace be with you. As the Father has sent me, even so I am sending you', note: 'εἶπεν is the main verb. ἀπέσταλκεν is perfect inside καθώς. πέμπω is present and is a main verb, I am sending.', href: '/lexicon/G649' },
        ],
      },
      {
        title: 'Receive the Spirit',
        body: 'Jesus breathes on them and gives a command to receive the Holy Spirit. Then he speaks about forgiving and withholding sins.',
        lines: [
          { form: 'καὶ τοῦτο εἰπὼν ἐνεφύσησεν καὶ λέγει αὐτοῖς λάβετε πνεῦμα ἅγιον', sound: 'kahee TOO-to ee-PON e-ne-FOO-say-sen kahee LE-ghee ow-TOICE LA-be-te PNYOO-ma HA-ghee-on', gloss: 'And when he had said this, he breathed on them and said to them, Receive the Holy Spirit', note: 'εἰπών is a participle. ἐνεφύσησεν is the main verb. λέγει is present. The reader says said. λάβετε is an aorist imperative.', href: '/lexicon/G2983' },
          { form: 'ἄν τινων ἀφῆτε τὰς ἁμαρτίας ἀφέωνται αὐτοῖς ἄν τινων κρατῆτε κεκράτηνται', sound: 'AN TEE-non a-FAY-te TAS ha-mar-TEE-as a-FE-on-tahee ow-TOICE AN TEE-non kra-TAY-te ke-KRA-tayn-tahee', gloss: 'If you forgive the sins of any, they are forgiven them; if you withhold forgiveness from any, it is withheld', note: 'ἀφῆτε and κρατῆτε are inside ἄν. ἀφέωνται is perfect, they are forgiven, and it is the main verb of that result. κεκράτηνται is perfect. αὐτοῖς is dative.', href: '/lexicon/G863' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is ἀφέωνται in John 20:23?', answer: 'It is perfect: they are forgiven.' },
      { prompt: 'In John 20:23, where do ἀφῆτε and κρατῆτε stand?', answer: 'They stand inside ἄν.' },
      { prompt: 'What kind of imperative is λάβετε in John 20:22?', answer: 'It is an aorist imperative.' },
    ],
  }
}

function unlessISee(): CourseLesson {
  return {
    slug: 'unless-i-see',
    title: 'Unless I see',
    aim: 'Read John 20:24–25 and see that οὐ μὴ πιστεύσω is a strong denial: I will never believe.',
    practices: ['Read John 20:25 aloud and name the strong denial.', 'Read John 20:25 aloud and name the verbs inside ἐὰν μή.'],
    passage: { reference: 'John 20:24–25', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'A strong denial',
        body: 'Thomas is not with the others when Jesus comes. The disciples tell him they have seen the Lord, but he answers with a condition and a strong denial.',
      },
    ],
    steps: [
      {
        title: 'Thomas was not with them',
        body: 'Thomas, called the Twin, was not with them when Jesus came. ἦν is the main verb. ἦλθεν is inside ὅτε.',
        lines: [
          { form: 'Θωμᾶς δὲ εἷς ἐκ τῶν δώδεκα ὁ λεγόμενος Δίδυμος οὐκ ἦν μετ᾽ αὐτῶν ὅτε ἦλθεν Ἰησοῦς', sound: 'tho-MAS DE HICE EK TON DO-de-ka HO le-GO-me-nos DEE-doo-mos OOK AYN MET ow-TON HO-te AYL-then ee-ay-SOOS', gloss: 'Now Thomas, one of the twelve, called the Twin, was not with them when Jesus came', note: 'λεγόμενος is a participle. ἦν is the main verb. ἦλθεν is inside ὅτε. τῶν δώδεκα is genitive.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'We have seen the Lord',
        body: 'The other disciples tell Thomas what they have seen. Their report uses a perfect verb.',
        lines: [
          { form: 'ἔλεγον οὖν αὐτῷ οἱ ἄλλοι μαθηταί ἑωράκαμεν τὸν κύριον', sound: 'E-le-gon OON ow-TO HOY AL-loy ma-thay-TAHEE he-o-RA-ka-men TON KOO-ree-on', gloss: 'So the other disciples told him, We have seen the Lord', note: 'ἔλεγον is imperfect. The reader says told. ἑωράκαμεν is perfect, we have seen.', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'I will never believe',
        body: 'Thomas answers with a condition: unless he sees and touches, he will not believe. The denial is strong.',
        lines: [
          { form: 'ὁ δὲ εἶπεν αὐτοῖς ἐὰν μὴ ἴδω ἐν ταῖς χερσὶν αὐτοῦ τὸν τύπον τῶν ἥλων καὶ βάλω τὸν δάκτυλόν μου εἰς τὸν τύπον τῶν ἥλων καὶ βάλω μου τὴν χεῖρα εἰς τὴν πλευρὰν αὐτοῦ οὐ μὴ πιστεύσω', sound: 'HO DE EE-pen ow-TOICE e-AN MAY EE-do EN TAHEECE kher-SIN ow-TOO TON TOO-pon TON HAY-lon kahee BA-lo TON DAK-too-lon MOO ICE TON TOO-pon TON HAY-lon kahee BA-lo MOO TAYN KHEE-ra ICE TAYN plyoo-RAN ow-TOO OO MAY pee-STYOO-so', gloss: 'But he said to them, Unless I see in his hands the mark of the nails, and place my finger into the mark of the nails, and place my hand into his side, I will never believe', note: 'εἶπεν is the main verb. ἴδω and both forms of βάλω are inside ἐὰν μή. οὐ μὴ πιστεύσω is the strong denial. πιστεύσω is subjunctive. τῶν ἥλων is genitive.', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of denial is οὐ μὴ πιστεύσω in John 20:25?', answer: 'It is a strong denial: I will never believe.' },
      { prompt: 'In John 20:25, where do ἴδω and βάλω stand?', answer: 'They stand inside ἐὰν μή.' },
      { prompt: 'What kind of verb is ἑωράκαμεν in John 20:25?', answer: 'It is perfect: we have seen.' },
    ],
  }
}

function myLordAndMyGod(): CourseLesson {
  return {
    slug: 'my-lord-and-my-god',
    title: 'My Lord and my God',
    aim: 'Read John 20:26–29 and see that ἑώρακας and πεπίστευκας are perfect inside ὅτι, and that οἱ μὴ ἰδόντες καὶ πιστεύσαντες are aorist participles.',
    practices: ['Read John 20:28 aloud and name the two main verbs.', 'Read John 20:29 aloud and name the two aorist participles.'],
    passage: { reference: 'John 20:26–29', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Seeing and believing',
        body: 'Jesus comes again and invites Thomas to see and touch. Thomas answers with a confession. Jesus then speaks about those who have not seen and yet have believed.',
      },
    ],
    steps: [
      {
        title: 'Jesus came and stood',
        body: 'Eight days later the disciples were inside, and Thomas was with them. The doors being locked is a genitive absolute. ἔρχεται is present, and the reader says came. ἔστη and εἶπεν are main verbs.',
        lines: [
          { form: 'Καὶ μεθ᾽ ἡμέρας ὀκτὼ πάλιν ἦσαν ἔσω οἱ μαθηταὶ αὐτοῦ καὶ Θωμᾶς μετ᾽ αὐτῶν ἔρχεται ὁ Ἰησοῦς τῶν θυρῶν κεκλεισμένων καὶ ἔστη εἰς τὸ μέσον καὶ εἶπεν εἰρήνη ὑμῖν', sound: 'kahee METH hay-ME-ras ok-TO PA-lin AY-san E-so HOY ma-thay-TAHEE ow-TOO kahee tho-MAS MET ow-TON ER-khe-tahee HO ee-ay-SOOS TON thoo-RON ke-klis-ME-non kahee E-stay ICE TO ME-son kahee EE-pen ee-RAY-nay hoo-MIN', gloss: 'Eight days later, his disciples were inside again, and Thomas was with them. Although the doors were locked, Jesus came and stood among them and said, Peace be with you', note: 'ἦσαν is a main verb. ἔρχεται is present. The reader says came. θυρῶν κεκλεισμένων is a genitive absolute. κεκλεισμένων is a perfect participle. ἔστη and εἶπεν are main verbs.', href: '/lexicon/G2808' },
        ],
      },
      {
        title: 'Put your finger here',
        body: 'Jesus speaks to Thomas and gives several commands. He tells him to see and touch, and not to disbelieve.',
        lines: [
          { form: 'εἶτα λέγει τῷ Θωμᾷ φέρε τὸν δάκτυλόν σου ὧδε καὶ ἴδε τὰς χεῖράς μου καὶ φέρε τὴν χεῖρά σου καὶ βάλε εἰς τὴν πλευράν μου καὶ μὴ γίνου ἄπιστος ἀλλὰ πιστός', sound: 'EE-ta LE-ghee TO tho-MA FE-re TON DAK-too-lon SOO HO-de kahee EE-de TAS KHEE-ras MOO kahee FE-re TAYN KHEE-ra SOO kahee BA-le ICE TAYN plyoo-RAN MOO kahee MAY GHEE-noo A-pee-stos al-LA pee-STOS', gloss: 'Then he said to Thomas, Put your finger here, and see my hands; and put out your hand, and place it in my side. Do not disbelieve, but believe', note: 'λέγει is present. The reader says said. φέρε, ἴδε, and βάλε are imperatives. μὴ γίνου is a present imperative. τῷ Θωμᾷ is dative.', href: '/lexicon/G5342' },
        ],
      },
      {
        title: 'My Lord and my God',
        body: 'Thomas answers Jesus with a confession. Jesus then speaks about believing and about those who have not seen.',
        lines: [
          { form: 'ἀπεκρίθη Θωμᾶς καὶ εἶπεν αὐτῷ ὁ κύριός μου καὶ ὁ θεός μου', sound: 'a-pe-KREE-thay tho-MAS kahee EE-pen ow-TO HO KOO-ree-os MOO kahee HO the-OS MOO', gloss: 'Thomas answered him, My Lord and my God!', note: 'ἀπεκρίθη and εἶπεν are main verbs. μου is genitive.', href: '/lexicon/G611' },
          { form: 'λέγει αὐτῷ ὁ Ἰησοῦς ὅτι ἑώρακάς με πεπίστευκας μακάριοι οἱ μὴ ἰδόντες καὶ πιστεύσαντες', sound: 'LE-ghee ow-TO HO ee-ay-SOOS HO-tee he-O-ra-kas ME pe-PEE-styoo-kas ma-KA-ree-oy HOY MAY ee-DON-tes kahee pee-STYOO-san-tes', gloss: 'Jesus said to him, Have you believed because you have seen me? Blessed are those who have not seen and yet have believed', note: 'λέγει is present. The reader says said. ἑώρακας and πεπίστευκας are perfect inside ὅτι. ἰδόντες and πιστεύσαντες are aorist participles.', href: '/lexicon/G3708' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 20:29, what kind of verbs are ἑώρακας and πεπίστευκας, and where do they stand?', answer: 'They are perfect, and both stand inside ὅτι.' },
      { prompt: 'In John 20:29, what kind of participles are ἰδόντες and πιστεύσαντες?', answer: 'They are aorist participles: those who have not seen and yet have believed.' },
      { prompt: 'In John 20:27, what kind of imperative is μὴ γίνου?', answer: 'It is a present imperative.' },
    ],
  }
}

function theseAreWritten(): CourseLesson {
  return {
    slug: 'these-are-written',
    title: 'These are written',
    aim: 'Read John 20:30–31 and see that both ἵνα clauses are purpose and that γέγραπται is perfect.',
    practices: ['Read John 20:31 aloud and name the first ἵνα clause.', 'Read John 20:31 aloud and name the second ἵνα clause.'],
    passage: { reference: 'John 20:30–31', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Written so that you may believe',
        body: 'John names many signs that Jesus did and that are not written. Then he names the purpose of what is written: believing and life.',
      },
    ],
    steps: [
      {
        title: 'Many other signs',
        body: 'Jesus did many signs in the presence of his disciples. Those signs are not written in this book.',
        lines: [
          { form: 'Πολλὰ μὲν οὖν καὶ ἄλλα σημεῖα ἐποίησεν ὁ Ἰησοῦς ἐνώπιον τῶν μαθητῶν αὐτοῦ ἃ οὐκ ἔστιν γεγραμμένα ἐν τῷ βιβλίῳ τούτῳ', sound: 'pol-LA MEN OON kahee AL-la say-MEE-a e-POY-ay-sen HO ee-ay-SOOS e-NO-pee-on TON ma-thay-TON ow-TOO HA OOK E-stin ghe-gram-ME-na EN TO bee-BLEE-o TOO-to', gloss: 'Now Jesus did many other signs in the presence of the disciples, which are not written in this book', note: 'ἐποίησεν is the main verb. ἔστιν γεγραμμένα is εἰμί with a perfect participle, inside the relative ἅ. τῶν μαθητῶν is genitive.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'So that you may believe',
        body: 'These things are written for a purpose. The purpose is that the readers may believe that Jesus is the Christ, the Son of God.',
        lines: [
          { form: 'ταῦτα δὲ γέγραπται ἵνα πιστεύσητε ὅτι Ἰησοῦς ἐστιν ὁ χριστὸς ὁ υἱὸς τοῦ θεοῦ', sound: 'TOW-ta DE GHE-grap-tahee HEE-na pee-STYOO-say-te HO-tee ee-ay-SOOS E-stin HO khree-STOS HO hwee-OS TOO the-OO', gloss: 'but these are written so that you may believe that Jesus is the Christ, the Son of God', note: 'γέγραπται is perfect and is the main verb. This ἵνα is purpose. πιστεύσητε is inside it. ἐστιν is inside ὅτι. τοῦ θεοῦ is genitive.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'That you may have life',
        body: 'A second purpose clause follows. By believing, the readers may have life in his name.',
        lines: [
          { form: 'καὶ ἵνα πιστεύοντες ζωὴν ἔχητε ἐν τῷ ὀνόματι αὐτοῦ', sound: 'kahee HEE-na pee-STYOO-on-tes dzo-AYN E-khay-te EN TO o-NO-ma-tee ow-TOO', gloss: 'and that by believing you may have life in his name', note: 'This second ἵνα is also purpose. πιστεύοντες is a participle. ἔχητε is inside the ἵνα. τῷ ὀνόματι is dative.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 20:31, what kind of clauses are the two ἵνα clauses?', answer: 'Both are purpose clauses.' },
      { prompt: 'What kind of verb is γέγραπται in John 20:31?', answer: 'It is perfect: these are written.' },
      { prompt: 'In John 20:31, where does ἔχητε stand?', answer: 'It stands inside the second ἵνα clause.' },
    ],
  }
}

function iAmGoingFishing(): CourseLesson {
  return {
    slug: 'i-am-going-fishing',
    title: 'I am going fishing',
    aim: 'Read John 21:1–6 and see how present-tense verbs are rendered as past in the reader, and how an infinitive follows ἴσχυον.',
    practices: ['Read John 21:3 aloud and name the main verb in ἐξῆλθον καὶ ἐνέβησαν εἰς τὸ πλοῖον.', 'Read John 21:6 aloud and point to the infinitive that follows ἴσχυον.'],
    passage: { reference: 'John 21:1–6', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Present forms, past sense',
        body: 'Greek often uses the present tense in narrative, but the reader may say said or will go. The infinitive ἑλκύσαι after ἴσχυον tells what they were not able to do.',
      },
    ],
    steps: [
      {
        title: 'Jesus reveals himself',
        body: 'Jesus reveals himself again to the disciples by the Sea of Tiberias. Several disciples are together there. The main verbs are ἐφανέρωσεν and ἦσαν.',
        lines: [
          { form: 'Μετὰ ταῦτα ἐφανέρωσεν ἑαυτὸν πάλιν ὁ Ἰησοῦς τοῖς μαθηταῖς ἐπὶ τῆς θαλάσσης τῆς Τιβεριάδος', sound: 'me-TA TOW-ta e-fa-NE-ro-sen he-ow-TON PA-lin HO ee-ay-SOOS TOICE ma-thay-TAHEECE e-PEE TAYS tha-LAS-sace TAYS tee-be-ree-A-dos', gloss: 'After this Jesus revealed himself again to the disciples by the Sea of Tiberias', note: 'ἐφανέρωσεν is the main verb. τοῖς μαθηταῖς is dative. τῆς θαλάσσης is genitive.', href: '/lexicon/G5319' },
          { form: 'ἐφανέρωσεν δὲ οὕτως', sound: 'e-fa-NE-ro-sen DE HOO-toce', gloss: 'and he revealed himself in this way', note: 'ἐφανέρωσεν is the main verb.', href: '/lexicon/G5319' },
          { form: 'ἦσαν ὁμοῦ Σίμων Πέτρος καὶ Θωμᾶς ὁ λεγόμενος Δίδυμος καὶ Ναθαναὴλ ὁ ἀπὸ Κανὰ τῆς Γαλιλαίας καὶ οἱ τοῦ Ζεβεδαίου καὶ ἄλλοι ἐκ τῶν μαθητῶν αὐτοῦ δύο', sound: 'AY-san ho-MOO SEE-mon PET-ros kahee tho-MAS HO le-GO-me-nos DEE-doo-mos kahee na-tha-na-AYL HO a-PO ka-NA TAYS ga-lee-LAHEE-as kahee HOY TOO dze-be-DAHEE-oo kahee AL-loy EK TON ma-thay-TON ow-TOO DOO-o', gloss: 'Simon Peter, Thomas (called the Twin), Nathanael of Cana in Galilee, the sons of Zebedee, and two others of his disciples were together', note: 'ἦσαν is the main verb. λεγόμενος is a participle. τῆς Γαλιλαίας is genitive.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'We will go with you',
        body: 'Simon Peter says he is going fishing. ὑπάγω is present, and ἁλιεύειν is an infinitive. The others say they are coming too. ἐρχόμεθα is present, and the reader says will go. Then they went out, got into the boat, and caught nothing. Those three are main verbs.',
        lines: [
          { form: 'λέγει αὐτοῖς Σίμων Πέτρος ὑπάγω ἁλιεύειν', sound: 'LE-ghee ow-TOICE SEE-mon PET-ros hoo-PA-go ha-lee-YOO-in', gloss: 'Simon Peter said to them, I am going fishing', note: 'λέγει is present. The reader says said. ὑπάγω is present, I am going. ἁλιεύειν is an infinitive.', href: '/lexicon/G5217' },
          { form: 'λέγουσιν αὐτῷ ἐρχόμεθα καὶ ἡμεῖς σὺν σοί', sound: 'LE-goo-sin ow-TO er-KHO-me-tha kahee hay-MICE SOON SOY', gloss: 'They said to him, We will go with you', note: 'λέγουσιν is present. The reader says said. ἐρχόμεθα is present. The reader says will go.', href: '/lexicon/G2064' },
          { form: 'ἐξῆλθον καὶ ἐνέβησαν εἰς τὸ πλοῖον καὶ ἐν ἐκείνῃ τῇ νυκτὶ ἐπίασαν οὐδέν', sound: 'e-XAYL-thon kahee e-NE-bay-san ICE TO PLOY-on kahee EN e-KEE-nay TAY nook-TEE e-PEE-a-san oo-DEN', gloss: 'They went out and got into the boat, but that night they caught nothing', note: 'ἐξῆλθον, ἐνέβησαν, and ἐπίασαν are main verbs. τῇ νυκτί is dative.', href: '/lexicon/G1831' },
        ],
      },
      {
        title: 'They were not able to haul it in',
        body: 'As day was breaking, Jesus stood on the shore. πρωΐας γενομένης is a genitive absolute. ἔστη is a main verb. They did not know that it was Jesus. ἐστιν is inside ὅτι. He told them to cast the net. They cast it, and they were not able to haul it in. ἑλκύσαι is an infinitive after ἴσχυον.',
        lines: [
          { form: 'πρωΐας δὲ ἤδη γενομένης ἔστη Ἰησοῦς εἰς τὸν αἰγιαλόν οὐ μέντοι ᾔδεισαν οἱ μαθηταὶ ὅτι Ἰησοῦς ἐστιν', sound: 'pro-EE-as DE AY-day ghe-no-ME-nace E-stay ee-ay-SOOS ICE TON ahee-ghee-a-LON OO MEN-toy AY-dee-san HOY ma-thay-TAHEE HO-tee ee-ay-SOOS E-stin', gloss: 'Just as day was breaking, Jesus stood on the shore; yet the disciples did not know that it was Jesus', note: 'πρωΐας γενομένης is a genitive absolute. ἔστη and ᾔδεισαν are main verbs. ἐστιν is inside ὅτι.', href: '/lexicon/G2476' },
          { form: 'Λέγει οὖν αὐτοῖς ὁ Ἰησοῦς παιδία μή τι προσφάγιον ἔχετε; ἀπεκρίθησαν αὐτῷ οὔ', sound: 'LE-ghee OON ow-TOICE HO ee-ay-SOOS pahee-DEE-a MAY TEE pro-SFA-ghee-on E-khe-te a-pe-KREE-thay-san ow-TO OO', gloss: 'Jesus said to them, Children, do you have any fish? They answered him, No', note: 'λέγει is present. The reader says said. The question uses μή. ἔχετε is the verb of the question. ἀπεκρίθησαν is a main verb.', href: '/lexicon/G3004' },
          { form: 'ὁ δὲ εἶπεν αὐτοῖς βάλετε εἰς τὰ δεξιὰ μέρη τοῦ πλοίου τὸ δίκτυον καὶ εὑρήσετε', sound: 'HO DE EE-pen ow-TOICE BA-le-te ICE TA de-xee-A ME-ray TOO PLOY-oo TO DIK-too-on kahee hyoo-RAY-se-te', gloss: 'He said to them, Cast the net on the right side of the boat, and you will find some', note: 'εἶπεν is the main verb. βάλετε is an aorist imperative. εὑρήσετε is future. τοῦ πλοίου is genitive.', href: '/lexicon/G906' },
          { form: 'ἔβαλον οὖν καὶ οὐκέτι αὐτὸ ἑλκύσαι ἴσχυον ἀπὸ τοῦ πλήθους τῶν ἰχθύων', sound: 'E-ba-lon OON kahee oo-KE-tee ow-TO hel-KOO-sahee EE-skhoo-on a-PO TOO PLAY-thooce TON ikh-THOO-on', gloss: 'So they cast it, and now they were not able to haul it in, because of the quantity of fish', note: 'ἔβαλον is a main verb. ἑλκύσαι is an infinitive after ἴσχυον. ἴσχυον is imperfect and is a main verb. τῶν ἰχθύων is genitive.', href: '/lexicon/G2480' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:3, what are the main verbs in ἐξῆλθον καὶ ἐνέβησαν εἰς τὸ πλοῖον;', answer: 'ἐξῆλθον and ἐνέβησαν are main verbs.' },
      { prompt: 'In John 21:6, what is ἑλκύσαι and what does it follow?', answer: 'ἑλκύσαι is an infinitive after ἴσχυον: they were not able to haul it in.' },
      { prompt: 'In John 21:3, how does the reader render ἐρχόμεθα?', answer: 'The reader says will go.' },
    ],
  }
}

function itIsTheLord(): CourseLesson {
  return {
    slug: 'it-is-the-lord',
    title: 'It is the Lord',
    aim: 'Read John 21:7–8 and see how διεζώσατο is aorist middle, rendered put on by the reader.',
    practices: ['Read John 21:7 aloud and name the main verb διεζώσατο.', 'Read John 21:8 aloud and point to the participle σύροντες.'],
    passage: { reference: 'John 21:7–8', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'He girded himself',
        body: 'διεζώσατο is aorist middle: he girded himself. The reader says he put on his outer garment. The participle σύροντες describes the disciples dragging the net.',
      },
    ],
    steps: [
      {
        title: 'It is the Lord',
        body: 'The disciple whom Jesus loved says to Peter that it is the Lord. The verb λέγει is present, but the reader says said. The statement ἐστιν is the verb of what is said.',
        lines: [
          { form: 'λέγει οὖν ὁ μαθητὴς ἐκεῖνος ὃν ἠγάπα ὁ Ἰησοῦς τῷ Πέτρῳ ὁ κύριός ἐστιν', sound: 'LE-ghee OON HO ma-thay-TACE e-KEE-nos HON ay-GA-pa HO ee-ay-SOOS TO PET-ro HO KOO-ree-os E-stin', gloss: 'That disciple whom Jesus loved therefore said to Peter, It is the Lord!', note: 'λέγει is present. The reader says said. ἠγάπα is inside ὃν. ἐστιν is the verb of the statement. τῷ Πέτρῳ is dative.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Peter throws himself into the sea',
        body: 'Simon Peter hears that it is the Lord. He puts on his outer garment and throws himself into the sea. διεζώσατο is aorist middle and is a main verb.',
        lines: [
          { form: 'Σίμων οὖν Πέτρος ἀκούσας ὅτι ὁ κύριός ἐστιν τὸν ἐπενδύτην διεζώσατο ἦν γὰρ γυμνός καὶ ἔβαλεν ἑαυτὸν εἰς τὴν θάλασσαν', sound: 'SEE-mon OON PET-ros a-KOO-sas HO-tee HO KOO-ree-os E-stin TON e-pen-DOO-tayn dee-e-DZO-sa-to AYN GAR goom-NOS kahee E-ba-len he-ow-TON ICE TAYN THA-las-san', gloss: 'When Simon Peter heard that it was the Lord, he put on his outer garment, for he was stripped for work, and threw himself into the sea', note: 'ἀκούσας is a participle. ἐστιν is inside ὅτι. διεζώσατο is aorist middle and is a main verb. The reader says put on. ἦν and ἔβαλεν are main verbs.', href: '/lexicon/G1241' },
        ],
      },
      {
        title: 'The other disciples come in the boat',
        body: 'The other disciples come in the boat, dragging the net of fish. They were not far from the land, about two hundred cubits, which the reader says as about a hundred yards.',
        lines: [
          { form: 'οἱ δὲ ἄλλοι μαθηταὶ τῷ πλοιαρίῳ ἦλθον οὐ γὰρ ἦσαν μακρὰν ἀπὸ τῆς γῆς ἀλλ᾽ ὡς ἀπὸ πηχῶν διακοσίων σύροντες τὸ δίκτυον τῶν ἰχθύων', sound: 'HOY DE AL-loy ma-thay-TAHEE TO ploy-a-REE-o AYL-thon OO GAR AY-san ma-KRAN a-PO TAYS GHAYS ALL hos a-PO pay-KHON dee-a-ko-SEE-on SOO-ron-tes TO DIK-too-on TON ikh-THOO-on', gloss: 'The other disciples came in the boat, dragging the net full of fish, for they were not far from the land, but about a hundred yards off', note: 'ἦλθον is the main verb. τῷ πλοιαρίῳ is dative. ἦσαν is a main verb. σύροντες is a participle, dragging. The Greek says about two hundred cubits. The reader says about a hundred yards.', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:7, what form is διεζώσατο and how does the reader render it?', answer: 'διεζώσατο is aorist middle: he girded himself. The reader says he put on his outer garment.' },
      { prompt: 'In John 21:7, what is ἐστιν inside?', answer: 'ἐστιν is inside ὅτι.' },
      { prompt: 'In John 21:8, what is σύροντες?', answer: 'σύροντες is a participle, dragging.' },
    ],
  }
}

function comeAndHaveBreakfast(): CourseLesson {
  return {
    slug: 'come-and-have-breakfast',
    title: 'Come and have breakfast',
    aim: 'Read John 21:9–14 and see how τοσούτων ὄντων is a genitive absolute and ἐσχίσθη is the main verb.',
    practices: ['Read John 21:11 aloud and name the genitive absolute τοσούτων ὄντων.', 'Read John 21:13 aloud and point to the present verbs ἔρχεται, λαμβάνει, and δίδωσιν.'],
    passage: { reference: 'John 21:9–14', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'The net was not torn',
        body: 'τοσούτων ὄντων is a genitive absolute: although there were so many. ἐσχίσθη is the main verb, the net was not torn. Present verbs like ἔρχεται are rendered as past by the reader.',
      },
    ],
    steps: [
      {
        title: 'A charcoal fire on land',
        body: 'When they get out on land, they see a charcoal fire with fish and bread. Jesus tells them to bring some of the fish they have just caught. The main verb βλέπουσιν is present, but the reader says saw.',
        lines: [
          { form: 'Ὡς οὖν ἀπέβησαν εἰς τὴν γῆν βλέπουσιν ἀνθρακιὰν κειμένην καὶ ὀψάριον ἐπικείμενον καὶ ἄρτον', sound: 'hos OON a-PE-bay-san ICE TAYN GHAYN BLE-poo-sin an-thra-kee-AN kee-ME-nayn kahee o-PSA-ree-on e-pee-KEE-me-non kahee AR-ton', gloss: 'When they got out on land, they saw a charcoal fire in place, with fish laid out on it, and bread', note: 'ἀπέβησαν is inside ὡς. βλέπουσιν is present and is the main verb. The reader says saw. κειμένην and ἐπικείμενον are participles.', href: '/lexicon/G991' },
          { form: 'λέγει αὐτοῖς ὁ Ἰησοῦς ἐνέγκατε ἀπὸ τῶν ὀψαρίων ὧν ἐπιάσατε νῦν', sound: 'LE-ghee ow-TOICE HO ee-ay-SOOS e-NENG-ka-te a-PO TON o-psa-REE-on HON e-pee-A-sa-te NOON', gloss: 'Jesus said to them, Bring some of the fish that you have just caught', note: 'λέγει is present. The reader says said. ἐνέγκατε is an aorist imperative. ἐπιάσατε is inside the relative ὧν.', href: '/lexicon/G5342' },
        ],
      },
      {
        title: 'The net was not torn',
        body: 'Simon Peter went aboard and hauled the net ashore, full of large fish, 153 of them. ἀνέβη and εἵλκυσεν are main verbs. Although there were so many, the net was not torn. τοσούτων ὄντων is a genitive absolute, and ἐσχίσθη is the main verb.',
        lines: [
          { form: 'ἀνέβη οὖν Σίμων Πέτρος καὶ εἵλκυσεν τὸ δίκτυον εἰς τὴν γῆν μεστὸν ἰχθύων μεγάλων ἑκατὸν πεντήκοντα τριῶν', sound: 'a-NE-bay OON SEE-mon PET-ros kahee HIL-koo-sen TO DIK-too-on ICE TAYN GHAYN me-STON ikh-THOO-on me-GA-lon he-ka-TON pen-TAY-kon-ta tree-ON', gloss: 'So Simon Peter went aboard and hauled the net ashore, full of large fish, 153 of them', note: 'ἀνέβη and εἵλκυσεν are main verbs. ἰχθύων is genitive.', href: '/lexicon/G1670' },
          { form: 'καὶ τοσούτων ὄντων οὐκ ἐσχίσθη τὸ δίκτυον', sound: 'kahee to-SOO-ton ON-ton OOK e-SKHEE-sthay TO DIK-too-on', gloss: 'And although there were so many, the net was not torn', note: 'τοσούτων ὄντων is a genitive absolute. ἐσχίσθη is aorist passive and is the main verb.', href: '/lexicon/G4977' },
        ],
      },
      {
        title: 'Come and have breakfast',
        body: 'Jesus invites them to come and have breakfast. None of the disciples dares ask who he is, because they know it is the Lord. Jesus comes, takes the bread, and gives it to them, and so with the fish.',
        lines: [
          { form: 'Λέγει αὐτοῖς ὁ Ἰησοῦς δεῦτε ἀριστήσατε οὐδεὶς δὲ ἐτόλμα τῶν μαθητῶν ἐξετάσαι αὐτόν σὺ τίς εἶ; εἰδότες ὅτι ὁ κύριός ἐστιν', sound: 'LE-ghee ow-TOICE HO ee-ay-SOOS DYOO-te a-ree-STAY-sa-te oo-DICE DE e-TOL-ma TON ma-thay-TON e-xe-TA-sahee ow-TON SOO TIS EE ee-DO-tes HO-tee HO KOO-ree-os E-stin', gloss: 'Jesus said to them, Come and have breakfast. Now none of the disciples dared ask him, Who are you? They knew it was the Lord', note: 'λέγει is present. The reader says said. δεῦτε and ἀριστήσατε are imperatives. ἐτόλμα is imperfect. ἐξετάσαι is an infinitive. εἰδότες is a perfect participle. ἐστιν is inside ὅτι.', href: '/lexicon/G1205' },
          { form: 'Ἔρχεται Ἰησοῦς καὶ λαμβάνει τὸν ἄρτον καὶ δίδωσιν αὐτοῖς καὶ τὸ ὀψάριον ὁμοίως', sound: 'ER-khe-tahee ee-ay-SOOS kahee lam-BA-nee TON AR-ton kahee DEE-do-sin ow-TOICE kahee TO o-PSA-ree-on ho-MOY-oce', gloss: 'Jesus came and took the bread and gave it to them, and so with the fish', note: 'ἔρχεται, λαμβάνει, and δίδωσιν are present. The reader says came, took, and gave. αὐτοῖς is dative.', href: '/lexicon/G2064' },
          { form: 'τοῦτο ἤδη τρίτον ἐφανερώθη Ἰησοῦς τοῖς μαθηταῖς ἐγερθεὶς ἐκ νεκρῶν', sound: 'TOO-to AY-day TREE-ton e-fa-ne-RO-thay ee-ay-SOOS TOICE ma-thay-TAHEECE e-gher-THICE EK ne-KRON', gloss: 'This was now the third time that Jesus was revealed to the disciples after he was raised from the dead', note: 'ἐφανερώθη is aorist passive and is the main verb. ἐγερθείς is an aorist passive participle. νεκρῶν is genitive.', href: '/lexicon/G5319' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:11, what is τοσούτων ὄντων and what is the main verb?', answer: 'τοσούτων ὄντων is a genitive absolute: although there were so many. ἐσχίσθη is the main verb, the net was not torn.' },
      { prompt: 'In John 21:12, what are δεῦτε and ἀριστήσατε?', answer: 'δεῦτε and ἀριστήσατε are imperatives.' },
      { prompt: 'In John 21:13, how does the reader render ἔρχεται, λαμβάνει, and δίδωσιν?', answer: 'The reader says came, took, and gave.' },
    ],
  }
}

function feedMySheep(): CourseLesson {
  return {
    slug: 'feed-my-sheep',
    title: 'Feed my sheep',
    aim: 'To hear the risen Jesus restore Peter with commands to feed and tend his flock, and to see that both ἀγαπᾷς and φιλῶ are simply love.',
    practices: ['Read John 21:15 aloud and name the main verb in each sentence.', 'Read John 21:16–17 aloud and point to each aorist imperative.'],
    passage: { reference: 'John 21:15–17', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Both are love',
        body: 'βόσκε and ποίμαινε are aorist imperatives: feed, and tend. ἀγαπᾷς and φιλῶ are both love in the reader.',
      },
    ],
    steps: [
      {
        title: 'Do you love me more than these?',
        body: 'Jesus speaks to Simon Peter after breakfast. The question uses the verb ἀγαπᾷς, and the reader says love. Peter answers with φιλῶ, and the reader also says love.',
        lines: [
          { form: 'Ὅτε οὖν ἠρίστησαν λέγει τῷ Σίμωνι Πέτρῳ ὁ Ἰησοῦς Σίμων Ἰωάννου ἀγαπᾷς με πλέον τούτων;', sound: 'HO-te OON ay-REE-stay-san LE-ghee TO SEE-mo-nee PET-ro HO ee-ay-SOOS SEE-mon ee-o-AN-noo a-ga-PAS ME PLE-on TOO-ton', gloss: 'When they had finished breakfast, Jesus said to Simon Peter, Simon, son of John, do you love me more than these?', note: 'ἠρίστησαν is inside ὅτε. λέγει is present and is the main verb. The reader says said. ἀγαπᾷς is the verb of the question. The reader says love. τούτων is genitive.', href: '/lexicon/G25' },
          { form: 'λέγει αὐτῷ ναὶ κύριε σὺ οἶδας ὅτι φιλῶ σε λέγει αὐτῷ βόσκε τὰ ἀρνία μου', sound: 'LE-ghee ow-TO NAHEE KOO-ree-e SOO OY-das HO-tee fee-LO SE LE-ghee ow-TO BO-ske TA ar-NEE-a MOO', gloss: 'He said to him, Yes, Lord; you know that I love you. He said to him, Feed my lambs', note: 'οἶδας is a main verb. φιλῶ is inside ὅτι. The reader says love, the same English as ἀγαπᾷς. βόσκε is an aorist imperative, feed.', href: '/lexicon/G1006' },
        ],
      },
      {
        title: 'Tend my sheep',
        body: 'Jesus asks a second time and gives a second command. The question again has ἀγαπᾷς, and Peter again answers with φιλῶ; both are love in the reader. The command ποίμαινε is an aorist imperative.',
        lines: [
          { form: 'λέγει αὐτῷ πάλιν δεύτερον Σίμων Ἰωάννου ἀγαπᾷς με; λέγει αὐτῷ ναὶ κύριε σὺ οἶδας ὅτι φιλῶ σε λέγει αὐτῷ ποίμαινε τὰ πρόβατά μου', sound: 'LE-ghee ow-TO PA-lin DYOO-te-ron SEE-mon ee-o-AN-noo a-ga-PAS ME LE-ghee ow-TO NAHEE KOO-ree-e SOO OY-das HO-tee fee-LO SE LE-ghee ow-TO POY-mahee-ne TA PRO-ba-ta MOO', gloss: 'He said to him a second time, Simon, son of John, do you love me? He said to him, Yes, Lord; you know that I love you. He said to him, Tend my sheep', note: 'ἀγαπᾷς is the verb of the question. φιλῶ is inside ὅτι. Both are love in the reader. ποίμαινε is an aorist imperative, tend.', href: '/lexicon/G4165' },
        ],
      },
      {
        title: 'Feed my sheep',
        body: 'A third time Jesus asks, and Peter is grieved. The question now uses φιλεῖς, which the reader also renders love. Jesus closes with βόσκε, an aorist imperative.',
        lines: [
          { form: 'λέγει αὐτῷ τὸ τρίτον Σίμων Ἰωάννου φιλεῖς με; ἐλυπήθη ὁ Πέτρος ὅτι εἶπεν αὐτῷ τὸ τρίτον φιλεῖς με;', sound: 'LE-ghee ow-TO TO TREE-ton SEE-mon ee-o-AN-noo fee-LICE ME e-loo-PAY-thay HO PET-ros HO-tee EE-pen ow-TO TO TREE-ton fee-LICE ME', gloss: 'He said to him the third time, Simon, son of John, do you love me? Peter was grieved because he said to him the third time, Do you love me?', note: 'φιλεῖς is the verb of the question. The reader says love. ἐλυπήθη is the main verb. εἶπεν and the second φιλεῖς are inside ὅτι.', href: '/lexicon/G3076' },
          { form: 'καὶ λέγει αὐτῷ κύριε πάντα σὺ οἶδας σὺ γινώσκεις ὅτι φιλῶ σε λέγει αὐτῷ ὁ Ἰησοῦς βόσκε τὰ πρόβατά μου', sound: 'kahee LE-ghee ow-TO KOO-ree-e PAN-ta SOO OY-das SOO ghee-NO-skice HO-tee fee-LO SE LE-ghee ow-TO HO ee-ay-SOOS BO-ske TA PRO-ba-ta MOO', gloss: 'and he said to him, Lord, you know everything; you know that I love you. Jesus said to him, Feed my sheep', note: 'λέγει is present. The reader says said. οἶδας and γινώσκεις are main verbs. φιλῶ is inside ὅτι. βόσκε is an aorist imperative.', href: '/lexicon/G1006' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:15, what does the reader say for ἀγαπᾷς and for φιλῶ?', answer: 'Both are love.' },
      { prompt: 'In John 21:16, what kind of imperative is ποίμαινε, and what does it mean?', answer: 'It is an aorist imperative meaning tend.' },
      { prompt: 'In John 21:17, which verb is the main verb of the clause about Peter being grieved?', answer: 'ἐλυπήθη.' },
    ],
  }
}

function whenYouAreOld(): CourseLesson {
  return {
    slug: 'when-you-are-old',
    title: 'When you are old',
    aim: 'To hear Jesus foretell Peter’s old age with future verbs and to follow him.',
    practices: ['Read John 21:18 aloud and name the future verbs.', 'Read John 21:19 aloud and point to the present imperative.'],
    passage: { reference: 'John 21:18–19', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Another will dress you',
        body: 'ζώσει and οἴσει are future: another will dress you and carry you. θέλεις stands inside ὅπου and is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'When you were young',
        body: 'Jesus recalls Peter’s youth with imperfect verbs inside ὅτε. The main verb is λέγω, and the reader says I say. The clause about wanting is inside ὅπου.',
        lines: [
          { form: 'ἀμὴν ἀμὴν λέγω σοι ὅτε ἦς νεώτερος ἐζώννυες σεαυτὸν καὶ περιεπάτεις ὅπου ἤθελες', sound: 'a-MAYN a-MAYN LE-go SOY HO-te AYS ne-O-te-ros e-DZON-noo-es se-ow-TON kahee pe-ree-e-PA-tice HO-poo AY-the-les', gloss: 'Truly, truly, I say to you, when you were young, you used to dress yourself and walk wherever you wanted', note: 'λέγω is the main verb. ἦς, ἐζώννυες, and περιεπάτεις are imperfect inside ὅτε. ἤθελες is inside ὅπου.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Another will dress you',
        body: 'Jesus turns to Peter’s old age. The future verbs ἐκτενεῖς, ζώσει, and οἴσει are main verbs, and the reader says will stretch out, will dress, and will carry. θέλεις is inside ὅπου and is not the main verb.',
        lines: [
          { form: 'ὅταν δὲ γηράσῃς ἐκτενεῖς τὰς χεῖράς σου καὶ ἄλλος σε ζώσει καὶ οἴσει ὅπου οὐ θέλεις', sound: 'HO-tan DE ghay-RA-sace ek-te-NICE TAS KHEE-ras SOO kahee AL-los SE DZO-see kahee OY-see HO-poo OO THE-lice', gloss: 'but when you are old, you will stretch out your hands, and another will dress you and carry you where you do not want to go', note: 'γηράσῃς is inside ὅταν. ἐκτενεῖς, ζώσει, and οἴσει are future and are main verbs. θέλεις is inside ὅπου.', href: '/lexicon/G2224' },
        ],
      },
      {
        title: 'Follow me',
        body: 'The narrator explains that Jesus said this to show by what kind of death Peter would glorify God. Then Jesus gives a present imperative, ἀκολούθει, and the reader says follow.',
        lines: [
          { form: 'τοῦτο δὲ εἶπεν σημαίνων ποίῳ θανάτῳ δοξάσει τὸν θεόν καὶ τοῦτο εἰπὼν λέγει αὐτῷ ἀκολούθει μοι', sound: 'TOO-to DE EE-pen say-MAHEE-non POY-o tha-NA-to do-XA-see TON the-ON kahee TOO-to ee-PON LE-ghee ow-TO a-ko-LOO-thee MOY', gloss: 'This he said to show by what kind of death he was to glorify God. And after saying this he said to him, Follow me', note: 'εἶπεν is the main verb. σημαίνων is a participle. δοξάσει is future. εἰπών is a participle. λέγει is present. The reader says said. ἀκολούθει is a present imperative. μοι is dative.', href: '/lexicon/G190' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:18, what kind of verbs are ζώσει and οἴσει, and what do they mean?', answer: 'They are future: will dress and will carry.' },
      { prompt: 'In John 21:18, where does θέλεις stand, and is it the main verb?', answer: 'It stands inside ὅπου and is not the main verb.' },
      { prompt: 'In John 21:19, what kind of imperative is ἀκολούθει?', answer: 'It is a present imperative.' },
    ],
  }
}

function ifItIsMyWill(): CourseLesson {
  return {
    slug: 'if-it-is-my-will',
    title: 'If it is my will',
    aim: 'To hear Jesus correct a saying about the beloved disciple with an infinitive after θέλω inside ἐάν.',
    practices: ['Read John 21:22 aloud and name the infinitive after θέλω.', 'Read John 21:23 aloud and point to the present verb inside ὅτι.'],
    passage: { reference: 'John 21:20–23', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'If I will that he remain',
        body: 'μένειν is an infinitive after θέλω, and θέλω stands inside ἐάν. ἀποθνήσκει is present. The reader says was not to die.',
      },
    ],
    steps: [
      {
        title: 'The disciple whom Jesus loved',
        body: 'Peter sees the disciple whom Jesus loved following. The main verb βλέπει is present, and the reader says saw. The clauses about leaning back and speaking are inside the relative ὃς.',
        lines: [
          { form: 'Ἐπιστραφεὶς ὁ Πέτρος βλέπει τὸν μαθητὴν ὃν ἠγάπα ὁ Ἰησοῦς ἀκολουθοῦντα ὃς καὶ ἀνέπεσεν ἐν τῷ δείπνῳ ἐπὶ τὸ στῆθος αὐτοῦ καὶ εἶπεν κύριε τίς ἐστιν ὁ παραδιδούς σε;', sound: 'e-pee-stra-FICE HO PET-ros BLE-pee TON ma-thay-TAYN HON ay-GA-pa HO ee-ay-SOOS a-ko-loo-THOON-ta HOS kahee a-NE-pe-sen EN TO DIP-no e-PEE TO STAY-thos ow-TOO kahee EE-pen KOO-ree-e TIS E-stin HO pa-ra-dee-DOOCE SE', gloss: 'Peter turned and saw the disciple whom Jesus loved following them, the one who also had leaned back against him during the supper and had said, Lord, who is it that is going to betray you?', note: 'ἐπιστραφείς is an aorist passive participle. βλέπει is present and is the main verb. The reader says saw. ἠγάπα is inside ὃν. ἀνέπεσεν and εἶπεν are inside the relative ὃς. ὁ παραδιδούς is a participle.', href: '/lexicon/G1994' },
        ],
      },
      {
        title: 'What is that to you?',
        body: 'Jesus answers Peter with a condition introduced by ἐάν. θέλω stands inside ἐάν, and μένειν is an infinitive after θέλω. The command ἀκολούθει is a present imperative.',
        lines: [
          { form: 'τοῦτον οὖν ἰδὼν ὁ Πέτρος λέγει τῷ Ἰησοῦ κύριε οὗτος δὲ τί;', sound: 'TOO-ton OON ee-DON HO PET-ros LE-ghee TO ee-ay-SOO KOO-ree-e HOO-tos DE TEE', gloss: 'When Peter saw him, he said to Jesus, Lord, what about this man?', note: 'λέγει is present. The reader says said. θέλω is inside ἐάν. μένειν is an infinitive after θέλω. ἔρχομαι is inside ἕως. ἀκολούθει is a present imperative.', href: '/lexicon/G3004' },
          { form: 'λέγει αὐτῷ ὁ Ἰησοῦς ἐὰν αὐτὸν θέλω μένειν ἕως ἔρχομαι τί πρὸς σέ; σύ μοι ἀκολούθει', sound: 'LE-ghee ow-TO HO ee-ay-SOOS e-AN ow-TON THE-lo ME-nin HE-os ER-kho-mahee TEE PROS SE SOO MOY a-ko-LOO-thee', gloss: 'Jesus said to him, If it is my will that he remain until I come, what is that to you? You follow me!', note: 'λέγει is present. The reader says said. θέλω is inside ἐάν. μένειν is an infinitive after θέλω. ἔρχομαι is inside ἕως. ἀκολούθει is a present imperative.', href: '/lexicon/G2309' },
        ],
      },
      {
        title: 'The saying spread abroad',
        body: 'The saying went out among the brothers that this disciple was not to die. The main verb is ἐξῆλθεν, and ἀποθνήσκει is present inside ὅτι; the reader says was not to die. Jesus did not say that, but repeated the condition with θέλω inside ἐάν and the infinitive μένειν.',
        lines: [
          { form: 'Ἐξῆλθεν οὖν οὗτος ὁ λόγος εἰς τοὺς ἀδελφοὺς ὅτι ὁ μαθητὴς ἐκεῖνος οὐκ ἀποθνῄσκει', sound: 'e-XAYL-then OON HOO-tos HO LO-gos ICE TOOCE a-del-FOOCE HO-tee HO ma-thay-TACE e-KEE-nos OOK a-poth-NAY-skee', gloss: 'So the saying spread abroad among the brothers that this disciple was not to die', note: 'ἐξῆλθεν is the main verb. ἀποθνήσκει is present inside ὅτι. The reader says was not to die.', href: '/lexicon/G1831' },
          { form: 'οὐκ εἶπεν δὲ αὐτῷ ὁ Ἰησοῦς ὅτι οὐκ ἀποθνῄσκει ἀλλ᾽ ἐὰν αὐτὸν θέλω μένειν ἕως ἔρχομαι τί πρὸς σέ;', sound: 'OOK EE-pen DE ow-TO HO ee-ay-SOOS HO-tee OOK a-poth-NAY-skee ALL e-AN ow-TON THE-lo ME-nin HE-os ER-kho-mahee TEE PROS SE', gloss: 'yet Jesus did not say to him that he was not to die, but, If it is my will that he remain until I come, what is that to you?', note: 'εἶπεν is the main verb. ἀποθνήσκει is inside ὅτι. θέλω is inside ἐάν. μένειν is an infinitive. ἔρχομαι is inside ἕως.', href: '/lexicon/G2036' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:22, what is μένειν, and where does θέλω stand?', answer: 'μένειν is an infinitive after θέλω, and θέλω stands inside ἐάν.' },
      { prompt: 'In John 21:23, what kind of verb is ἀποθνήσκει, and how does the reader render it?', answer: 'It is present, and the reader says was not to die.' },
      { prompt: 'In John 21:20, which verb is the main verb, and how does the reader render it?', answer: 'βλέπει is the main verb, and the reader says saw.' },
    ],
  }
}

function theWorldCouldNotContain(): CourseLesson {
  return {
    slug: 'the-world-could-not-contain',
    title: 'The world could not contain the books',
    aim: 'To hear the Gospel’s closing testimony and its hyperbole about the many books.',
    practices: ['Read John 21:24 aloud and name the participle ὁ γράψας.', 'Read John 21:25 aloud and point to the infinitive χωρῆσαι.'],
    passage: { reference: 'John 21:24–25', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Who has written',
        body: 'ὁ γράψας is an aorist participle: who has written. χωρῆσαι is an infinitive after οἶμαι: could not contain.',
      },
    ],
    steps: [
      {
        title: 'This is the disciple',
        body: 'The narrator identifies the disciple who bears witness and who has written these things. ὁ γράψας is an aorist participle, and the reader says who has written. We know that his testimony is true.',
        lines: [
          { form: 'οὗτός ἐστιν ὁ μαθητὴς ὁ μαρτυρῶν περὶ τούτων καὶ ὁ γράψας ταῦτα καὶ οἴδαμεν ὅτι ἀληθὴς αὐτοῦ ἡ μαρτυρία ἐστίν', sound: 'HOO-tos E-stin HO ma-thay-TACE HO mar-too-RON pe-REE TOO-ton kahee HO GRA-psas TOW-ta kahee OY-da-men HO-tee a-lay-THACE ow-TOO HAY mar-too-REE-a e-STIN', gloss: 'This is the disciple who is bearing witness about these things, and who has written these things, and we know that his testimony is true', note: 'ἐστιν is the main verb of the first clause. ὁ μαρτυρῶν is a present participle. ὁ γράψας is an aorist participle. οἴδαμεν is a main verb. ἐστίν is inside ὅτι.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'Many other things',
        body: 'The narrator adds that there are many other things Jesus did. The main verb is ἔστιν, and ἐποίησεν is inside the relative ἅ.',
        lines: [
          { form: 'Ἔστιν δὲ καὶ ἄλλα πολλὰ ἃ ἐποίησεν ὁ Ἰησοῦς', sound: 'E-stin DE kahee AL-la pol-LA HA e-POY-ay-sen HO ee-ay-SOOS', gloss: 'Now there are also many other things that Jesus did', note: 'ἔστιν is a main verb. ἐποίησεν is inside the relative ἅ.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'The world could not contain',
        body: 'The narrator supposes that the world itself could not contain the books. οἶμαι is a main verb, and χωρῆσαι is an infinitive after οἶμαι. The books are described with a present participle, which the reader renders that would be written.',
        lines: [
          { form: 'ἅτινα ἐὰν γράφηται καθ᾽ ἕν οὐδ᾽ αὐτὸν οἶμαι τὸν κόσμον χωρῆσαι τὰ γραφόμενα βιβλία', sound: 'HA-tee-na e-AN GRA-fay-tahee KATH HEN OOD ow-TON OY-mahee TON KOS-mon kho-RAY-sahee TA gra-FO-me-na bee-BLEE-a', gloss: 'Were every one of them to be written, I suppose that the world itself could not contain the books that would be written', note: 'γράφηται is inside ἐάν. οἶμαι is a main verb. χωρῆσαι is an infinitive after οἶμαι. τὰ γραφόμενα is a present participle. The reader says that would be written.', href: '/lexicon/G3633' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 21:24, what kind of participle is ὁ γράψας, and how does the reader render it?', answer: 'It is an aorist participle, and the reader says who has written.' },
      { prompt: 'In John 21:25, what is χωρῆσαι, and after which verb does it stand?', answer: 'It is an infinitive after οἶμαι, meaning could not contain.' },
      { prompt: 'In John 21:25, what kind of participle is τὰ γραφόμενα, and how does the reader render it?', answer: 'It is a present participle, and the reader says that would be written.' },
    ],
  }
}

export const johnEndLessons: CourseLesson[] = [
  trueVine(),
  thrownAway(),
  abideInMyLove(),
  iChoseYou(),
  ifTheWorldHates(),
  youAlsoBearWitness(),
  theHourIsComing(),
  ifIDoNotGo(),
  heWillConvict(),
  heWillGuideYou(),
  aLittleWhile(),
  sorrowToJoy(),
  inFigures(),
  iHaveOvercome(),
  beforeTheWorld(),
  theyHaveKept(),
  keepThemInYourName(),
  notOfTheWorld(),
  sanctifyThem(),
  thatTheyMayBeOne(),
  whereIAm(),
  acrossTheBrook(),
  iAmHe(),
  theCupHeGave(),
  peterAtTheDoor(),
  thoseWhoHaveHeard(),
  peterDeniedAgain(),
  soTheyWouldNotBeDefiled(),
  myKingdom(),
  whatIsTruth(),
  crownOfThorns(),
  noAuthority(),
  beholdYourKing(),
  whatIHaveWritten(),
  letUsNotTear(),
  itIsFinished(),
  bloodAndWater(),
  notABone(),
  aNewTomb(),
  theStoneTakenAway(),
  theLinenCloths(),
  heSawAndBelieved(),
  rabboni(),
  doNotCling(),
  receiveTheSpirit(),
  unlessISee(),
  myLordAndMyGod(),
  theseAreWritten(),
  iAmGoingFishing(),
  itIsTheLord(),
  comeAndHaveBreakfast(),
  feedMySheep(),
  whenYouAreOld(),
  ifItIsMyWill(),
  theWorldCouldNotContain(),
]
