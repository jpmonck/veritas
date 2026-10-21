import type { CourseLesson } from './types'

function read(chapter: number): string {
  return `/word/read?book=John&chapter=${chapter}&translation=VUL`
}

function heCameInOrderTo(): CourseLesson {
  return {
    slug: 'cor-he-came-in-order-to',
    title: 'He came in order to bear witness',
    aim: 'Hear a purpose ut after a verb of coming, in John 1 and again in John 12.',
    practices: ['venit and veni state the coming', 'The ut verb is subjunctive'],
    passage: { reference: 'John 1:7', href: read(1) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same purpose, later in the book',
        body: 'Allen and Greenough treat ut with the subjunctive as a purpose clause: in order that. John 1:7 has venit, he came, then ut testimonium perhiberet, that he might bear witness. John 12:46 has the same shape: veni, I came, then ut ... non maneat, that he might not remain in the darkness. The coming is indicative. The purpose is subjunctive. The Clementine line is Latin. It is a bridge across the gospel. It is not a Greek sentence.',
      },
    ],
    steps: [
      {
        title: 'John 1',
        body: 'Say the verse. Both ut clauses are purpose. The second tells the further end of the witness: that all might believe through him.',
        lines: [
          { form: 'Hic venit in testimonium ut testimonium perhiberet de lumine, ut omnes crederent per illum.', sound: 'heek VEH-neet in tehs-tee-MOH-nee-oom oot tehs-tee-MOH-nee-oom per-hee-BEH-ret deh LOO-mee-neh, oot OM-nehs kreh-DEH-rent per EEL-loom', gloss: 'This one came for witness, that he might bear witness of the light, that all might believe through him.', note: 'perhiberet and crederent are subjunctive.', href: '/lexicon/L10010' },
        ],
      },
      {
        title: 'John 12',
        body: 'The coming verb returns, and so does ut. maneat is present subjunctive. in tenebris is where the one who believes does not remain.',
        lines: [
          { form: 'Ego lux in mundum veni, ut omnis qui credit in me, in tenebris non maneat.', sound: 'EH-goh looks in MOON-doom VEH-nee, oot OM-nees kwee KREH-deet in meh, in TEH-neh-brees non MAH-neh-aht', gloss: 'I, the light, came into the world, that everyone who believes in me might not remain in the darkness.', note: 'John 12:46. veni is indicative. maneat is subjunctive.', href: '/lexicon/L10964' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the ut clauses do in John 1:7 and John 12:46?', answer: 'They give the purpose of the coming. He came in order to bear witness, and he came in order that the one who believes might not remain in the darkness.' },
      { prompt: 'What mood are perhiberet and maneat?', answer: 'Subjunctive. venit and veni, the coming verbs, are indicative.' },
    ],
  }
}

function theySentInOrderTo(): CourseLesson {
  return {
    slug: 'cor-they-sent-in-order-to',
    title: 'They sent them in order to',
    aim: 'Hear miserunt followed by a purpose ut in John 1 and again in John 7.',
    practices: ['miserunt is the sending', 'interrogarent and apprehenderent are purpose'],
    passage: { reference: 'John 1:19', href: read(1) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Officials send people for a purpose',
        body: 'In John 1:19 the Jews send priests and Levites ut interrogarent eum, that they might question him. In John 7:32 the chief priests and the Pharisees send officers ut apprehenderent eum, that they might seize him. Both sending verbs are perfect indicative. Both purpose verbs are imperfect subjunctive. Allen and Greenough treat that ut as purpose. The shape is the same. The senders and the errand change.',
      },
    ],
    steps: [
      {
        title: 'John 1',
        body: 'Say the sending. æ in Judæi is eh. Jerosolymis keeps the stress on so.',
        lines: [
          { form: 'quando miserunt Judæi ab Jerosolymis sacerdotes et Levitas ad eum ut interrogarent eum', sound: 'KWAHN-doh mee-SEH-roont yoo-DEH-ee ahb yeh-roh-SOH-lee-mees sah-cher-DOH-tehs et le-VEE-tahs ahd EH-oom oot in-ter-roh-GAH-rent EH-oom', gloss: 'when the Jews sent priests and Levites from Jerusalem to him, that they might question him', note: 'interrogarent is purpose. c before e in sacerdotes is ch.', href: '/lexicon/L14807' },
        ],
      },
      {
        title: 'John 7',
        body: 'The same miserunt ... ut returns. æ in pharisæi is eh.',
        lines: [
          { form: 'et miserunt principes et pharisæi ministros ut apprehenderent eum', sound: 'et mee-SEH-roont PREEN-chee-pehs et fah-ree-SEH-ee mee-NEES-trohs oot ahp-preh-hen-DEH-rent EH-oom', gloss: 'and the chief priests and the Pharisees sent officers, that they might seize him', note: 'John 7:32. apprehenderent is purpose. c before i in principes is ch.', href: '/lexicon/L10010' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the same shape in John 1:19 and John 7:32?', answer: 'miserunt, they sent, then ut with the subjunctive: in order to question him, and in order to seize him.' },
      { prompt: 'How do you say Judæi and pharisæi?', answer: 'yoo-DEH-ee and fah-ree-SEH-ee. æ is eh.' },
    ],
  }
}

function theSignsWhichHeDid(): CourseLesson {
  return {
    slug: 'cor-the-signs-which-he-did',
    title: 'The signs which he did',
    aim: 'Hear quæ as a neuter plural relative, with signa in John 2 and opera in John 7 and John 10.',
    practices: ['quæ agrees with a neuter plural', 'The case comes from the relative clause'],
    passage: { reference: 'John 2:23', href: read(2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'A thing, plural, and its own case',
        body: 'Allen and Greenough have the relative agree in gender and number with the word it takes, and take its case from its own clause. quæ is neuter plural. In John 2:23 it takes signa, the signs which he was doing. In John 7:3 it takes opera tua, the works which you do. In John 10:25 it takes opera again, the works which I do. quæ is accusative because faciebat, facis, and facio take an object. It does not become the masculine qui. The verse in John 2 opens Cum autem esset. Keep that autem in the verse. The relative is the pattern.',
      },
    ],
    steps: [
      {
        title: 'Signs, then works',
        body: 'Say the two earlier lines. gn in signa is ny. c before i in faciebat and facis is ch. æ in quæ is eh.',
        lines: [
          { form: 'videntes signa ejus, quæ faciebat', sound: 'vee-DEN-tehs SEE-nyah EH-yoos, kweh fah-chee-EH-baht', gloss: 'seeing his signs, which he was doing', note: 'John 2:23. quæ is neuter plural, object of faciebat.', href: '/lexicon/L10006' },
          { form: 'opera tua, quæ facis', sound: 'OH-peh-rah TOO-ah, kweh FAH-chees', gloss: 'your works, which you do', note: 'John 7:3. The brothers’ line opens Dixerunt autem.', href: '/lexicon/L10269' },
        ],
      },
      {
        title: 'John 10',
        body: 'The same quæ with opera. facio keeps ch, because c stands before i.',
        lines: [
          { form: 'opera quæ ego facio in nomine Patris mei', sound: 'OH-peh-rah kweh EH-goh FAH-chee-oh in NOH-mee-neh PAH-trees MEH-ee', gloss: 'the works which I do in the name of my Father', note: 'John 10:25. quæ is the object of facio.', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the relative quæ, and not qui, in these three lines?', answer: 'signa and opera are neuter plural. quæ agrees with them. qui would be masculine.' },
      { prompt: 'What case is quæ, and why?', answer: 'Accusative. It is the object of faciebat, of facis, and of facio. The relative takes its case from its own clause.' },
    ],
  }
}

function whomGodSent(): CourseLesson {
  return {
    slug: 'cor-whom-god-sent',
    title: 'Whom God sent',
    aim: 'Hear quem as an accusative relative in John 3, John 7, and John 12.',
    practices: ['quem is the object inside its clause', 'The word outside need not be accusative'],
    passage: { reference: 'John 3:34', href: read(3) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The object case stays inside quem',
        body: 'Allen and Greenough give the relative its case from its own clause. quem is accusative. In John 3:34 it is the object of misit: whom God sent. Keep enim. The main verb of that sentence is loquitur. In John 7:25 hic is nominative, he is, and quem is still accusative, the object of quærunt. In John 12:9 Lazarum is the object of viderent, and quem is the object of suscitavit. Three chapters, one relative case.',
      },
    ],
    steps: [
      {
        title: 'John 3 and John 7',
        body: 'Say both lines. æ in quærunt is eh. c before e in interficere is ch.',
        lines: [
          { form: 'Quem enim misit Deus, verba Dei loquitur', sound: 'kwem EH-neem MEE-seet DEH-oos, VER-bah DEH-ee LOH-kwee-toor', gloss: 'For the one whom God sent speaks the words of God', note: 'quem is accusative, object of misit.', href: '/lexicon/L0020' },
          { form: 'Nonne hic est, quem quærunt interficere?', sound: 'NON-neh heek est, kwem KWEH-roont in-ter-FEE-cheh-reh', gloss: 'Is this not the one whom they seek to kill?', note: 'John 7:25. hic is nominative. quem is accusative.', href: '/lexicon/L10006' },
        ],
      },
      {
        title: 'John 12',
        body: 'sc before i in suscitavit is sh. z in Lazarum is dz.',
        lines: [
          { form: 'sed ut Lazarum viderent, quem suscitavit a mortuis', sound: 'sed oot LAH-dzah-room VEE-deh-rent, kwem soo-shee-TAH-veet ah MOR-too-ees', gloss: 'but that they might see Lazarus, whom he raised from the dead', note: 'John 12:9. quem is the object of suscitavit.', href: '/lexicon/L16863' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is quem in John 3:34, John 7:25, and John 12:9?', answer: 'Accusative. It is the object of misit, of quærunt, and of suscitavit.' },
      { prompt: 'In John 7:25, why is hic not in the same case as quem?', answer: 'hic is nominative, with est. quem takes its case from quærunt, inside the relative clause.' },
    ],
  }
}

function iSeeThatYouAre(): CourseLesson {
  return {
    slug: 'cor-i-see-that-you-are',
    title: 'I see that you are',
    aim: 'Hear quia after a verb of seeing or knowing, with the indicative, in John 4, John 6, and John 16.',
    practices: ['quia carries what is seen or known', 'es, es, and scis are indicative'],
    passage: { reference: 'John 4:19', href: read(4) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'That, in the indicative',
        body: 'Lewis and Short record quia in the sense that, after verbs of saying and of knowing. Allen and Greenough note the indicative when the clause is given as a fact. John 4:19, video quia propheta es tu. John 6:70, cognovimus quia tu es Christus. John 16:30, scimus quia scis omnia. The person and the verb of knowing change. The shape does not: quia, then an indicative. This is a Latin way of carrying the report. It is not a Greek line.',
      },
    ],
    steps: [
      {
        title: 'John 4 and John 6',
        body: 'Say both replies. gn in cognovimus is ny. The Clementine text places the second line at John 6:70.',
        lines: [
          { form: 'Domine, video quia propheta es tu.', sound: 'DOH-mee-neh, VEE-deh-oh KWEE-ah proh-FEH-tah es too', gloss: 'Sir, I see that you are a prophet.', note: 'es is indicative, inside quia.', href: '/lexicon/L10446' },
          { form: 'et nos credidimus, et cognovimus quia tu es Christus Filius Dei.', sound: 'et nohs kreh-DEE-dee-moos, et koh-NOH-vee-moos KWEE-ah too ehs KREE-stoos FEE-lee-oos DEH-ee', gloss: 'and we have believed, and we have come to know that you are the Christ, the Son of God.', note: 'John 6:70. es is indicative. ch in Christus is k.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'John 16',
        body: 'sc before i is sh in both scimus and scis.',
        lines: [
          { form: 'nunc scimus quia scis omnia', sound: 'noonk SHEE-moos KWEE-ah shees OM-nee-ah', gloss: 'now we know that you know all things', note: 'John 16:30. Both verbs are indicative.', href: '/lexicon/L10805' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia do after video, cognovimus, and scimus?', answer: 'It gives the content: that you are a prophet, that you are the Christ, that you know all things.' },
      { prompt: 'What mood is the verb inside these quia clauses?', answer: 'Indicative. es, es, and scis. The lines state the content as fact.' },
    ],
  }
}

function iSayItThatYouMayBeSaved(): CourseLesson {
  return {
    slug: 'cor-i-say-it-that-you-may-be-saved',
    title: 'I say it that you may be saved',
    aim: 'Hear a purpose ut after a verb of speaking, in John 5, John 11, and John 14.',
    practices: ['dico and dixi are the speaking', 'sitis and credatis are purpose'],
    passage: { reference: 'John 5:34', href: read(5) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Why he speaks',
        body: 'A purpose ut tells the end of an act. In John 5:34 the act is dico: I say these things ut vos salvi sitis, that you may be saved. Keep autem. In John 11:15 the act is gaudeo, and ut credatis is the purpose of that joy for them. In John 14:29 the act is dixi, and ut ... credatis is the purpose of having said it beforehand. Three chapters. The speaking or the rejoicing is one verb. The purpose is subjunctive.',
      },
    ],
    steps: [
      {
        title: 'John 5',
        body: 'Say the whole sentence. cc before i in accipio is t-ch. Keep autem.',
        lines: [
          { form: 'Ego autem non ab homine testimonium accipio: sed hæc dico ut vos salvi sitis.', sound: 'EH-goh OW-tem non ahb HOH-mee-neh tehs-tee-MOH-nee-oom aht-CHEE-pee-oh: sed hek DEE-koh oot vohs SAHL-vee SEE-tees', gloss: 'But I do not receive witness from a human being: but I say these things that you may be saved.', note: 'sitis is subjunctive, purpose of dico.', href: '/lexicon/L10010' },
        ],
      },
      {
        title: 'John 11 and John 14',
        body: 'The purpose of the words returns. In John 14 the cum clause sits inside the purpose. The purpose verb is credatis.',
        lines: [
          { form: 'et gaudeo propter vos, ut credatis, quoniam non eram ibi, sed eamus ad eum.', sound: 'et GOW-deh-oh PROP-ter vohs, oot kreh-DAH-tees, KWOH-nee-ahm non EH-rahm EE-bee, sed eh-AH-moos ahd EH-oom', gloss: 'and I rejoice for your sake, that you may believe, since I was not there, but let us go to him.', note: 'John 11:15. credatis is purpose.', href: '/lexicon/L16033' },
          { form: 'Et nunc dixi vobis priusquam fiat: ut cum factum fuerit, credatis.', sound: 'et noonk DEEK-see VOH-bees pree-OOS-kwahm FEE-aht: oot koom FAHK-toom FOO-eh-reet, kreh-DAH-tees', gloss: 'And now I have told you before it happens, that when it has happened, you may believe.', note: 'John 14:29. credatis is the purpose of dixi.', href: '/lexicon/L10278' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the purpose ut in John 5:34, John 11:15, and John 14:29?', answer: 'That you may be saved, that you may believe, and that you may believe when it has happened. Each ut gives the end of the speaking or the rejoicing.' },
      { prompt: 'How do you say accipio?', answer: 'aht-CHEE-pee-oh. cc before i is t-ch.' },
    ],
  }
}

function theWillIsThat(): CourseLesson {
  return {
    slug: 'cor-the-will-is-that',
    title: 'The will is that',
    aim: 'Hear a content ut telling what a will or a precept is, in John 6 and again in John 15.',
    practices: ['The ut fills voluntas and præceptum', 'habeat and diligatis are subjunctive'],
    passage: { reference: 'John 6:40', href: read(6) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'What the will consists in',
        body: 'A content ut tells what a noun is, rather than the purpose of a verb of going. In John 6:40, hæc est autem voluntas, and the ut tells what that will is: that everyone who sees the Son and believes may have eternal life. Keep autem. In John 15:12, hoc est præceptum meum, and the ut tells what the precept is: that you love one another. Bennett treats this substantive ut as filling out the noun. The verb inside ut is subjunctive. g before i in diligatis is j. c before e in præceptum is ch.',
      },
    ],
    steps: [
      {
        title: 'John 6',
        body: 'Say the sentence through æternam. The qui clause names the Father. The ut is the will.',
        lines: [
          { form: 'Hæc est autem voluntas Patris mei, qui misit me: ut omnis qui videt Filium et credit in eum, habeat vitam æternam', sound: 'hek est OW-tem voh-loon-TAHS PAH-trees MEH-ee, kwee MEE-seet meh: oot OM-nees kwee VEE-det FEE-lee-oom et KREH-deet in EH-oom, HAH-beh-aht VEE-tahm eh-TER-nahm', gloss: 'And this is the will of my Father, who sent me: that everyone who sees the Son and believes in him may have eternal life', note: 'ut habeat tells what the will is. æ is eh.', href: '/lexicon/L11710' },
        ],
      },
      {
        title: 'John 15',
        body: 'The same content ut, now with præceptum.',
        lines: [
          { form: 'Hoc est præceptum meum, ut diligatis invicem, sicut dilexi vos.', sound: 'hok est preh-CHEP-toom MEH-oom, oot dee-lee-GAH-tees in-WEE-chem, SEE-koot dee-LEK-see vohs', gloss: 'This is my precept, that you love one another, as I have loved you.', note: 'John 15:12. diligatis is the content of the precept. g before i is j.', href: '/lexicon/L10913' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the ut clauses tell in John 6:40 and John 15:12?', answer: 'What the will is, and what the precept is. They are content. They are not the purpose of a verb of coming.' },
      { prompt: 'How do you say præceptum and diligatis?', answer: 'preh-CHEP-toom. c before e is ch. dee-lee-GAH-tees. g before i is j.' },
    ],
  }
}

function whoseFatherWeKnow(): CourseLesson {
  return {
    slug: 'cor-whose-father-we-know',
    title: 'Whose father we know',
    aim: 'Hear the relative take a case its own clause needs, in John 6, John 5, and John 3.',
    practices: ['cujus is genitive', 'quem is accusative and cui is dative'],
    passage: { reference: 'John 6:42', href: read(6) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Three cases, three chapters',
        body: 'The relative does not copy the case of the word it points to. Allen and Greenough put the case in the relative’s own clause. In John 6:42, hic est Jesus is nominative, and cujus is genitive: whose father and mother we know. In John 5:38, quem is accusative, the object of misit, and huic is dative with creditis. The quia there gives the reason for the clause before it. The pattern is the two cases. In John 3:26, qui is nominative with erat, and cui is dative: to whom you bore witness. cui is one syllable, kwee.',
      },
    ],
    steps: [
      {
        title: 'Genitive, then accusative',
        body: 'Say the two lines. cujus is KOO-yoos. huic is HOO-eek, a different word from cui.',
        lines: [
          { form: 'Nonne hic est Jesus filius Joseph, cujus nos novimus patrem et matrem?', sound: 'NON-neh heek est YEH-soos FEE-lee-oos YOH-sef, KOO-yoos nohs NOH-vee-moos PAH-trem et MAH-trem', gloss: 'Is this not Jesus, the son of Joseph, whose father and mother we know?', note: 'Jesus is nominative. cujus is genitive.', href: '/lexicon/L10006' },
          { form: 'quem misit ille, huic vos non creditis', sound: 'kwem MEE-seet EEL-leh, HOO-eek vohs non KREH-dee-tees', gloss: 'the one whom he sent, him you do not believe', note: 'John 5:38. quem is accusative. huic is dative. The verse opens with quia.', href: '/lexicon/L14807' },
        ],
      },
      {
        title: 'Dative',
        body: 'cui is kwee. The person who was with John is qui, nominative. The witness was borne to him, so the relative is dative.',
        lines: [
          { form: 'qui erat tecum trans Jordanem, cui tu testimonium perhibuisti', sound: 'kwee EH-raht TEH-koom trahns yor-DAH-nem, kwee too tehs-tee-MOH-nee-oom per-hee-boo-EES-tee', gloss: 'he who was with you beyond the Jordan, to whom you bore witness', note: 'John 3:26. qui is nominative. cui is dative.', href: '/lexicon/L10377' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is cujus genitive in John 6:42, when Jesus is nominative?', answer: 'cujus is inside its own clause: whose father and mother we know. The relative takes that genitive. It does not copy the nominative of Jesus.' },
      { prompt: 'How do you say cui, and what case is it in John 3:26?', answer: 'kwee. Dative: to whom you bore witness. qui in the same line is nominative.' },
    ],
  }
}

function theScriptureSaysThat(): CourseLesson {
  return {
    slug: 'cor-the-scripture-says-that',
    title: 'The Scripture says that',
    aim: 'Hear quia after a verb of bearing witness or of saying, with the indicative, in John 7, John 1, and John 3.',
    practices: ['dicit, perhibui, and signavit introduce quia', 'The verb inside quia is indicative'],
    passage: { reference: 'John 7:42', href: read(7) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The report is stated as fact',
        body: 'The same quia of content follows a verb of saying or of witness, and the verb inside stays indicative. John 7:42, Scriptura dicit: Quia ... venit Christus. John 1:34, testimonium perhibui quia hic est Filius Dei. John 3:33, signavit, quia Deus verax est. Lewis and Short record this quia as that. Allen and Greenough note the indicative when the content is given as fact. gn in signavit is ny.',
      },
    ],
    steps: [
      {
        title: 'John 7',
        body: 'Say the question. venit is indicative. It sits inside quia.',
        lines: [
          { form: 'nonne Scriptura dicit: Quia ex semine David, et de Bethlehem castello, ubi erat David, venit Christus?', sound: 'NON-neh skreep-TOO-rah DEE-cheet: KWEE-ah eks SEH-mee-neh DAH-veed, et deh BET-leh-hem kahs-TEL-loh, OO-bee EH-raht DAH-veed, VEH-neet KREE-stoos', gloss: 'Does not the Scripture say that the Christ comes from the seed of David, and from Bethlehem, the town where David was?', note: 'venit is indicative, inside quia. c before i in dicit is ch. th in Bethlehem is t. ch in Christus is k.', href: '/lexicon/L11799' },
        ],
      },
      {
        title: 'John 1 and John 3',
        body: 'The witness verb changes. The quia and the indicative do not.',
        lines: [
          { form: 'et testimonium perhibui quia hic est Filius Dei.', sound: 'et tehs-tee-MOH-nee-oom per-HEE-boo-ee KWEE-ah heek est FEE-lee-oos DEH-ee', gloss: 'and I have borne witness that this is the Son of God.', note: 'John 1:34. est is indicative.', href: '/lexicon/L0032' },
          { form: 'signavit, quia Deus verax est.', sound: 'see-NYAH-veet, KWEE-ah DEH-oos VEH-rahks est', gloss: 'he has sealed that God is true.', note: 'John 3:33. est is indicative. gn is ny.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia introduce after dicit, perhibui, and signavit?', answer: 'The content of the saying or the witness: that the Christ comes from David, that this is the Son of God, that God is true.' },
      { prompt: 'What mood are venit, est, and est inside these quia clauses?', answer: 'Indicative. The lines give the content as fact.' },
    ],
  }
}

function youSayThat(): CourseLesson {
  return {
    slug: 'cor-you-say-that',
    title: 'You say that',
    aim: 'Hear quia after dicitis or dicimus, with the indicative, in John 8, John 4, and John 9.',
    practices: ['The verb of saying is dicitis or dicimus', 'The content verb is indicative'],
    passage: { reference: 'John 8:48', href: read(8) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'What they say',
        body: 'dico takes quia for the thing said. John 8:48, dicimus nos quia Samaritanus es tu. John 4:20, vos dicitis, quia Jerosolymis est locus. John 9:19, quem vos dicitis quia cæcus natus est. The person spoken of changes. The shape is dicitis or dicimus, then quia, then an indicative. Lewis and Short record quia as that after a verb of saying. c before i in dicitis is ch. c before æ in cæcus is ch, and æ is eh.',
      },
    ],
    steps: [
      {
        title: 'John 8 and John 4',
        body: 'Say both charges. æ in dæmonium is eh.',
        lines: [
          { form: 'Nonne bene dicimus nos quia Samaritanus es tu, et dæmonium habes?', sound: 'NON-neh BEH-neh DEE-chee-moos nohs KWEE-ah sah-mah-ree-TAH-noos es too, et deh-MOH-nee-oom HAH-behs', gloss: 'Do we not say well that you are a Samaritan, and have a demon?', note: 'es and habes are indicative, inside the saying.', href: '/lexicon/L10278' },
          { form: 'vos dicitis, quia Jerosolymis est locus ubi adorare oportet.', sound: 'vohs DEE-chee-tees, KWEE-ah yeh-roh-SOH-lee-mees est LOH-koos OO-bee ah-doh-RAH-reh oh-POR-tet', gloss: 'you say that in Jerusalem is the place where one ought to worship.', note: 'John 4:20. est is indicative.', href: '/lexicon/L10019' },
        ],
      },
      {
        title: 'John 9',
        body: 'quem is the person they speak of. quia gives what they say of him. natus est is indicative.',
        lines: [
          { form: 'Hic est filius vester, quem vos dicitis quia cæcus natus est?', sound: 'heek est FEE-lee-oos VEHS-ter, kwem vohs DEE-chee-tees KWEE-ah CHEH-koos NAH-toos est', gloss: 'Is this your son, of whom you say that he was born blind?', note: 'John 9:19. natus est is indicative, inside quia.', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia do after dicimus and dicitis in these three lines?', answer: 'It gives what is said: that you are a Samaritan, that the place is in Jerusalem, that he was born blind.' },
      { prompt: 'How do you say dicitis and cæcus?', answer: 'DEE-chee-tees. c before i is ch. CHEH-koos. c before æ is ch, and æ is eh.' },
    ],
  }
}

function theThingTheFatherGave(): CourseLesson {
  return {
    slug: 'cor-the-thing-the-father-gave',
    title: 'The thing the Father gave',
    aim: 'Hear quod as a neuter relative for a thing, in John 10, John 4, and John 19.',
    practices: ['quod is neuter', 'It is the object inside its clause'],
    passage: { reference: 'John 10:29', href: read(10) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'What, not who',
        body: 'quod is the neuter relative: a thing, not a person. Allen and Greenough have it agree in gender and number with that thing, and take its case from its own clause. In John 10:29, quod dedit mihi is what the Father gave, accusative as the object of dedit. In John 4:22, quod nescitis and quod scimus are what they worship and what they know, objects of those verbs. In John 19:22, Quod scripsi is what I wrote, object of scripsi, and the main verb repeats it. The quia in John 4:22, quia salus ex Judæis est, is a different clause. This lesson follows quod.',
      },
    ],
    steps: [
      {
        title: 'John 10 and John 4',
        body: 'Say the thing-clauses. sc before i in nescitis and scimus is sh.',
        lines: [
          { form: 'Pater meus quod dedit mihi, majus omnibus est', sound: 'PAH-ter MEH-oos kwod DEH-deet MEE-hee, MAH-yoos OM-nee-boos est', gloss: 'What my Father has given me is greater than all', note: 'quod is neuter, object of dedit.', href: '/lexicon/L10017' },
          { form: 'Vos adoratis quod nescitis: nos adoramus quod scimus', sound: 'vohs ah-doh-RAH-tees kwod neh-SHEE-tees: nohs ah-doh-RAH-moos kwod SHEE-moos', gloss: 'You worship what you do not know: we worship what we know', note: 'John 4:22. Both quod clauses are objects. The verse goes on with quia.', href: '/lexicon/L10805' },
        ],
      },
      {
        title: 'John 19',
        body: 'Pilate’s line is the same relative, said twice.',
        lines: [
          { form: 'Quod scripsi, scripsi.', sound: 'kwod SKREEP-see, SKREEP-see', gloss: 'What I have written, I have written.', note: 'John 19:22. quod is the object of both verbs.', href: '/lexicon/L12718' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why do these lines use quod, and not qui?', answer: 'The antecedent is a thing: what was given, what is worshiped, what was written. quod is neuter. qui is the masculine for a person.' },
      { prompt: 'What case is quod in these three lines?', answer: 'Accusative. It is the object of dedit, of adoratis and scimus, and of scripsi.' },
    ],
  }
}

function purposeOrTheThingAsked(): CourseLesson {
  return {
    slug: 'cor-purpose-or-the-thing-asked',
    title: 'In order to, or the thing asked',
    aim: 'Tell a purpose ut from a content ut, using John 11, John 10, and John 4.',
    practices: ['vado and veni take a purpose ut', 'rogabat takes a content ut'],
    passage: { reference: 'John 11:11', href: read(11) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same ut, two jobs',
        body: 'ut with the subjunctive does two jobs in John, and both return. After vado and veni it is purpose: in order that. John 11:11, vado ut a somno excitem eum. John 10:10, veni ut vitam habeant. After rogabat it is the content of the asking: he asked that he come down. John 4:47. Allen and Greenough treat the first as an adverbial purpose clause, and the ut after a verb of asking as the substance of the request. Keep enim in the John 4 line. c before i in excitem and incipiebat is ch. sc before e in descenderet is sh.',
      },
    ],
    steps: [
      {
        title: 'Purpose',
        body: 'Say the two purpose lines. z in Lazarus is dz.',
        lines: [
          { form: 'Lazarus amicus noster dormit: sed vado ut a somno excitem eum.', sound: 'LAH-dzah-roos ah-MEE-koos NOHS-ter DOR-meet: sed VAH-doh oot ah SOM-noh EKS-chee-tem EH-oom', gloss: 'Lazarus our friend sleeps: but I go that I may wake him from sleep.', note: 'excitem is purpose. The i is short, so the stress stays on eks. c before i is ch.', href: '/lexicon/L16863' },
          { form: 'Ego veni ut vitam habeant', sound: 'EH-goh VEH-nee oot VEE-tahm HAH-beh-ahnt', gloss: 'I came that they may have life', note: 'John 10:10. habeant is purpose of veni.', href: '/lexicon/L12411' },
        ],
      },
      {
        title: 'Content of the asking',
        body: 'This ut does not tell why someone went. It tells what he asked. Keep enim.',
        lines: [
          { form: 'rogabat eum ut descenderet, et sanaret filium ejus: incipiebat enim mori.', sound: 'roh-GAH-baht EH-oom oot deh-SHEN-deh-ret, et sah-NAH-ret FEE-lee-oom EH-yoos: in-chee-pee-EH-baht EH-neem MOH-ree', gloss: 'he asked him that he come down and heal his son, for he was beginning to die.', note: 'John 4:47. descenderet is the content of rogabat. sc before e is sh.', href: '/lexicon/L13272' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is ut excitem different from ut descenderet?', answer: 'ut excitem is purpose: he goes in order to wake him. ut descenderet is content: it is what the official asked, that he come down.' },
      { prompt: 'How do you say excitem and descenderet?', answer: 'EKS-chee-tem. The i is short, so the stress stays on eks, and c before i is ch. deh-SHEN-deh-ret. sc before e is sh.' },
    ],
  }
}

function soThatNot(): CourseLesson {
  return {
    slug: 'cor-so-that-not',
    title: 'So that not',
    aim: 'Hear a negative purpose written ut non, in John 12, John 3, and John 18.',
    practices: ['non negates the purpose verb', 'The purpose verb is still subjunctive'],
    passage: { reference: 'John 12:35', href: read(12) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'ut non, three times',
        body: 'Allen and Greenough give ne as the ordinary negative of a purpose clause. The Clementine text of John still writes ut non for a negative purpose, and the non negates the purpose verb. John 12:35, ambulate ... ut non vos tenebræ comprehendant. John 3:20, non venit ad lucem, ut non arguantur opera ejus. Keep enim there. John 18:28, non introierunt ... ut non contaminarentur, and then a positive purpose beside it, sed ut manducarent Pascha. Keep autem in Erat autem mane. The g in arguantur stays hard, because u follows.',
      },
    ],
    steps: [
      {
        title: 'John 12 and John 3',
        body: 'Say both negative purposes. æ in tenebræ is eh. g before i in agit is j.',
        lines: [
          { form: 'Ambulate dum lucem habetis, ut non vos tenebræ comprehendant', sound: 'ahm-boo-LAH-teh doom LOO-chem hah-BEH-tees, oot non vohs TEH-neh-breh kom-preh-HEN-dahnt', gloss: 'Walk while you have the light, that the darkness may not overtake you', note: 'ut non with the subjunctive. Negative purpose.', href: '/lexicon/L10010' },
          { form: 'Omnis enim qui male agit, odit lucem, et non venit ad lucem, ut non arguantur opera ejus', sound: 'OM-nees EH-neem kwee MAH-leh AH-jeet, OH-deet LOO-chem, et non VEH-neet ahd LOO-chem, oot non ahr-GWAN-toor OH-peh-rah EH-yoos', gloss: 'For everyone who does evil hates the light, and does not come to the light, that his works may not be exposed', note: 'John 3:20. Keep enim. g before u in arguantur is hard.', href: '/lexicon/L10964' },
        ],
      },
      {
        title: 'John 18',
        body: 'A negative purpose, then a positive one. Keep autem.',
        lines: [
          { form: 'Erat autem mane: et ipsi non introierunt in prætorium, ut non contaminarentur, sed ut manducarent Pascha.', sound: 'EH-raht OW-tem MAH-neh: et EEP-see non in-troh-ee-EH-roont in preh-TOH-ree-oom, oot non kon-tah-mee-nah-REN-toor, sed oot mahn-doo-KAH-rent PAHS-kah', gloss: 'And it was morning: and they themselves did not enter the praetorium, that they might not be defiled, but that they might eat the Passover.', note: 'John 18:28. ut non, then sed ut.', href: '/lexicon/L10010' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do ut non comprehendant, ut non arguantur, and ut non contaminarentur have in common?', answer: 'They are negative purpose. ut with the subjunctive, and non negates the purpose verb. The shape returns in John 12, John 3, and John 18.' },
      { prompt: 'What stands beside the negative purpose in John 18:28?', answer: 'A positive purpose: sed ut manducarent Pascha, but that they might eat the Passover.' },
    ],
  }
}

function thatScriptureWouldBeFulfilled(): CourseLesson {
  return {
    slug: 'cor-that-scripture-would-be-fulfilled',
    title: 'That the Scripture would be fulfilled',
    aim: 'Hear the purpose formula ut ... impleretur in John 12, John 18, and John 19.',
    practices: ['impleretur is imperfect subjunctive', 'The formula is purpose'],
    passage: { reference: 'John 12:37–38', href: read(12) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same formula',
        body: 'A purpose of fulfillment returns in the same words. John 12:37–38, non credebant in eum; ut sermo Isaiæ prophetæ impleretur. Keep autem in Cum autem. John 18:9, Ut impleretur sermo. John 19:36, Facta sunt enim hæc ut Scriptura impleretur. Keep enim. impleretur is imperfect subjunctive in all three. Allen and Greenough treat ut with that subjunctive as purpose. The verse in John 12 goes on with the saying Isaiah spoke. The pattern is the purpose formula.',
      },
    ],
    steps: [
      {
        title: 'John 12',
        body: 'Say the unbelief and the purpose. gn in signa is ny. c before i in fecisset is ch. æ in Isaiæ and prophetæ is eh.',
        lines: [
          { form: 'Cum autem tanta signa fecisset coram eis, non credebant in eum; ut sermo Isaiæ prophetæ impleretur', sound: 'koom OW-tem TAHN-tah SEE-nyah feh-CHEES-set KOH-rahm EH-ees, non kreh-DEH-bahnt in EH-oom; oot SER-moh ee-SAH-ee-eh proh-FEH-teh eem-pleh-REH-toor', gloss: 'But though he had done so many signs before them, they did not believe in him, that the word of Isaiah the prophet might be fulfilled', note: 'impleretur is imperfect subjunctive. Purpose.', href: '/lexicon/L11799' },
        ],
      },
      {
        title: 'John 18 and John 19',
        body: 'The formula returns. In John 19 the main verb is facta sunt. Keep enim.',
        lines: [
          { form: 'Ut impleretur sermo, quem dixit', sound: 'oot eem-pleh-REH-toor SER-moh, kwem DEEK-seet', gloss: 'That the word might be fulfilled which he spoke', note: 'John 18:9. The same impleretur.', href: '/lexicon/L10010' },
          { form: 'Facta sunt enim hæc ut Scriptura impleretur: Os non comminuetis ex eo.', sound: 'FAHK-tah soont EH-neem hek oot skreep-TOO-rah eem-pleh-REH-toor: ohs non kom-mee-noo-EH-tees eks EH-oh', gloss: 'For these things happened that the Scripture might be fulfilled: You shall not break a bone of him.', note: 'John 19:36. Keep enim.', href: '/lexicon/L11799' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is impleretur in John 12:38, John 18:9, and John 19:36?', answer: 'Imperfect subjunctive. It is the purpose verb: that the word, or the Scripture, might be fulfilled.' },
      { prompt: 'How do you say Isaiæ and signa?', answer: 'ee-SAH-ee-eh. æ is eh. SEE-nyah. gn is ny.' },
    ],
  }
}

function theyThoughtHeHadSaid(): CourseLesson {
  return {
    slug: 'cor-they-thought-he-had-said',
    title: 'They thought that he had said',
    aim: 'Hear quod after a verb of saying or of thinking, in John 13, John 4, and John 3.',
    practices: ['quod carries what was said', 'The mood inside quod can change'],
    passage: { reference: 'John 13:29', href: read(13) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'quod can carry a saying',
        body: 'quod, like quia, can introduce what someone said or thought. Allen and Greenough note the indicative when that content is given as fact, and the subjunctive when it is given as a report. John 4:35, dicitis quod ... menses sunt: sunt is indicative. John 3:28, perhibetis, quod dixerim: dixerim is perfect subjunctive, a reported saying. John 13:29, putabant ... quod dixisset: dixisset is pluperfect subjunctive. Keep enim. The quia in that verse, quia loculos habebat Judas, gives why they thought it. The pattern this lesson follows is quod.',
      },
    ],
    steps: [
      {
        title: 'Indicative, then a reported saying',
        body: 'Say the two earlier lines. c before i in dicitis is ch.',
        lines: [
          { form: 'Nonne vos dicitis quod adhuc quatuor menses sunt', sound: 'NON-neh vohs DEE-chee-tees kwod AHD-hook KWAH-too-or MEN-sehs soont', gloss: 'Do you not say that there are still four months', note: 'John 4:35. sunt is indicative, inside quod.', href: '/lexicon/L10017' },
          { form: 'testimonium perhibetis, quod dixerim: Non sum ego Christus', sound: 'tehs-tee-MOH-nee-oom per-hee-BEH-tees, kwod DEEK-seh-reem: non soom EH-goh KREE-stoos', gloss: 'you bear me witness that I said: I am not the Christ', note: 'John 3:28. dixerim is subjunctive, a reported saying. ch in Christus is k.', href: '/lexicon/L10377' },
        ],
      },
      {
        title: 'John 13',
        body: 'Keep enim. dixisset is the supposed saying. The quia before it is why they supposed it.',
        lines: [
          { form: 'Quidam enim putabant, quia loculos habebat Judas, quod dixisset ei Jesus', sound: 'KWEE-dahm EH-neem poo-TAH-bahnt, KWEE-ah LOH-koo-lohs hah-BEH-baht YOO-dahs, kwod deek-SEES-set EH-ee YEH-soos', gloss: 'For some thought, because Judas had the bag, that Jesus had said to him', note: 'dixisset is pluperfect subjunctive, inside quod.', href: '/lexicon/L22773' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quod introduce in John 4:35, John 3:28, and John 13:29?', answer: 'What was said or thought: that there are four months, that he had said he was not the Christ, that Jesus had said something to Judas.' },
      { prompt: 'Why are dixerim and dixisset subjunctive, while sunt is indicative?', answer: 'sunt states the saying as fact. dixerim and dixisset report a saying as something said or supposed. Allen and Greenough mark that report with the subjunctive.' },
    ],
  }
}

function aNewCommandmentThat(): CourseLesson {
  return {
    slug: 'cor-a-new-commandment-that',
    title: 'A new commandment, that you love',
    aim: 'Hear a content ut of a command, and a purpose ut beside it, in John 13 and John 15.',
    practices: ['Both ut clauses in John 13 fill the commandment', 'posui vos ut eatis is purpose'],
    passage: { reference: 'John 13:34', href: read(13) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'What is commanded, and why they were appointed',
        body: 'In John 13:34 both ut clauses fill the commandment that is given: that you love one another, and, as I have loved you, that you also love one another. sicut dilexi vos tells the manner. It does not turn the second ut into a purpose of dilexi. John 15:17 is the same content: Hæc mando vobis: ut diligatis invicem. John 15:16 is the other job: posui vos ut eatis, I appointed you in order that you might go. Allen and Greenough separate the ut that fills a command from the ut of purpose. g before i in diligatis is j.',
      },
    ],
    steps: [
      {
        title: 'John 13',
        body: 'Say both ut clauses. Both fill the commandment. sicut marks the manner of that love.',
        lines: [
          { form: 'Mandatum novum do vobis: ut diligatis invicem: sicut dilexi vos, ut et vos diligatis invicem.', sound: 'mahn-DAH-toom NOH-voom doh VOH-bees: oot dee-lee-GAH-tees in-WEE-chem: SEE-koot dee-LEK-see vohs, oot et vohs dee-lee-GAH-tees in-WEE-chem', gloss: 'A new commandment I give you: that you love one another, as I have loved you, that you also love one another.', note: 'Both ut clauses are the content of the commandment.', href: '/lexicon/L10873' },
        ],
      },
      {
        title: 'John 15',
        body: 'John 15 splits the two jobs across two sentences. mando takes a content ut. posui takes a purpose ut.',
        lines: [
          { form: 'Hæc mando vobis: ut diligatis invicem.', sound: 'hek MAHN-doh VOH-bees: oot dee-lee-GAH-tees in-WEE-chem', gloss: 'These things I command you: that you love one another.', note: 'John 15:17. Content of mando.', href: '/lexicon/L22296' },
          { form: 'posui vos ut eatis, et fructum afferatis', sound: 'POH-soo-ee vohs oot EH-ah-tees, et FROOK-toom ahf-feh-RAH-tees', gloss: 'I appointed you that you might go and bear fruit', note: 'John 15:16. Purpose of posui.', href: '/lexicon/L10010' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two ut clauses in John 13:34 do?', answer: 'Both fill the commandment: that you love one another, and, as he loved you, that you also love. The second is not a purpose of dilexi.' },
      { prompt: 'What is the difference between mando ut diligatis and posui vos ut eatis?', answer: 'mando ut diligatis tells what he commands. posui vos ut eatis tells the purpose of the appointing: that they might go.' },
    ],
  }
}

function whereIAm(): CourseLesson {
  return {
    slug: 'cor-where-i-am',
    title: 'Where I am',
    aim: 'Hear ubi sum ego inside a purpose ut in John 14, and inside a content ut in John 17.',
    practices: ['The wording returns', 'sitis is purpose and sint is content'],
    passage: { reference: 'John 14:3', href: read(14) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same words, two jobs of ut',
        body: 'John 14:3 and John 17:24 both say ubi sum ego. sum is indicative in both, because it sits in the ubi clause: where I am. The ut verb is the one that changes job. In John 14, accipiam vos ... ut ... vos sitis: the ut is the purpose of the taking, that where I am you may be also. In John 17, volo ut ... illi sint mecum: the ut is the content of volo, I want that where I am they may be with me. Allen and Greenough treat the first as purpose and the second as the clause that a verb of wishing takes. cc before i in accipiam is t-ch.',
      },
    ],
    steps: [
      {
        title: 'Purpose',
        body: 'Say the purpose of the return. sitis is the ut verb. sum only names the place.',
        lines: [
          { form: 'iterum venio, et accipiam vos ad meipsum: ut ubi sum ego, et vos sitis.', sound: 'EE-teh-room VEH-nee-oh, et aht-CHEE-pee-ahm vohs ahd meh-EEP-soom: oot OO-bee soom EH-goh, et vohs SEE-tees', gloss: 'I am coming again, and I will take you to myself, that where I am, you also may be.', note: 'sitis is purpose. sum is indicative inside ubi. cc before i is t-ch.', href: '/lexicon/L10010' },
        ],
      },
      {
        title: 'Content',
        body: 'The words ubi sum ego return. This ut tells what he wants.',
        lines: [
          { form: 'volo ut ubi sum ego, et illi sint mecum', sound: 'VOH-loh oot OO-bee soom EH-goh, et EEL-lee seent MEH-koom', gloss: 'I want that where I am, they also may be with me', note: 'John 17:24. sint is the content of volo. sum stays indicative.', href: '/lexicon/L10071' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between ut ... vos sitis and volo ut ... illi sint?', answer: 'In John 14 the ut is purpose: he will take them so that they may be where he is. In John 17 the ut is content: it is what he wants, that they be where he is.' },
      { prompt: 'Why is sum indicative in both lines?', answer: 'sum sits in ubi, where I am. It is not the verb of the ut. The ut verbs are sitis and sint, and those are subjunctive.' },
    ],
  }
}

function itIsExpedientThat(): CourseLesson {
  return {
    slug: 'cor-it-is-expedient-that',
    title: 'It is expedient that',
    aim: 'Hear a content ut after expedit, and again after consuetudo, in John 16, John 11, and John 18.',
    practices: ['The ut tells what is expedient or customary', 'The ut verb is subjunctive'],
    passage: { reference: 'John 16:7', href: read(16) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'What is expedient',
        body: 'expedit takes ut for the thing that is expedient. John 16:7, expedit vobis ut ego vadam. Keep enim and autem in the conditions that follow. John 11:50, expedit vobis ut unus moriatur homo. The quia there introduces the thought they do not consider. The ut tells what is expedient. John 18:39, Est autem consuetudo vobis ut unum dimittam: the custom is that I release one. Keep autem. Allen and Greenough place this ut with impersonal verbs and with nouns that need a clause to fill them. expedit is EKS-peh-deet. moriatur is the subjunctive, moh-ree-AH-toor. veniet in the John 16 conditions is veh-NEE-et: the stressed i keeps t.',
      },
    ],
    steps: [
      {
        title: 'John 16',
        body: 'Say the verse. The pattern is expedit ... ut vadam. The si enim and si autem clauses are the conditions that follow.',
        lines: [
          { form: 'Sed ego veritatem dico vobis: expedit vobis ut ego vadam: si enim non abiero, Paraclitus non veniet ad vos; si autem abiero, mittam eum ad vos.', sound: 'sed EH-goh veh-ree-TAH-tem DEE-koh VOH-bees: EKS-peh-deet VOH-bees oot EH-goh VAH-dahm: see EH-neem non ah-BEE-eh-roh, pah-RAH-klee-toos non veh-NEE-et ahd vohs; see OW-tem ah-BEE-eh-roh, MEET-tahm EH-oom ahd vohs', gloss: 'But I tell you the truth: it is expedient for you that I go. For if I do not go away, the Paraclete will not come to you; but if I go away, I will send him to you.', note: 'vadam is the content of expedit. veniet keeps t, because the i is stressed.', href: '/lexicon/L14402' },
        ],
      },
      {
        title: 'John 11 and John 18',
        body: 'The content ut returns, once with expedit and once with consuetudo.',
        lines: [
          { form: 'quia expedit vobis ut unus moriatur homo', sound: 'KWEE-ah EKS-peh-deet VOH-bees oot OO-noos moh-ree-AH-toor HOH-moh', gloss: 'that it is expedient for you that one man die', note: 'John 11:50. moriatur is subjunctive, the content of expedit.', href: '/lexicon/L14402' },
          { form: 'Est autem consuetudo vobis ut unum dimittam vobis in Pascha', sound: 'est OW-tem kon-sweh-TOO-doh VOH-bees oot OO-noom dee-MEET-tahm VOH-bees in PAHS-kah', gloss: 'And you have a custom that I release one to you at the Passover', note: 'John 18:39. Keep autem. dimittam is the content of the custom.', href: '/lexicon/L18383' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause tell after expedit in John 16:7 and John 11:50?', answer: 'What is expedient: that I go, and that one man die. It is content, not the purpose of a verb of going.' },
      { prompt: 'How do you say expedit, moriatur, and veniet?', answer: 'EKS-peh-deet. moh-ree-AH-toor, the subjunctive. veh-NEE-et. The stressed i keeps t.' },
    ],
  }
}

function iDoNotAskThat(): CourseLesson {
  return {
    slug: 'cor-i-do-not-ask-that',
    title: 'I do not ask that',
    aim: 'Hear ut after rogo as the thing asked, in John 17, John 4, and John 19.',
    practices: ['rogo, rogaverunt, and rogaverunt take ut', 'The ut verb follows the time of the asking'],
    passage: { reference: 'John 17:15', href: read(17) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The request is the ut',
        body: 'After rogo, ut names what is asked. Allen and Greenough place that clause with verbs of asking. John 17:15, Non rogo ut tollas eos de mundo, sed ut serves eos a malo. Both ut clauses are the content of rogo: I do not ask that you take them, but that you keep them. rogo is present, so tollas and serves are present subjunctive. John 4:40, rogaverunt eum ut ibi maneret: the asking is past, so maneret is imperfect subjunctive. John 19:31, rogaverunt Pilatum ut frangerentur eorum crura: again a past asking, and an imperfect subjunctive. The verse has erat enim in the sabbath parenthesis. The pattern is the asking.',
      },
    ],
    steps: [
      {
        title: 'John 17',
        body: 'Say both requests. They are one verb of asking, with two contents.',
        lines: [
          { form: 'Non rogo ut tollas eos de mundo, sed ut serves eos a malo.', sound: 'non ROH-goh oot TOL-lahs EH-ohs deh MOON-doh, sed oot SER-vehs EH-ohs ah MAH-loh', gloss: 'I do not ask that you take them out of the world, but that you keep them from the evil one.', note: 'Both ut clauses are the content of rogo. Present subjunctive.', href: '/lexicon/L13272' },
        ],
      },
      {
        title: 'A past asking',
        body: 'The same content ut, now after a perfect. The ut verb is imperfect subjunctive. g before e in frangerentur is j.',
        lines: [
          { form: 'rogaverunt eum ut ibi maneret', sound: 'ro-gah-VEH-roont EH-oom oot EE-bee mah-NEH-ret', gloss: 'they asked him that he remain there', note: 'John 4:40. maneret is imperfect subjunctive.', href: '/lexicon/L13272' },
          { form: 'rogaverunt Pilatum ut frangerentur eorum crura, et tollerentur', sound: 'ro-gah-VEH-roont pee-LAH-toom oot frahn-JEH-ren-toor eh-OH-room KROO-rah, et tol-leh-REN-toor', gloss: 'they asked Pilate that their legs be broken, and that they be taken away', note: 'John 19:31. frangerentur is imperfect subjunctive. g before e is j.', href: '/lexicon/L11504' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut do after rogo and rogaverunt in these lines?', answer: 'It gives what is asked: that you keep them, that he remain, that their legs be broken. It is the content of the asking.' },
      { prompt: 'Why are tollas and serves present subjunctive, while maneret and frangerentur are imperfect?', answer: 'rogo is present, so the content is present subjunctive. rogaverunt is past, so the content is imperfect subjunctive.' },
    ],
  }
}

function sheSupposedHeWas(): CourseLesson {
  return {
    slug: 'cor-she-supposed-he-was',
    title: 'She supposed that he was',
    aim: 'Hear quia with the subjunctive when the line reports a thought, in John 20, John 4, and John 5.',
    practices: ['existimans, nuntiaverunt, and nuntiavit introduce quia', 'esset and viveret are subjunctive'],
    passage: { reference: 'John 20:15', href: read(20) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'A report, not a bare fact',
        body: 'quia still means that. The mood inside it changes when the clause is a supposition or a report. Allen and Greenough mark that with the subjunctive. John 20:15, existimans quia hortulanus esset: supposing that he was the gardener. esset is EHS-set. John 4:51, nuntiaverunt dicentes, quia filius ejus viveret: they announced that his son was living. Keep autem in Jam autem. John 5:15, nuntiavit Judæis quia Jesus esset. The announcing is past. The content is subjunctive. This is the other mood of the same quia, against the indicative lines where the speaker states a fact.',
      },
    ],
    steps: [
      {
        title: 'John 20 and John 5',
        body: 'Say the two suppositions. æ in Judæis is eh. ti before a in nuntiavit is ts, because the i is unstressed.',
        lines: [
          { form: 'Illa existimans quia hortulanus esset', sound: 'EEL-lah ek-SEES-tee-mahns KWEE-ah hor-too-LAH-noos EHS-set', gloss: 'She, supposing that he was the gardener', note: 'esset is subjunctive, inside quia.', href: '/lexicon/L44372' },
          { form: 'nuntiavit Judæis quia Jesus esset', sound: 'noon-tsee-AH-veet yoo-DEH-ees KWEE-ah YEH-soos EHS-set', gloss: 'he announced to the Jews that it was Jesus', note: 'John 5:15. esset is subjunctive. ti before a vowel is ts.', href: '/lexicon/L22454' },
        ],
      },
      {
        title: 'John 4',
        body: 'Keep autem. The servants’ announcement uses viveret, imperfect subjunctive. c before e in dicentes is ch. sc before e in descendente is sh.',
        lines: [
          { form: 'Jam autem eo descendente, servi occurrerunt ei, et nuntiaverunt dicentes, quia filius ejus viveret.', sound: 'yahm OW-tem EH-oh deh-shen-DEN-teh, SER-vee ok-koor-REH-roont EH-ee, et noon-tsee-ah-VEH-roont dee-CHEN-tehs, KWEE-ah FEE-lee-oos EH-yoos vee-VEH-ret', gloss: 'And now, as he was going down, the servants met him and reported, saying that his son was living.', note: 'John 4:51. viveret is subjunctive, the content of the report. cc before u stays k.', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is the verb inside quia in John 20:15, John 4:51, and John 5:15?', answer: 'Subjunctive: esset, viveret, and esset. The quia gives a supposition or a report, not a fact the narrator simply states.' },
      { prompt: 'How do you say esset and nuntiavit?', answer: 'EHS-set. noon-tsee-AH-veet. ti before a vowel is ts, and the i is unstressed.' },
    ],
  }
}

function heHeardThatItIsTheLord(): CourseLesson {
  return {
    slug: 'cor-he-heard-that-it-is-the-lord',
    title: 'He heard that it is the Lord',
    aim: 'Hear quia with the indicative when the content is given as fact, in John 21, John 11, and John 19.',
    practices: ['audisset, sciebam, and scit take quia', 'est, audis, and dicit stay indicative'],
    passage: { reference: 'John 21:7', href: read(21) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Fact, even after a past verb',
        body: 'The quia of content does not turn indicative into subjunctive by itself. Allen and Greenough keep the indicative when the clause is given as fact. John 21:7, audisset quia Dominus est: he had heard that it is the Lord. audisset is past, and est stays indicative. Keep enim in erat enim nudus. John 11:42, sciebam quia semper me audis: I knew that you always hear me. Keep autem. audis is indicative. John 19:35, scit quia vera dicit. scit and dicit are indicative. sc before i is sh. The verse goes on with a purpose ut. This lesson follows the quia.',
      },
    ],
    steps: [
      {
        title: 'John 21',
        body: 'Say Peter’s hearing and what he does. Keep enim. cc before i in succinxit is t-ch.',
        lines: [
          { form: 'Simon Petrus cum audisset quia Dominus est, tunica succinxit se (erat enim nudus) et misit se in mare.', sound: 'SEE-mohn PEH-troos koom ow-DEES-set KWEE-ah DOH-mee-noos est, TOO-nee-kah soot-CHEENK-seet seh (EH-raht EH-neem NOO-doos) et MEE-seet seh in MAH-reh', gloss: 'When Simon Peter heard that it is the Lord, he girded on his tunic, for he was stripped, and threw himself into the sea.', note: 'est is indicative inside quia. cc before i is t-ch.', href: '/lexicon/L10019' },
        ],
      },
      {
        title: 'John 11 and John 19',
        body: 'The same indicative content, after sciebam and after scit. sc before i is sh.',
        lines: [
          { form: 'Ego autem sciebam quia semper me audis', sound: 'EH-goh OW-tem shee-EH-bahm KWEE-ah SEM-per meh OW-dees', gloss: 'But I knew that you always hear me', note: 'John 11:42. audis is indicative. Keep autem.', href: '/lexicon/L10805' },
          { form: 'Et ille scit quia vera dicit', sound: 'et EEL-leh sheet KWEE-ah VEH-rah DEE-cheet', gloss: 'And he knows that he speaks what is true', note: 'John 19:35. scit and dicit are indicative. sc before i is sh.', href: '/lexicon/L10805' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is est, audis, and dicit inside these quia clauses?', answer: 'Indicative. The lines give the content as fact: that it is the Lord, that you always hear, that he speaks what is true.' },
      { prompt: 'In John 21:7 the hearing is past. Why is est not subjunctive?', answer: 'The content is given as fact, that it is the Lord. Allen and Greenough keep the indicative for that. A report or a supposition is the line that takes the subjunctive.' },
    ],
  }
}

export const latinCorpusLessons: CourseLesson[] = [
  heCameInOrderTo(),
  theySentInOrderTo(),
  theSignsWhichHeDid(),
  whomGodSent(),
  iSeeThatYouAre(),
  iSayItThatYouMayBeSaved(),
  theWillIsThat(),
  whoseFatherWeKnow(),
  theScriptureSaysThat(),
  youSayThat(),
  theThingTheFatherGave(),
  purposeOrTheThingAsked(),
  soThatNot(),
  thatScriptureWouldBeFulfilled(),
  theyThoughtHeHadSaid(),
  aNewCommandmentThat(),
  whereIAm(),
  itIsExpedientThat(),
  iDoNotAskThat(),
  sheSupposedHeWas(),
  heHeardThatItIsTheLord(),
]
