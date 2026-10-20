import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('James')}&chapter=${chapter}&translation=ESV`
}

function workbench(spec: {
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
    stageId: 'workbench',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const greekWorkbenchLessons: CourseLesson[] = [
  workbench({
    slug: 'wb-james-servant',
    title: 'James, a servant',
    aim: 'Name the subject in James 1:1 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:1',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:1 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:1',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'Ἰάκωβος θεοῦ καὶ κυρίου Ἰησοῦ Χριστοῦ δοῦλος ταῖς δώδεκα φυλαῖς ταῖς ἐν τῇ διασπορᾷ χαίρειν.¶',
            sound: 'ee-AH-ko-bos the-OO kye ku-REE-oo ee-ay-SOO khris-TOO DOO-los tais DO-de-ka fu-LAIS tais en tay di-as-po-RA KHAI-rayn',
            gloss: 'A greeting from James, servant of God and of the Lord Jesus Christ, for the twelve tribes living away from home.',
            note: 'Upsilon is the French u. The iota under τῇ and under the alpha of διασπορᾷ is silent.',
            href: '/lexicon/G2385',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'Ἰάκωβος is the subject. δοῦλος tells what he is. Both are nominative. θεοῦ and κυρίου are genitive. χαίρειν is an infinitive, not a finite verb. The grave on καὶ is an acute that softened because κυρίου follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-all-joy',
    title: 'All joy',
    aim: 'Name the main verb in James 1:2 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:2',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:2 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:2',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'Πᾶσαν χαρὰν ἡγήσασθε ἀδελφοί μου ὅταν πειρασμοῖς περιπέσητε ποικίλοις',
            sound: 'PA-san kha-RAN hay-GAY-sas-the a-del-FOI moo HO-tan pi-ras-MOIS pe-ri-PE-say-te poi-KI-lois',
            gloss: 'All joy, brothers, when trials of many kinds close in.',
            href: '/lexicon/G2233',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἡγήσασθε is the main verb. περιπέσητε sits inside ὅταν, so it is not the main verb.' },
    ],
  }),
  workbench({
    slug: 'wb-james-perfect-work',
    title: 'A perfect work',
    aim: 'Name the main verb in James 1:4 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:4',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:4 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:4',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'ἡ δὲ ὑπομονὴ ἔργον τέλειον ἐχέτω ἵνα ἦτε τέλειοι καὶ ὁλόκληροι ἐν μηδενὶ λειπόμενοι',
            sound: 'hay de hu-po-mo-NAY ER-gon TE-lay-on e-KHE-to HI-na AY-te TE-lay-oi kye ho-LO-klay-roi en may-de-NEE lay-PO-me-noi',
            gloss: 'Endurance is to hold a finished work, in order that you may be finished and entire, with nothing missing.',
            note: 'Upsilon is the French u.',
            href: '/lexicon/G2192',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἐχέτω is the main verb. ἦτε sits inside ἵνα, in order that you may be complete, so ἦτε is not the main verb. λειπόμενοι is a participle. The grave on ὑπομονὴ is an acute that softened because ἔργον follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-lacks-wisdom',
    title: 'If anyone lacks',
    aim: 'Name the case of one noun in James 1:5 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:5',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:5 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:5',
        body: 'Say the line. What case is σοφίας?',
        lines: [
          {
            form: 'εἰ δέ τις ὑμῶν λείπεται σοφίας αἰτείτω παρὰ τοῦ διδόντος θεοῦ πᾶσιν ἁπλῶς καὶ μὴ ὀνειδίζοντος καὶ δοθήσεται αὐτῷ',
            sound: 'ay de tis hu-MOHN LAY-pe-tai so-FEE-as ai-TAY-to pa-RA too di-DON-tos the-OO PA-sin ha-PLOHS kye may o-nay-DI-zon-tos kye do-THAY-se-tai ow-TOH',
            gloss: 'Should one of you be short of wisdom, he is to ask the giving God, who gives to everyone with an open hand and finds no fault, and the gift will come to him.',
            href: '/lexicon/G4678',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is σοφίας?', answer: 'σοφίας is genitive. It names what is lacking with λείπεται.' },
    ],
  }),
  workbench({
    slug: 'wb-james-blessed-man',
    title: 'A blessed man',
    aim: 'Name the main verb in James 1:12 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:12',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:12 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:12',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'μακάριος ἀνὴρ ὃς ὑπομένει πειρασμόν ὅτι δόκιμος γενόμενος λήμψεται τὸν στέφανον τῆς ζωῆς ὃν ἐπηγγείλατο τοῖς ἀγαπῶσιν αὐτόν.¶',
            sound: 'ma-KA-ri-os a-NAYR hos hu-po-ME-nay pi-ras-MON HO-ti DO-ki-mos ge-NO-me-nos LAYM-pse-tai ton STE-fa-non tays zo-AYS hon e-payn-GAY-la-to toys a-ga-PO-sin ow-TON',
            gloss: 'Blessed the man who endures a trial: once approved, he will receive the crown of life which he promised to those who love him.',
            note: 'Upsilon is the French u.',
            href: '/lexicon/G3107',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'This blessing has no finite main verb. ὑπομένει sits inside the relative ὃς. λήμψεται sits inside ὅτι. ἐπηγγείλατο sits inside the relative ὃν. γενόμενος is a participle.' },
    ],
  }),
  workbench({
    slug: 'wb-james-let-no-one-say',
    title: 'Let no one say',
    aim: 'Name the main verb in James 1:13 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:13',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:13 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:13',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'Μηδεὶς πειραζόμενος λεγέτω ὅτι ἀπὸ θεοῦ πειράζομαι',
            sound: 'may-DAYS pi-ra-ZO-me-nos le-GE-to HO-ti a-PO the-OO pi-RA-zo-mai',
            gloss: 'Let no one who is being tried say that he is being tried from God.',
            href: '/lexicon/G3004',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'λεγέτω is the main verb. πειράζομαι sits inside ὅτι, so it is not the main verb. πειραζόμενος is a participle.' },
    ],
  }),
  workbench({
    slug: 'wb-james-good-gift',
    title: 'Every good gift',
    aim: 'Name the main verb in James 1:17 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:17',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:17 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:17',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'πᾶσα δόσις ἀγαθὴ καὶ πᾶν δώρημα τέλειον ἄνωθέν ἐστιν καταβαῖνον ἀπὸ τοῦ πατρὸς τῶν φώτων παρ᾽ ᾧ οὐκ ἔνι παραλλαγὴ ἢ τροπῆς ἀποσκίασμα',
            sound: 'PA-sa DO-sis a-ga-THAY kye pan DO-ray-ma TE-lay-on HA-no-then es-TIN ka-ta-BAI-non a-PO too pa-TROS tohn FOH-tohn par hoh ook E-ni pa-ral-la-GAY ay tro-PAYS a-po-SKEE-as-ma',
            gloss: 'Every good giving, and every gift that is complete, comes down from above, from the Father of the lights, and beside him there is no shifting or a shade cast by turning.',
            note: 'The iota under ᾧ is silent.',
            href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἐστιν is the main verb. ἔνι sits inside the relative ᾧ, so it is not the main verb. καταβαῖνον is a participle. The grave on ἀγαθὴ is an acute that softened because καὶ follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-doers',
    title: 'Doers of the word',
    aim: 'Name the main verb in James 1:22 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 1:22',
    chapter: 1,
    noteTitle: 'The answer stays hidden',
    note: 'James 1:22 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 1:22',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'Γίνεσθε δὲ ποιηταὶ λόγου καὶ μὴ μόνον ἀκροαταὶ παραλογιζόμενοι ἑαυτούς',
            sound: 'GI-nes-the de poi-ay-TAI LO-goo kye may MO-non a-kro-a-TAI pa-ra-lo-gi-ZO-me-noi he-ow-TOOS',
            gloss: 'Become people who do the word, not people who only hear it and mislead themselves.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'Γίνεσθε is the main verb. παραλογιζόμενοι is a participle. Machen parses Γίνεσθε as the present middle imperative of γίνομαι.' },
    ],
  }),
  workbench({
    slug: 'wb-james-the-faith',
    title: 'Faith with partiality',
    aim: 'Name the article with one noun in James 2:1 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:1',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:1 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:1',
        body: 'Say the line. Which article stands with πίστιν?',
        lines: [
          {
            form: 'Ἀδελφοί μου μὴ ἐν προσωπολημψίαις ἔχετε τὴν πίστιν τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ τῆς δόξης',
            sound: 'a-del-FOI moo may en pro-so-po-laym-PSEE-ais E-khe-te tayn PIS-tin too ku-REE-oo hay-MOHN ee-ay-SOO khris-TOO tays DOX-ays',
            gloss: 'My brothers, do not in partiality hold the faith of our Lord Jesus Christ, the Lord of glory.',
            note: 'Upsilon is the French u.',
            href: '/lexicon/G4102',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which article stands with πίστιν?', answer: 'τὴν stands with πίστιν. τοῦ stands with κυρίου, and τῆς stands with δόξης. Smyth: the article agrees with its noun in gender, number, and case.' },
    ],
  }),
  workbench({
    slug: 'wb-james-god-chose',
    title: 'The poor in the world',
    aim: 'Name the subject in James 2:5 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:5',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:5 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:5',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'οὐχ ὁ θεὸς ἐξελέξατο τοὺς πτωχοὺς τῷ κόσμῳ πλουσίους ἐν πίστει καὶ κληρονόμους τῆς βασιλείας ἧς ἐπηγγείλατο τοῖς ἀγαπῶσιν αὐτόν;',
            sound: 'ookh ho the-OS ex-e-LEX-a-to toos pto-KHOOS toh KOS-moh ploo-SEE-oos en PIS-tay kye klay-ro-NO-moos tays ba-si-LAY-as hays e-payn-GAY-la-to toys a-ga-PO-sin ow-TON',
            gloss: 'A choosing of those who are poor in the world, so that they are rich in faith and heirs of the kingdom promised to those who love him.',
            href: '/lexicon/G2316',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'θεὸς is the subject, with the article ὁ. πτωχοὺς is the object. ἐπηγγείλατο sits inside the relative ἧς. The grave on θεὸς is an acute that softened because ἐξελέξατο follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-royal-law',
    title: 'The royal law',
    aim: 'Name the main verb in James 2:8 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:8',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:8 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:8',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'εἰ μέντοι νόμον τελεῖτε βασιλικὸν κατὰ τὴν γραφήν ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν καλῶς ποιεῖτε',
            sound: 'ay MEN-toi NO-mon te-LAY-te ba-si-li-KON ka-TA tayn gra-FAYN a-ga-PAY-says ton play-SEE-on soo hohs se-ow-TON ka-LOHS poi-AY-te',
            gloss: 'Carry the royal law through, the one in the writing: love the person next to you as you love yourself. That is a fine way to act.',
            href: '/lexicon/G4160',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ποιεῖτε is the main verb of the conclusion. τελεῖτε is the verb of the εἰ clause. ἀγαπήσεις is the wording of the scripture, not the main verb of the sentence.' },
    ],
  }),
  workbench({
    slug: 'wb-james-can-faith-save',
    title: 'What does it profit',
    aim: 'Name the main verb of the second question in James 2:14 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:14',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:14 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:14',
        body: 'Say the line. What is the main verb of the second question?',
        lines: [
          {
            form: 'Τί τὸ ὄφελος ἀδελφοί μου ἐὰν πίστιν λέγῃ τις ἔχειν ἔργα δὲ μὴ ἔχῃ; μὴ δύναται ἡ πίστις σῶσαι αὐτόν;',
            sound: 'tee to O-fe-los a-del-FOI moo e-AN PIS-tin LE-gay tis E-khayn ER-ga de may E-kay may DU-na-tai hay PIS-tis SO-sai ow-TON',
            gloss: 'What is the profit, my brothers, if someone says he has faith but does not have works? Is the faith able to save him?',
            note: 'The iota under λέγῃ and ἔχῃ is silent. Upsilon in δύναται is the French u.',
            href: '/lexicon/G1410',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the second question?', answer: 'δύναται is the main verb of the second question. σῶσαι is an infinitive, and πίστις is its subject. In the first question there is no finite verb: λέγῃ and ἔχῃ sit inside ἐὰν, and ἔχειν is an infinitive.' },
    ],
  }),
  workbench({
    slug: 'wb-james-you-believe',
    title: 'You believe',
    aim: 'Name the main verb in James 2:19 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:19',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:19 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:19',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'σὺ πιστεύεις ὅτι εἷς ἐστιν ὁ θεός',
            sound: 'su pis-TEU-ays HO-ti hays es-TIN ho the-OS',
            gloss: 'You believe that God is one.',
            note: 'Upsilon in σὺ is the French u.',
            href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'πιστεύεις is the main verb. ἐστιν sits inside ὅτι, so it is not the main verb. Abbott-Smith glosses πιστεύω as to believe.' },
    ],
  }),
  workbench({
    slug: 'wb-james-scripture-filled',
    title: 'The scripture and Abraham',
    aim: 'Name the subject of the opening clause in James 2:23 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:23',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:23 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:23',
        body: 'Say the line. Which noun is the subject of the opening clause?',
        lines: [
          {
            form: 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα ἐπίστευσεν δὲ Ἀβραὰμ τῷ θεῷ καὶ ἐλογίσθη αὐτῷ εἰς δικαιοσύνην καὶ φίλος θεοῦ ἐκλήθη',
            sound: 'kye e-play-RO-thay hay gra-FAY hay LE-goo-sa e-PIS-teus-en de a-bra-AM toh the-OH kye e-lo-GIS-thay ow-TOH ays di-kai-o-SU-nayn kye FEE-los the-OO ek-LAY-thay',
            gloss: 'The writing came to its fullness, the writing that speaks of Abraham trusting God, of righteousness reckoned to him, and of his being called God’s friend.',
            note: 'Upsilon in δικαιοσύνην is the French u.',
            href: '/lexicon/G1124',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject of the opening clause?', answer: 'γραφὴ is the subject of the opening clause, with the article ἡ. ἡ stands with the participle λέγουσα. Ἀβραὰμ is a subject inside the quotation. The grave on γραφὴ is an acute that softened because ἡ follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-body-spirit',
    title: 'The body without the spirit',
    aim: 'Name the subject in James 2:26 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 2:26',
    chapter: 2,
    noteTitle: 'The answer stays hidden',
    note: 'James 2:26 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 2:26',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'ὥσπερ γὰρ τὸ σῶμα χωρὶς πνεύματος νεκρόν ἐστιν',
            sound: 'HOHS-per gar to SO-ma kho-REES PNEU-ma-tos ne-KRON es-TIN',
            gloss: 'For just as the body without the spirit is dead.',
            href: '/lexicon/G4983',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'σῶμα is the subject, with the article τὸ. νεκρόν is the complement. πνεύματος is genitive after χωρὶς.' },
    ],
  }),
  workbench({
    slug: 'wb-james-not-many-teachers',
    title: 'Not many teachers',
    aim: 'Name the main verb in James 3:1 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:1',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:1 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:1',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'Μὴ πολλοὶ διδάσκαλοι γίνεσθε ἀδελφοί μου εἰδότες ὅτι μεῖζον κρίμα λημψόμεθα',
            sound: 'may pol-LOI di-DAS-ka-loi GI-nes-the a-del-FOI moo ay-DO-tes HO-ti MAY-zon KREE-ma laym-PSO-me-tha',
            gloss: 'Do not many of you become teachers, my brothers, knowing that we shall receive a greater judgment.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'γίνεσθε is the main verb. λημψόμεθα sits inside ὅτι, so it is not the main verb. εἰδότες is a participle.' },
    ],
  }),
  workbench({
    slug: 'wb-james-small-member',
    title: 'The tongue, a small member',
    aim: 'Name the subject in James 3:5 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:5',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:5 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:5',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'Οὕτως καὶ ἡ γλῶσσα μικρὸν μέλος ἐστὶν',
            sound: 'HOO-tohs kye hay GLOHS-sa mi-KRON ME-los es-TIN',
            gloss: 'So also the tongue is a small member.',
            href: '/lexicon/G1100',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'γλῶσσα is the subject, with the article ἡ. μέλος is the complement. The grave on ἐστὶν is an acute that softened because another word follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-no-one-tames',
    title: 'No one tames the tongue',
    aim: 'Name the case of one noun in James 3:8 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:8',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:8 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:8',
        body: 'Say the line. What case is ἀνθρώπων?',
        lines: [
          {
            form: 'τὴν δὲ γλῶσσαν οὐδεὶς δαμάσαι δύναται ἀνθρώπων',
            sound: 'tayn de GLOHS-san oo-DAYS da-MA-sai DU-na-tai an-THROH-pohn',
            gloss: 'But the tongue no one is able to tame.',
            note: 'Upsilon in δύναται is the French u.',
            href: '/lexicon/G444',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ἀνθρώπων?', answer: 'ἀνθρώπων is genitive plural with οὐδεὶς: no one among human beings. γλῶσσαν is accusative, the object of the infinitive δαμάσαι. δύναται is the main verb. Thayer glosses ἄνθρωπος as a human being.' },
    ],
  }),
  workbench({
    slug: 'wb-james-a-spring',
    title: 'Does a spring pour',
    aim: 'Name the subject in James 3:11 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:11',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:11 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:11',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'μήτι ἡ πηγὴ ἐκ τῆς αὐτῆς ὀπῆς βρύει τὸ γλυκὺ καὶ τὸ πικρόν;',
            sound: 'MAY-ti hay pay-GAY ek tays ow-TAYS o-PAYS BRU-ay to glu-KU kye to pi-KRON',
            gloss: 'Does a spring from the same opening pour the sweet and the bitter?',
            note: 'Upsilon in βρύει and γλυκὺ is the French u.',
            href: '/lexicon/G4077',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'πηγὴ is the subject, with the article ἡ. γλυκὺ and πικρόν are what it pours out. The grave on πηγὴ is an acute that softened because ἐκ follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-this-wisdom',
    title: 'This is not the wisdom',
    aim: 'Name the article with one noun in James 3:15 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:15',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:15 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:15',
        body: 'Say the line. Which article stands with σοφία?',
        lines: [
          {
            form: 'οὐκ ἔστιν αὕτη ἡ σοφία ἄνωθεν κατερχομένη ἀλλ᾽ ἐπίγειος ψυχικὴ δαιμονιώδης',
            sound: 'ook ES-tin HOW-tay hay so-FEE-a HA-no-then kat-er-kho-ME-nay all e-PI-gay-os psu-khi-KAY dai-mo-nee-OH-days',
            gloss: 'This wisdom is not coming down from above, but is earthly, natural, demonic.',
            note: 'Upsilon in ψυχικὴ is the French u.',
            href: '/lexicon/G4678',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which article stands with σοφία?', answer: 'ἡ stands with σοφία. αὕτη stands in that same phrase. ἔστιν is the verb.' },
    ],
  }),
  workbench({
    slug: 'wb-james-wisdom-above',
    title: 'The wisdom from above',
    aim: 'Name the subject in James 3:17 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 3:17',
    chapter: 3,
    noteTitle: 'The answer stays hidden',
    note: 'James 3:17 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 3:17',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'Ἡ δὲ ἄνωθεν σοφία πρῶτον μὲν ἁγνή ἐστιν ἔπειτα εἰρηνική ἐπιεικής εὐπειθής μεστὴ ἐλέους καὶ καρπῶν ἀγαθῶν ἀδιάκριτος ἀνυπόκριτος',
            sound: 'hay de HA-no-then so-FEE-a PRO-ton men ha-GNAY es-TIN E-pay-ta ay-ray-ni-KAY e-pi-ay-KAYS eu-pay-THAYS mes-TAY e-LE-oos kye kar-POHN a-ga-THOHN a-di-A-kri-tos a-nu-PO-kri-tos',
            gloss: 'The wisdom that comes from above starts out clean, then peaceable, yielding, ready to be persuaded, full of mercy and of good fruit, not divided, not playing a part.',
            note: 'Upsilon in ἀνυπόκριτος is the French u.',
            href: '/lexicon/G4678',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'σοφία is the subject, with the article Ἡ. ἁγνή is the complement of ἐστιν. μεστὴ takes ἐλέους and καρπῶν in the genitive, and those are not the subject.' },
    ],
  }),
  workbench({
    slug: 'wb-james-wars',
    title: 'From where come wars',
    aim: 'Name the main verb in James 4:1 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:1',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:1 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:1',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'Πόθεν πόλεμοι καὶ πόθεν μάχαι ἐν ὑμῖν; οὐκ ἐντεῦθεν ἐκ τῶν ἡδονῶν ὑμῶν τῶν στρατευομένων ἐν τοῖς μέλεσιν ὑμῶν;',
            sound: 'PO-then PO-le-moi kye PO-then MA-khai en hu-MIN ook en-TEU-then ek tohn hay-do-NOHN hu-MOHN tohn stra-teu-o-ME-nohn en toys ME-le-sin hu-MOHN',
            gloss: 'From where, wars, and from where, fights among you? From here, from your pleasures that campaign in your members?',
            note: 'Upsilon is the French u.',
            href: '/lexicon/G4171',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'There is no finite verb. πόλεμοι and μάχαι are the nouns of a verbless question. στρατευομένων is a participle.' },
    ],
  }),
  workbench({
    slug: 'wb-james-you-ask',
    title: 'You ask and do not receive',
    aim: 'Name the main verb in James 4:3 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:3',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:3 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:3',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'αἰτεῖτε καὶ οὐ λαμβάνετε διότι κακῶς αἰτεῖσθε ἵνα ἐν ταῖς ἡδοναῖς ὑμῶν δαπανήσητε',
            sound: 'ai-TAY-te kye oo lam-BA-ne-te di-O-ti ka-KOHS ai-TAYS-the HI-na en tais hay-do-NAIS hu-MOHN da-pa-NAY-say-te',
            gloss: 'You ask and do not receive, because you ask badly, in order that you may spend it in your pleasures.',
            href: '/lexicon/G154',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'αἰτεῖτε and λαμβάνετε are the main verbs of the opening, and αἰτεῖσθε is the verb after διότι. δαπανήσητε sits inside ἵνα, in order that you may spend them, so δαπανήσητε is not the main verb. Burton calls that ἵνα purpose.' },
    ],
  }),
  workbench({
    slug: 'wb-james-friend-world',
    title: 'A friend of the world',
    aim: 'Name the main verb in James 4:4 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:4',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:4 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:4',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'ὃς ἐὰν οὖν βουληθῇ φίλος εἶναι τοῦ κόσμου ἐχθρὸς τοῦ θεοῦ καθίσταται',
            sound: 'hos e-AN oon boo-lay-THAY FEE-los AY-nai too KOS-moo ekh-THROS too the-OO ka-THIS-ta-tai',
            gloss: 'Whoever therefore wishes to be a friend of the world is made an enemy of God.',
            note: 'The iota under βουληθῇ is silent.',
            href: '/lexicon/G2525',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'καθίσταται is the main verb. βουληθῇ sits inside ὃς ἐὰν, so it is not the main verb. εἶναι is an infinitive. ἐχθρὸς is the complement.' },
    ],
  }),
  workbench({
    slug: 'wb-james-submit',
    title: 'Submit, then resist',
    aim: 'Name the article with one noun in James 4:7 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:7',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:7 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:7',
        body: 'Say the line. Which article stands with θεῷ?',
        lines: [
          {
            form: 'ὑποτάγητε οὖν τῷ θεῷ ἀντίστητε δὲ τῷ διαβόλῳ καὶ φεύξεται ἀφ᾽ ὑμῶν',
            sound: 'hu-po-TA-gay-te oon toh the-OH an-TIS-tay-te de toh di-a-BO-loh kye FEUK-se-tai af hu-MOHN',
            gloss: 'Place yourselves under God. Stand against the devil, and he will run from you.',
            note: 'Upsilon is the French u.',
            href: '/lexicon/G2316',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which article stands with θεῷ?', answer: 'The article with θεῷ is the first τῷ. The second τῷ stands with διαβόλῳ.' },
    ],
  }),
  workbench({
    slug: 'wb-james-one-lawgiver',
    title: 'Lawgiver and judge',
    aim: 'Name the subject in James 4:12 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:12',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:12 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:12',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'εἷς ἐστιν ὁ νομοθέτης καὶ κριτὴς ὁ δυνάμενος σῶσαι καὶ ἀπολέσαι',
            sound: 'hays es-TIN ho no-mo-THE-tays kye kri-TAYS ho du-NA-me-nos SO-sai kye a-po-LE-sai',
            gloss: 'One is the lawgiver and judge, the one who is able to save and to destroy.',
            note: 'Upsilon in δυνάμενος is the French u.',
            href: '/lexicon/G3550',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'νομοθέτης is the subject, with the article ὁ. κριτὴς is joined to it. εἷς is the complement. The second ὁ introduces the participle δυνάμενος. Robertson takes the articular noun as the subject when the complement has no article. The grave on κριτὴς is an acute that softened because ὁ follows.' },
    ],
  }),
  workbench({
    slug: 'wb-james-who-knows',
    title: 'The one who knows the good',
    aim: 'Name the subject in James 4:17 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 4:17',
    chapter: 4,
    noteTitle: 'The answer stays hidden',
    note: 'James 4:17 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 4:17',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'εἰδότι οὖν καλὸν ποιεῖν καὶ μὴ ποιοῦντι ἁμαρτία αὐτῷ ἐστιν.¶',
            sound: 'ay-DO-ti oon ka-LON poi-AYN kye may poi-OON-ti ha-mar-TEE-a ow-TOH es-TIN',
            gloss: 'To the one who knows to do good and does not do it, it is sin.',
            href: '/lexicon/G266',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'ἁμαρτία is the subject. ἐστιν is the verb. εἰδότι and ποιοῦντι are participles, not the subject. ποιεῖν is an infinitive.' },
    ],
  }),
  workbench({
    slug: 'wb-james-wage-cries',
    title: 'The wage that was kept back',
    aim: 'Name the subject in James 5:4 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:4',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:4 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:4',
        body: 'Say the line. Which noun is the subject?',
        lines: [
          {
            form: 'ἰδοὺ ὁ μισθὸς τῶν ἐργατῶν τῶν ἀμησάντων τὰς χώρας ὑμῶν ὁ ἀπεστερημένος ἀφ᾽ ὑμῶν κράζει',
            sound: 'i-DOO ho mis-THOS tohn er-ga-TOHN tohn a-may-SAN-tohn tas KHO-ras hu-MOHN ho a-pe-ste-ray-ME-nos af hu-MOHN KRA-zay',
            gloss: 'Behold, the wage of the workers who mowed your fields, the wage kept back by you, cries out.',
            href: '/lexicon/G3408',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject?', answer: 'μισθὸς is the subject, with the article ὁ. κράζει is the verb. The second ὁ stands with the participle ἀπεστερημένος, which describes the wage. ἐργατῶν is genitive.' },
    ],
  }),
  workbench({
    slug: 'wb-james-be-patient',
    title: 'Be patient until the coming',
    aim: 'Name the main verb of the opening command in James 5:7 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:7',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:7 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:7',
        body: 'Say the line. What is the main verb of the opening command?',
        lines: [
          {
            form: 'Μακροθυμήσατε οὖν ἀδελφοί ἕως τῆς παρουσίας τοῦ κυρίου ἰδοὺ ὁ γεωργὸς ἐκδέχεται τὸν τίμιον καρπὸν τῆς γῆς μακροθυμῶν ἐπ᾽ αὐτῷ ἕως λάβῃ πρόϊμον καὶ ὄψιμον',
            sound: 'ma-kro-thu-MAY-sa-te oon a-del-FOI HE-ohs tays pa-roo-SEE-as too ku-REE-oo i-DOO ho ge-or-GOS ek-DE-khe-tai ton TI-mi-on kar-PON tays GAYS ma-kro-thu-MOHN ep ow-TOH HE-ohs LA-bay PRO-i-mon kye OP-si-mon',
            gloss: 'Hold on, brothers, until the Lord arrives. The farmer waits on the precious crop, patient over it until the early rain and the late rain come.',
            note: 'Upsilon is the French u. The iota under λάβῃ is silent.',
            href: '/lexicon/G3114',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the opening command?', answer: 'Μακροθυμήσατε is the main verb of the opening command. ἐκδέχεται is the verb with the farmer γεωργὸς. λάβῃ sits inside ἕως, so it is not the main verb. μακροθυμῶν is a participle.' },
    ],
  }),
  workbench({
    slug: 'wb-james-seen-the-end',
    title: 'The endurance of Job',
    aim: 'Name the main verb in James 5:11 before you show the answer.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:11',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:11 is open on the page. The question is under the line. The answer stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:11',
        body: 'Say the line. What is the main verb?',
        lines: [
          {
            form: 'ἰδοὺ μακαρίζομεν τοὺς ὑπομείναντας τὴν ὑπομονὴν Ἰὼβ ἠκούσατε καὶ τὸ τέλος κυρίου εἴδετε ὅτι πολύσπλαγχνός ἐστιν ὁ κύριος καὶ οἰκτίρμων.¶',
            sound: 'i-DOO ma-ka-RI-zo-men toos hu-po-MAY-nan-tas tayn hu-po-mo-NAYN ee-OHB ay-KOO-sa-te kye to TE-los ku-REE-oo AY-de-te HO-ti po-LU-splankh-nos es-TIN ho KU-ri-os kye oyk-TIR-mohn',
            gloss: 'We call those who held on blessed. You have heard how Job held on, and you have seen what the Lord did at the end: the Lord is full of pity and mercy.',
            note: 'Upsilon is the French u. Gamma before chi in πολύσπλαγχνός sounds ng.',
            href: '/lexicon/G3106',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'μακαρίζομεν, ἠκούσατε, and εἴδετε are the main verbs. ἐστιν sits inside ὅτι, so it is not the main verb. Machen parses ἐστιν as the present indicative of εἰμί.' },
    ],
  }),
  workbench({
    slug: 'wb-james-teach-suffering',
    title: 'Teach the suffering line',
    aim: 'Teach James 5:13 the way a Reader lesson would: say it, name the words, and stop.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:13',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:13 is open on the page. Teach it the way a Reader lesson would. The naming stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:13',
        body: 'Teach this line the way a Reader lesson would. Say it. Name the words. Stop.',
        lines: [
          {
            form: 'Κακοπαθεῖ τις ἐν ὑμῖν; προσευχέσθω εὐθυμεῖ τις; ψαλλέτω',
            sound: 'ka-ko-pa-THAY tis en hu-MIN pros-eu-KHES-tho eu-thu-MAY tis psal-LE-to',
            gloss: 'Someone among you is in trouble: that one should pray. Someone is in good spirits: that one should sing.',
            href: '/lexicon/G2553',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you teach this line?', answer: 'Say the line, name the words, and stop. Κακοπαθεῖ, is suffering; τις, anyone; ἐν, among; ὑμῖν, you; προσευχέσθω, let that one pray; εὐθυμεῖ, is cheerful; τις, anyone; ψαλλέτω, let that one sing.' },
    ],
  }),
  workbench({
    slug: 'wb-james-teach-confess',
    title: 'Teach the confession line',
    aim: 'Teach James 5:16 the way a Reader lesson would: say it, name the words, and stop.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:16',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:16 is open on the page. Teach it the way a Reader lesson would. The naming stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:16',
        body: 'Teach this line the way a Reader lesson would. Say it. Name the words. Stop.',
        lines: [
          {
            form: 'ἐξομολογεῖσθε οὖν ἀλλήλοις τὰς ἁμαρτίας καὶ εὔχεσθε ὑπὲρ ἀλλήλων ὅπως ἰαθῆτε πολὺ ἰσχύει δέησις δικαίου ἐνεργουμένη',
            sound: 'ex-o-mo-lo-GAYS-the oon al-LAY-lois tas ha-mar-TEE-as kye EU-khes-the hu-PER al-LAY-lohn HO-pos i-a-THAY-te po-LU is-KHU-ay DE-ay-sis di-KAI-oo en-er-goo-ME-nay',
            gloss: 'Confess the sins to one another and pray for one another, so that you may be healed. A righteous person\'s prayer, at work, has much power.',
            note: 'Upsilon in πολὺ and ἰσχύει is the French u.',
            href: '/lexicon/G1843',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you teach this line?', answer: 'Say the line, name the words, and stop. ἐξομολογεῖσθε, confess; οὖν, so; ἀλλήλοις, to one another; τὰς, the; ἁμαρτίας, sins; καὶ, and; εὔχεσθε, pray; ὑπὲρ, for; ἀλλήλων, one another; ὅπως, so that; ἰαθῆτε, you may be healed; πολὺ, much; ἰσχύει, has power; δέησις, a prayer; δικαίου, of a righteous person; ἐνεργουμένη, at work.' },
    ],
  }),
  workbench({
    slug: 'wb-james-teach-turns',
    title: 'Teach the closing line',
    aim: 'Teach James 5:20 the way a Reader lesson would: say it, name the words, and stop.',
    practices: ['Say the Greek line', 'Answer before you show it'],
    reference: 'James 5:20',
    chapter: 5,
    noteTitle: 'The answer stays hidden',
    note: 'James 5:20 is open on the page. Teach it the way a Reader lesson would. The naming stays hidden until you show it.',
    steps: [
      {
        title: 'James 5:20',
        body: 'Teach this line the way a Reader lesson would. Say it. Name the words. Stop.',
        lines: [
          {
            form: 'γινωσκέτω ὅτι ὁ ἐπιστρέψας ἁμαρτωλὸν ἐκ πλάνης ὁδοῦ αὐτοῦ σώσει ψυχὴν αὐτοῦ ἐκ θανάτου καὶ καλύψει πλῆθος ἁμαρτιῶν.¶',
            sound: 'gi-nos-KE-to HO-ti ho e-pi-STRE-psas ha-mar-to-LON ek PLA-nays ho-DOO ow-TOO SO-say psu-KHAYN ow-TOO ek tha-NA-too kye ka-LU-psay PLAY-thos ha-mar-tee-OHN',
            gloss: 'He should know: turning a sinner back from the path he was wandering will rescue a soul from death and hide a great number of sins.',
            note: 'Upsilon in ψυχὴν and καλύψει is the French u.',
            href: '/lexicon/G1097',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you teach this line?', answer: 'Say the line, name the words, and stop. γινωσκέτω, let him know; ὅτι, that; ὁ, the; ἐπιστρέψας, one who turns back; ἁμαρτωλὸν, a sinner; ἐκ, out of; πλάνης, the wandering; ὁδοῦ, of a way; αὐτοῦ, his; σώσει, will save; ψυχὴν, a soul; αὐτοῦ, his; ἐκ, out of; θανάτου, death; καὶ, and; καλύψει, will cover; πλῆθος, a host; ἁμαρτιῶν, of sins.' },
    ],
  }),
]
