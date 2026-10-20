import type { CourseLesson } from './types'

export const latinLukeMoreLessons: CourseLesson[] = [
  {
    slug: 'luke-more-5-1',
    title: 'Two accusatives with a verb of seeing',
    aim: 'Notice how vidit takes both a person seen and a form describing them.',
    practices: ['Say the phrase duas naves stantes aloud, keeping the stress on the first syllable of each word.', 'Find the two accusative words that depend on vidit.'],
    passage: { reference: 'Luke 5:1–3', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Seeing takes two accusatives', body: 'In vidit duas naves stantes the verb of seeing is followed by duas naves, the thing seen, and by stantes, a form agreeing with it and describing it. Latin often joins a describing word to the object this way. Bennett calls this agreement of an adjective with the object it describes. The Latin here is a bridge, not the original text of Luke.' },
    ],
    steps: [
      {
        title: 'The thing seen',
        body: 'Duas naves names what was seen. It is feminine and plural, matching navis, the word for ship.',
        lines: [
          { form: 'duas naves', sound: 'DOO-ahs NAH-vehs', gloss: 'two ships', note: 'Accusative plural, the object of vidit.' },
          { form: 'vidit', sound: 'VEE-deet', gloss: 'he saw', note: 'Third person singular.' },
        ],
      },
      {
        title: 'The describing word',
        body: 'Stantes agrees with naves and tells what the ships were doing. It is not a second object but a description of the first.',
        lines: [
          { form: 'stantes', sound: 'STAHN-tehs', gloss: 'standing', note: 'Agrees with naves in case, number, and gender.' },
          { form: 'secus stagnum', sound: 'SEH-koos STAH-nyoom', gloss: 'beside the pool', note: 'Tells where the ships were.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'however', note: 'Marks a contrast or transition.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In vidit duas naves stantes, which word describes the ships?', answer: 'Stantes, which agrees with naves and tells what the ships were doing.' },
      { prompt: 'What case are duas naves, and why?', answer: 'Accusative plural, because they are the object of vidit.' },
    ],
  },
  {
    slug: 'luke-more-5-4',
    title: 'A command with a direction',
    aim: 'Read a short imperative and the phrase that tells where the action goes.',
    practices: ['Say duc in altum twice, then add et laxate retia vestra.', 'Point out which word is the command and which words give the direction.'],
    passage: { reference: 'Luke 5:4–7', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperative plus a phrase of place', body: 'Duc is a singular command, and in altum tells where to go. The same sentence adds a second command, laxate, with its own object. Latin commonly strings commands with et. Allen and Greenough treats the imperative as the mood of command. The Latin is a bridge, not Luke\'s own wording.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Duc is addressed to one person, Simon. It is short and direct.',
        lines: [
          { form: 'Duc', sound: 'DOOK', gloss: 'lead', note: 'Singular command.' },
          { form: 'in altum', sound: 'een AHL-toom', gloss: 'into the deep', note: 'Tells the direction of the command.' },
        ],
      },
      {
        title: 'The second command',
        body: 'Laxate is addressed to more than one person and carries its own object.',
        lines: [
          { form: 'laxate', sound: 'lahk-SAH-teh', gloss: 'loosen', note: 'Plural command.' },
          { form: 'retia vestra', sound: 'REH-tsee-ah VEHS-trah', gloss: 'your nets', note: 'The object of laxate; vestra is your, plural.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'however', note: 'Marks a contrast or transition.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is duc addressed to one person or to several?', answer: 'To one person, since duc is a singular command.' },
      { prompt: 'What does in altum add to the command?', answer: 'It tells the direction, into the deep.' },
    ],
  },
  {
    slug: 'luke-more-5-8',
    title: 'A command not to do something',
    aim: 'Recognise noli with an infinitive as a way of telling someone not to act.',
    practices: ['Say noli timere aloud, then the whole sentence et ait ad Simonem Jesus.', 'Name the two words that together mean do not fear.'],
    passage: { reference: 'Luke 5:8–11', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Noli with an infinitive', body: 'Noli timere means do not fear. Noli is itself a command form of a verb meaning be unwilling, and the infinitive timere completes it. Together they forbid an action. Bennett lists noli with the infinitive among ways of expressing a negative command. The Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The forbidding word',
        body: 'Noli stands first and carries the force of the prohibition.',
        lines: [
          { form: 'Noli', sound: 'NOH-lee', gloss: 'be unwilling, do not', note: 'Singular command form used to forbid.' },
          { form: 'timere', sound: 'tee-MEH-reh', gloss: 'to fear', note: 'Infinitive completing noli.' },
          { form: 'Stupor enim', sound: 'STOO-por EH-neem', gloss: 'for astonishment', note: 'Keep enim.' },
        ],
      },
      {
        title: 'Who is spoken to',
        body: 'The words come from Jesus and are addressed to Simon by name just before.',
        lines: [
          { form: 'ait ad Simonem Jesus', sound: 'AH-eet ahd see-MOH-nehm YEH-soos', gloss: 'Jesus says to Simon', note: 'Ait is a common verb for says.' },
          { form: 'ex hoc jam', sound: 'ehks hohk yahm', gloss: 'from now on', note: 'A phrase of time.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'however', note: 'Marks a contrast or transition.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two words together mean do not fear?', answer: 'Noli timere, a command form with an infinitive.' },
      { prompt: 'What kind of word is timere?', answer: 'An infinitive, meaning to fear.' },
    ],
  },
  {
    slug: 'luke-more-5-12',
    title: 'A condition with si',
    aim: 'See how si introduces a condition and how the two halves fit together.',
    practices: ['Say si vis, potes me mundare slowly, then at speed.', 'Identify the word that introduces the condition and the word that gives the result.'],
    passage: { reference: 'Luke 5:12–16', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Si and the result', body: 'Si vis, potes me mundare means if you will, you can cleanse me. Si marks the condition, vis gives it, and potes with its infinitive gives the result. The order is condition first, result second. Allen and Greenough describes si as the mark of a condition. The Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Si vis is short: a marker plus a verb. It states what must be true.',
        lines: [
          { form: 'si vis', sound: 'see VEES', gloss: 'if you will', note: 'Si introduces the condition; vis is you will.' },
          { form: 'Domine', sound: 'DOH-mee-neh', gloss: 'Lord', note: 'Direct address.' },
        ],
      },
      {
        title: 'The result',
        body: 'Potes carries the result, and mundare completes it.',
        lines: [
          { form: 'potes', sound: 'POH-tehs', gloss: 'you can', note: 'Followed by an infinitive.' },
          { form: 'me mundare', sound: 'meh moon-DAH-reh', gloss: 'to cleanse me', note: 'Me is the object of mundare.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'however', note: 'Marks a contrast or transition.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word introduces the condition?', answer: 'Si, meaning if.' },
      { prompt: 'What does potes need to complete its sense?', answer: 'An infinitive, here mundare, to cleanse.' },
    ],
  },
  {
    slug: 'luke-more-5-17',
    title: 'The crowd and the paralytic',
    aim: 'Recognize the imperfect of sum and the present participle in -ns.',
    practices: ['Find the imperfect forms of sum in the verse.', 'Identify the participle that describes the men carrying the paralytic.'],
    passage: { reference: 'Luke 5:17–20', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect and participle', body: 'The imperfect tense of sum is erat (he/she/it was) and erant (they were). The present participle ends in -ns and is used here in portantes (carrying) and sedentes (sitting).' },
    ],
    steps: [
      {
        title: 'The imperfect of sum',
        body: 'Notice erat and erant. They describe ongoing states in the past.',
        lines: [
          { form: 'erat', sound: 'EH-rat', gloss: 'he was' },
          { form: 'erant', sound: 'EH-rant', gloss: 'they were' },
        ],
      },
      {
        title: 'Present participle',
        body: 'The form portantes means carrying. It agrees with viri (men).',
        lines: [
          { form: 'portantes', sound: 'por-TAN-tes', gloss: 'carrying' },
          { form: 'sedentes', sound: 'se-DEN-tes', gloss: 'sitting' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does erant mean?', answer: 'It means they were.' },
      { prompt: 'What does portantes mean?', answer: 'It means carrying.' },
    ],
  },
  {
    slug: 'luke-more-5-21',
    title: 'Who can forgive sins?',
    aim: 'See how a question with quis introduces a clause and how the passive is formed.',
    practices: ['Locate the question word quis.', 'Find the passive verb dimittuntur.'],
    passage: { reference: 'Luke 5:21–26', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Questions and passive', body: 'Quis means who? and introduces a direct question. The passive dimittuntur means are forgiven; the ending -ntur marks third person plural passive. The word autem here means but or now and marks a turn in the narrative.' },
    ],
    steps: [
      {
        title: 'The question word',
        body: 'Quis asks who? and stands first in its clause.',
        lines: [
          { form: 'Quis', sound: 'kwees', gloss: 'who?' },
          { form: 'quid', sound: 'kweed', gloss: 'what?' },
        ],
      },
      {
        title: 'Passive ending',
        body: 'Dimittuntur is passive: they are forgiven. The -ntur ending shows this.',
        lines: [
          { form: 'dimittuntur', sound: 'dee-mit-TOON-toor', gloss: 'they are forgiven' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem is a common connective; give it a gloss each time it appears.',
        lines: [
          { form: 'cognovit autem', sound: 'koh-NYOH-veet OW-tem', gloss: 'but he knew' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quis mean?', answer: 'It means who?' },
      { prompt: 'What does dimittuntur mean?', answer: 'It means they are forgiven.' },
    ],
  },
  {
    slug: 'luke-more-5-27',
    title: 'Levi is called',
    aim: 'Notice the imperative Sequere and the deponent verb secutus est.',
    practices: ['Find the command Sequere.', 'Identify the deponent form secutus est.'],
    passage: { reference: 'Luke 5:27–32', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperative and deponent', body: 'Sequere is an imperative meaning follow. Secutus est is a deponent perfect meaning he followed; it has passive form but active meaning.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Sequere is a singular command.',
        lines: [
          { form: 'Sequere', sound: 'SEH-kweh-reh', gloss: 'follow' },
        ],
      },
      {
        title: 'Deponent perfect',
        body: 'Secutus est looks passive but means he followed.',
        lines: [
          { form: 'secutus est', sound: 'seh-KOO-toos est', gloss: 'he followed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Sequere mean?', answer: 'It means follow.' },
      { prompt: 'What does secutus est mean?', answer: 'It means he followed.' },
    ],
  },
  {
    slug: 'luke-more-5-33',
    title: 'Fasting and the bridegroom',
    aim: 'Recognize the future tense and the ablative absolute.',
    practices: ['Find the future verb venient.', 'Identify the ablative absolute ablatus fuerit.'],
    passage: { reference: 'Luke 5:33–36', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future and ablative absolute', body: 'Venient is future: they will come. Ablatus fuerit is an ablative absolute meaning when the bridegroom has been taken away. The word autem here means but or however and marks a contrast.' },
    ],
    steps: [
      {
        title: 'Future tense',
        body: 'Venient is third person plural future of venio.',
        lines: [
          { form: 'Venient', sound: 'VEH-nee-ent', gloss: 'they will come' },
        ],
      },
      {
        title: 'Ablative absolute',
        body: 'Ablatus fuerit is a passive perfect subjunctive used absolutely.',
        lines: [
          { form: 'ablatus fuerit', sound: 'ab-LAH-toos FWEH-reet', gloss: 'when he has been taken away' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem is a common connective; give it a gloss each time it appears.',
        lines: [
          { form: 'tui autem', sound: 'TOO-ee OW-tem', gloss: 'but your' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Venient mean?', answer: 'It means they will come.' },
      { prompt: 'What does ablatus fuerit mean?', answer: 'It means when he has been taken away.' },
    ],
  },
  {
    slug: 'luke-more-5-37',
    title: 'New wine and old skins',
    aim: 'Read a purpose clause built with a future passive participle and est.',
    practices: ['Say the sound of mittendum est aloud.', 'Find the two words joined by et in verse 38.'],
    passage: { reference: 'Luke 5:37–39', href: '/word/read?book=Luke&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A duty in the passive', body: 'In vinum novum in utres novos mittendum est the form mittendum is a future passive participle agreeing with vinum, and est completes it. Together they say the new wine is to be put, that is, must be put, into new skins. The same pattern appears in Latin outside the Bible, and Allen and Greenough treats it under the gerundive.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The participle carries the stress on its second syllable.',
        lines: [
          { form: 'in utres novos mittendum est', sound: 'in OO-tres NOH-vos mit-TEN-doom est', gloss: 'it is to be put into new skins', note: 'mittendum agrees with vinum, not with utres.' },
        ],
      },
      {
        title: 'Contrast the two verses',
        body: 'Verse 37 states the failure; verse 38 states the duty.',
        lines: [
          { form: 'rumpet vinum novum utres', sound: 'ROOM-pet VEE-noom NOH-voom OO-tres', gloss: 'the new wine will burst the skins' },
          { form: 'dicit enim: Vetus melius est', sound: 'DEE-cheet EH-neem VEH-toos MEH-lee-oos est', gloss: 'for he says: the old is better', note: 'enim gives the reason and is glossed for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does mittendum est express in verse 38?', answer: 'It expresses necessity: the new wine must be put into new skins.' },
      { prompt: 'What does enim mean in verse 39?', answer: 'It means for, giving the reason for what is said.' },
    ],
  },
  {
    slug: 'luke-more-6-1',
    title: 'Doing what is not allowed',
    aim: 'Recognise licet with a dative or an infinitive to say what is permitted.',
    practices: ['Say licet and non licet aloud.', 'Note what follows licet in each verse.'],
    passage: { reference: 'Luke 6:1–5', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'licet and what follows it', body: 'Licet is an impersonal verb meaning it is permitted. In quid facitis quod non licet in sabbatis the clause quod non licet means what is not allowed. In quos non licet manducare the infinitive manducare completes licet: which it is not lawful to eat. Bennett describes licet among impersonal verbs.' },
    ],
    steps: [
      {
        title: 'The question of the Pharisees',
        body: 'The relative clause names the action judged unlawful.',
        lines: [
          { form: 'quod non licet in sabbatis', sound: 'kwod non LEE-chet in SAB-bah-tees', gloss: 'what is not permitted on the sabbaths', note: 'c before e is soft, so licet sounds LEE-chet.' },
        ],
      },
      {
        title: 'licet with an infinitive',
        body: 'Here licet is completed by manducare.',
        lines: [
          { form: 'quos non licet manducare', sound: 'kwos non LEE-chet man-doo-KAH-reh', gloss: 'which it is not permitted to eat' },
          { form: 'nisi tantum sacerdotibus', sound: 'NEE-zee TAN-toom sah-cher-DOH-tee-boos', gloss: 'except only for the priests', note: 'sacerdotibus is dative: permitted to the priests.' },
        ],
      },
      {
        title: 'The opening of the scene',
        body: 'Autem marks a step in the story and is glossed now.',
        lines: [
          { form: 'Factum est autem in sabbato secundo', sound: 'FAK-toom est OW-tem in SAB-bah-toh se-KOON-doh', gloss: 'and it came about now on the second sabbath', note: 'autem is a mild connective, here now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does licet mean?', answer: 'It means it is permitted or it is lawful.' },
      { prompt: 'Which word completes licet in quos non licet manducare?', answer: 'The infinitive manducare completes it.' },
    ],
  },
  {
    slug: 'luke-more-6-6',
    title: 'The withered hand',
    aim: 'Notice how a purpose clause with ut takes the subjunctive.',
    practices: ['Say invenirent unde accusarent aloud.', 'Find the two subjunctive verbs in verse 7.'],
    passage: { reference: 'Luke 6:6–11', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'ut with the subjunctive', body: 'In ut invenirent unde accusarent eum the word ut introduces a purpose: so that they might find a reason to accuse him. Both invenirent and accusarent are subjunctive. Latin purpose clauses of this shape are set out in Allen and Greenough.' },
    ],
    steps: [
      {
        title: 'The purpose of the watchers',
        body: 'The main verb observabant is indicative; the purpose is subjunctive.',
        lines: [
          { form: 'ut invenirent unde accusarent eum', sound: 'oot in-veh-nee-RENT OON-deh ah-koo-SAH-rent EH-oom', gloss: 'so that they might find a reason to accuse him', note: 'unde here means a ground or reason, not a place.' },
        ],
      },
      {
        title: 'The command and the cure',
        body: 'Two imperatives frame the healing.',
        lines: [
          { form: 'Extende manum tuam', sound: 'ek-STEN-deh MAH-noom TOO-ahm', gloss: 'stretch out your hand' },
          { form: 'et restituta est manus ejus', sound: 'et res-tee-TOO-tah est MAH-noos EH-yoos', gloss: 'and his hand was restored', note: 'restituta est is perfect passive.' },
        ],
      },
      {
        title: 'A new sabbath',
        body: 'Autem opens the scene and is glossed now.',
        lines: [
          { form: 'Factum est autem in alio sabbato', sound: 'FAK-toom est OW-tem in AH-lee-oh SAB-bah-toh', gloss: 'and it came about now on another sabbath', note: 'autem is a mild connective, here now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why are invenirent and accusarent subjunctive?', answer: 'They sit in a purpose clause introduced by ut.' },
      { prompt: 'What does unde mean in verse 7?', answer: 'It means a reason or ground for accusation.' },
    ],
  },
  {
    slug: 'luke-more-6-12',
    title: 'Praying through the night',
    aim: 'Read a purpose clause with orare after a verb of motion.',
    practices: ['Say exiit in montem orare aloud.', 'Name the two accusative names in verse 14.'],
    passage: { reference: 'Luke 6:12–14', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Motion and purpose', body: 'In exiit in montem orare the verb exiit means he went out, and the infinitive orare states the purpose: to pray. Latin often uses an infinitive after a verb of motion instead of ut with the subjunctive. Bennett covers this use of the infinitive.' },
    ],
    steps: [
      {
        title: 'Going out to pray',
        body: 'The infinitive is not a command here; it gives the reason for going.',
        lines: [
          { form: 'exiit in montem orare', sound: 'EK-see-it in MON-tem oh-RAH-reh', gloss: 'he went out onto the mountain to pray' },
          { form: 'et erat pernoctans in oratione Dei', sound: 'et EH-rat per-nok-TANS in oh-rah-tsee-OH-neh DEH-ee', gloss: 'and he was spending the night in prayer to God', note: 'pernoctans is a present participle.' },
        ],
      },
      {
        title: 'Choosing the twelve',
        body: 'The relative clause names them apostles.',
        lines: [
          { form: 'et elegit duodecim ex ipsis', sound: 'et eh-LEH-jeet DOO-oh-deh-cheem eks IP-sees', gloss: 'and he chose twelve from among them', note: 'g before i is soft, so elegit sounds eh-LEH-jeet.' },
          { form: 'quos et apostolos nominavit', sound: 'kwos et ah-POS-toh-los noh-mee-NAH-veet', gloss: 'whom he also named apostles' },
        ],
      },
      {
        title: 'In those days',
        body: 'Autem opens the scene and is glossed now.',
        lines: [
          { form: 'Factum est autem in illis diebus', sound: 'FAK-toom est OW-tem in IL-lees DEE-eh-boos', gloss: 'and it came about now in those days', note: 'autem is a mild connective, here now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive orare express after exiit?', answer: 'It expresses purpose: he went out in order to pray.' },
      { prompt: 'What does pernoctans describe?', answer: 'It describes Jesus spending the night in prayer.' },
    ],
  },
  {
    slug: 'luke-more-6-15',
    title: 'Two more names and a traitor',
    aim: 'Learn to read the relative clause qui vocatur and the perfect fuit in a list of names.',
    practices: ['Say the two names with soft c and gn: Matthæum, Thomam.', 'Read the relative clause qui vocatur Zelotes aloud.'],
    passage: { reference: 'Luke 6:15–16', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative qui and the verb vocatur', body: 'Qui is the relative pronoun, here meaning who. Vocatur is a passive verb, is called. Together qui vocatur Zelotes means who is called Zelotes. The perfect fuit means was; it is the same verb as est but in the past.' },
    ],
    steps: [
      {
        title: 'Hear the names',
        body: 'Read each name with Clementine sounds. Matthæum has t before h, so it is mat-TAY-oom. Thomam has th as t: TOH-mahm. Jacobum has soft c before o? No, c before o is hard k: yah-KOH-boom.',
        lines: [
          { form: 'Matthæum', sound: 'mat-TEH-oom', gloss: 'Matthew' },
          { form: 'Thomam', sound: 'TOH-mahm', gloss: 'Thomas' },
          { form: 'Jacobum', sound: 'yah-KOH-boom', gloss: 'James' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'Qui vocatur introduces the name by which Simon is known. The verb vocatur is passive: he is called. Zelotes is the name given.',
        lines: [
          { form: 'qui vocatur Zelotes', sound: 'kwee vo-KAH-toor dzeh-LOH-tehs', gloss: 'who is called Zelotes' },
        ],
      },
      {
        title: 'The traitor',
        body: 'Fuit is the perfect of the verb to be, so it means was. Proditor means traitor. The clause qui fuit proditor tells what Judas became.',
        lines: [
          { form: 'qui fuit proditor', sound: 'kwee FOO-eet PROH-dee-tor', gloss: 'who was a traitor' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the passive verb vocatur mean in qui vocatur Zelotes?', answer: 'It means is called, so the phrase means who is called Zelotes.' },
      { prompt: 'What tense is fuit, and what does it mean?', answer: 'Fuit is perfect and means was.' },
    ],
  },
  {
    slug: 'luke-more-6-17',
    title: 'Coming down to the plain',
    aim: 'Notice the present participle descendens and the purpose clause with ut.',
    practices: ['Read descendens cum illis aloud, keeping the soft sc in descendens.', 'Say the purpose clause ut audirent eum.'],
    passage: { reference: 'Luke 6:17–19', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The participle descendens', body: 'Descendens is a present participle meaning coming down or descending. It agrees with the subject of stetit, so the sentence says he came down and stood. The sc in descendens is pronounced sh in Clementine Latin.' },
    ],
    steps: [
      {
        title: 'The participle and its phrase',
        body: 'Descendens cum illis means coming down with them. The participle describes the action that precedes stetit, he stood.',
        lines: [
          { form: 'descendens cum illis', sound: 'deh-SHEN-dehns koom EEL-lees', gloss: 'coming down with them' },
          { form: 'stetit in loco campestri', sound: 'STEH-teet een LOH-koh kahm-PEHS-tree', gloss: 'he stood in a level place' },
        ],
      },
      {
        title: 'Purpose with ut',
        body: 'Ut audirent eum means that they might hear him. Ut introduces a purpose, and audirent is an imperfect subjunctive.',
        lines: [
          { form: 'ut audirent eum', sound: 'oot ow-DEE-rehnt EH-oom', gloss: 'to hear him' },
        ],
      },
      {
        title: 'The crowd and the sick',
        body: 'Turba and multitudo are both words for a crowd. The relative clause qui venerant describes those who had come. Venerant is pluperfect, had come.',
        lines: [
          { form: 'turba discipulorum ejus', sound: 'TOOR-bah dee-shee-poo-LOH-room EH-yoos', gloss: 'the crowd of his disciples' },
          { form: 'qui venerant', sound: 'kwee VEH-neh-rahnt', gloss: 'who had come' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle descendens mean, and with what does it agree?', answer: 'It means coming down and agrees with the subject of stetit, the one who stood.' },
      { prompt: 'What does ut audirent eum express?', answer: 'It expresses purpose: to hear him.' },
    ],
  },
  {
    slug: 'luke-more-6-20',
    title: 'Blessed are the poor',
    aim: 'Learn the beatitude form Beati with a noun and a quia clause.',
    practices: ['Say Beati pauperes aloud, noting the soft c? No c here; note the ti in Beati is ts.', 'Read the whole verse with clear pauses at the colon.'],
    passage: { reference: 'Luke 6:20–23', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Beati and the quia clause', body: 'Beati is a plural adjective meaning blessed. It agrees with pauperes, poor. The quia clause gives the reason: quia vestrum est regnum Dei, for the kingdom of God is yours. In Clementine Latin, ti before a vowel is pronounced ts when unstressed, so Beati is beh-AH-tsee.' },
    ],
    steps: [
      {
        title: 'The blessing formula',
        body: 'Beati pauperes is a beatitude: Blessed are the poor. The adjective comes first for emphasis.',
        lines: [
          { form: 'Beati pauperes', sound: 'beh-AH-tsee POW-peh-rehs', gloss: 'blessed are the poor' },
        ],
      },
      {
        title: 'The reason with quia',
        body: 'Quia introduces the reason for the blessing. Vestrum est regnum Dei means the kingdom of God is yours.',
        lines: [
          { form: 'quia vestrum est regnum Dei', sound: 'KWEE-ah VEH-stroom ehst REH-nyoom DEH-ee', gloss: 'for the kingdom of God is yours' },
        ],
      },
      {
        title: 'The word enim',
        body: 'Enim is a postpositive particle meaning for; it stands second in its clause. In ecce enim merces vestra multa est in cælo it marks the reason just given.',
        lines: [
          { form: 'ecce enim merces vestra multa est in cælo', sound: 'EHT-cheh EH-neem MEHR-chehs VEH-strah MOOL-tah ehst een CHEH-loh', gloss: 'for behold, your reward is great in heaven' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Beati pauperes mean?', answer: 'It means Blessed are the poor.' },
      { prompt: 'What is the function of the quia clause in this verse?', answer: 'It gives the reason for the blessing: for the kingdom of God is yours.' },
    ],
  },
  {
    slug: 'luke-more-6-24',
    title: 'Woe to the rich',
    aim: 'Learn the interjection væ with the dative and the contrast with beati.',
    practices: ['Say væ vobis divitibus aloud, giving væ its full sound.', 'Read the verse with attention to the dative forms vobis and divitibus.'],
    passage: { reference: 'Luke 6:24–26', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Væ with the dative', body: 'Væ is an interjection meaning woe. It is followed by a dative: vobis, to you, and divitibus, to the rich. This is the opposite of the blessing Beati. The quia clause again gives the reason: quia habetis consolationem vestram, for you have your consolation.' },
    ],
    steps: [
      {
        title: 'The woe formula',
        body: 'Væ vobis divitibus means Woe to you who are rich. The dative vobis is plural, and divitibus agrees with it.',
        lines: [
          { form: 'væ vobis divitibus', sound: 'veh VOH-bees dee-VEE-tee-boos', gloss: 'woe to you who are rich' },
        ],
      },
      {
        title: 'The reason with quia',
        body: 'Quia habetis consolationem vestram gives the reason for the woe: you have your consolation now.',
        lines: [
          { form: 'quia habetis consolationem vestram', sound: 'KWEE-ah hah-BEH-tees kon-soh-lah-tsee-OH-nem VEH-strahm', gloss: 'for you have your consolation' },
        ],
      },
      {
        title: 'The contrast with the blessed',
        body: 'The same pattern appears in the blessings, but here it is reversed. Compare Beati pauperes with væ vobis divitibus. The particle enim appears in the next verse, marking the reason.',
        lines: [
          { form: 'væ vobis', sound: 'veh VOH-bees', gloss: 'woe to you' },
          { form: 'secundum hæc enim faciebant pseudoprophetis patres eorum', sound: 'seh-KOON-doom ehk EH-neem fah-CHEE-eh-bahnt pseh-oo-doh-proh-FEH-tees PAH-trehs eh-OH-room', gloss: 'for their fathers did the same to the false prophets' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case follows the interjection væ?', answer: 'The dative, as in vobis and divitibus.' },
      { prompt: 'What does the quia clause in this verse explain?', answer: 'It explains the reason for the woe: you have your consolation.' },
    ],
  },
  {
    slug: 'luke-more-6-27',
    title: 'Loving enemies and giving freely',
    aim: 'Recognize imperative forms and the dative of the person addressed.',
    practices: ['Find the imperative verbs in the verse.', 'Identify the dative pronouns and nouns that receive the command.'],
    passage: { reference: 'Luke 6:27–31', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperatives and datives', body: 'Imperatives give commands. The dative marks the person to whom something is done or given. In this verse, forms like diligite and benefacite are plural imperatives, and vobis is the dative plural \'to you.\'' },
    ],
    steps: [
      {
        title: 'Hear the commands',
        body: 'The plural imperatives address a group.',
        lines: [
          { form: 'diligite', sound: 'dee-LEE-jee-teh', gloss: 'love (plural imperative)' },
          { form: 'benefacite', sound: 'beh-neh-FAH-chee-teh', gloss: 'do good (plural imperative)' },
        ],
      },
      {
        title: 'See the dative',
        body: 'The dative shows the person addressed or affected.',
        lines: [
          { form: 'vobis', sound: 'VOH-bees', gloss: 'to you (dative plural)' },
          { form: 'his', sound: 'his', gloss: 'to those (dative plural)' },
          { form: 'Omni autem petenti te', sound: 'OM-nee OW-tem peh-TEN-tee teh', gloss: 'but to everyone who asks you (autem = but)' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is vobis in this verse?', answer: 'It is dative plural, meaning \'to you.\'' },
      { prompt: 'What kind of verb is diligite?', answer: 'It is a plural imperative meaning \'love.\'' },
    ],
  },
  {
    slug: 'luke-more-6-32',
    title: 'Conditional clauses with si',
    aim: 'Understand simple conditional sentences introduced by si.',
    practices: ['Locate the si clause and its main clause.', 'Note the tense of the verb in each clause.'],
    passage: { reference: 'Luke 6:32–36', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Si clauses', body: 'A clause beginning with si states a condition. The main clause gives the result or question. In this verse, si diligitis introduces the condition, and the question quæ vobis est gratia? follows.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Si introduces the condition.',
        lines: [
          { form: 'si diligitis', sound: 'see dee-LEE-jee-tees', gloss: 'if you love' },
        ],
      },
      {
        title: 'The question',
        body: 'The main clause asks about the result.',
        lines: [
          { form: 'quæ vobis est gratia', sound: 'kweh VOH-bees est GRAH-tee-ah', gloss: 'what grace is there for you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si introduce?', answer: 'It introduces a condition, meaning \'if.\'' },
      { prompt: 'What is the main clause in the first sentence?', answer: 'The main clause is the question quæ vobis est gratia.' },
    ],
  },
  {
    slug: 'luke-more-6-37',
    title: 'Prohibitions with nolite',
    aim: 'Learn to express negative commands with nolite and the infinitive.',
    practices: ['Find the prohibitions in the verse.', 'Identify the infinitive that follows nolite.'],
    passage: { reference: 'Luke 6:37–38', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Nolite with infinitive', body: 'A negative command to a group is often expressed with nolite, the plural imperative of \'be unwilling,\' followed by an infinitive. Here nolite judicare means \'do not judge.\'' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'Nolite plus infinitive gives a negative command.',
        lines: [
          { form: 'Nolite judicare', sound: 'NOH-lee-teh yoo-dee-KAH-reh', gloss: 'do not judge' },
          { form: 'nolite condemnare', sound: 'NOH-lee-teh kon-dem-NAH-reh', gloss: 'do not condemn' },
        ],
      },
      {
        title: 'Positive commands',
        body: 'Positive commands use the imperative alone.',
        lines: [
          { form: 'Dimitte', sound: 'dee-MEET-teh', gloss: 'forgive (singular imperative)' },
          { form: 'Date', sound: 'DAH-teh', gloss: 'give (plural imperative)' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is a negative command formed with nolite?', answer: 'Nolite is followed by an infinitive, as in nolite judicare.' },
      { prompt: 'What does Dimitte mean?', answer: 'It is a singular imperative meaning \'forgive.\'' },
    ],
  },
  {
    slug: 'luke-more-6-39',
    title: 'Questions with numquid and nonne',
    aim: 'Recognize question particles that expect a negative or positive answer.',
    practices: ['Find the questions in the verse.', 'Note which particle introduces each question.'],
    passage: { reference: 'Luke 6:39–42', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Numquid and nonne', body: 'Numquid introduces a question expecting the answer \'no.\' Nonne introduces a question expecting the answer \'yes.\' In this verse, Numquid potest...? expects \'no,\' and nonne ambo...? expects \'yes.\'' },
    ],
    steps: [
      {
        title: 'Expecting no',
        body: 'Numquid signals a negative answer.',
        lines: [
          { form: 'Numquid potest', sound: 'NOOM-kweed POH-test', gloss: 'can he? (expecting no)' },
        ],
      },
      {
        title: 'Expecting yes',
        body: 'Nonne signals a positive answer.',
        lines: [
          { form: 'nonne ambo', sound: 'NON-neh AHM-boh', gloss: 'do not both? (expecting yes)' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a common connective meaning \'but\' or \'however.\'',
        lines: [
          { form: 'Dicebat autem illis', sound: 'DEE-cheh-bat OW-tem EEL-lees', gloss: 'but he was saying to them (autem = but)' },
        ],
      },
    ],
    checks: [
      { prompt: 'What answer does numquid expect?', answer: 'It expects the answer \'no.\'' },
      { prompt: 'What answer does nonne expect?', answer: 'It expects the answer \'yes.\'' },
    ],
  },
  {
    slug: 'luke-more-6-43',
    title: 'Trees and their fruit',
    aim: 'Learn to read a simple statement about a tree and its fruit, and meet the word enim.',
    practices: ['Read the phrase arbor bona aloud, stressing BO-nah.', 'Find the two forms of fructus in the verse.'],
    passage: { reference: 'Luke 6:43–45', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The word enim', body: 'Enim is a small word that gives a reason or explanation. It is usually not the first word in its clause. Here it links the statement to what came before. Give it a gloss like \'for\' or \'indeed\'.' },
    ],
    steps: [
      {
        title: 'A tree and its fruit',
        body: 'The verse sets a good tree against a bad tree. Notice how the adjective agrees with its noun, and find enim in the opening clause.',
        lines: [
          { form: 'Non est enim arbor bona', sound: 'nohn est EH-neem AR-bor BOH-nah', gloss: 'for a good tree is not', note: 'enim is glossed \'for\'; arbor is feminine, so the adjective is bona.' },
          { form: 'fructus malos', sound: 'FROOK-toos MAH-lohs', gloss: 'bad fruits', note: 'fructus here is accusative plural.' },
        ],
      },
      {
        title: 'The second half',
        body: 'The second half repeats the pattern with the opposite adjectives.',
        lines: [
          { form: 'arbor mala', sound: 'AR-bor MAH-lah', gloss: 'a bad tree' },
          { form: 'fructum bonum', sound: 'FROOK-toom BOH-noom', gloss: 'good fruit', note: 'fructum is accusative singular.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does enim usually signal?', answer: 'It gives a reason or explanation, often glossed \'for\'.' },
      { prompt: 'Why is the adjective bona feminine?', answer: 'Because arbor is feminine.' },
    ],
  },
  {
    slug: 'luke-more-6-46',
    title: 'Calling and doing',
    aim: 'Notice how a question is formed and how autem moves the story along.',
    practices: ['Read the question aloud with rising intonation.', 'Find autem and give it a gloss.'],
    passage: { reference: 'Luke 6:46–49', href: '/word/read?book=Luke&chapter=6&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Asking a question', body: 'Latin often asks a question by word order and tone rather than by a special word. Here Quid begins the question. The verb vocatis comes later. Autem is a linking word; gloss it \'but\' or \'however\'.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The question addresses people directly. The verb is second person plural.',
        lines: [
          { form: 'Quid autem vocatis me', sound: 'kweed OW-tem vo-KAH-tees meh', gloss: 'But why do you call me', note: 'Quid is the question word; autem is glossed \'but\'; vocatis is \'you call\'.' },
          { form: 'Domine, Domine', sound: 'DOH-mee-neh DOH-mee-neh', gloss: 'Lord, Lord', note: 'The repeated vocative adds emphasis.' },
        ],
      },
      {
        title: 'The contrast',
        body: 'The second clause contrasts calling with doing.',
        lines: [
          { form: 'et non facitis', sound: 'et nohn fah-CHEE-tees', gloss: 'and you do not do', note: 'facitis is second person plural.' },
          { form: 'quæ dico', sound: 'kweh DEE-koh', gloss: 'what I say', note: 'dico is first person singular.' },
        ],
      },
      {
        title: 'The reason given',
        body: 'The closing verse of the passage adds enim to mark a reason.',
        lines: [
          { form: 'fundata enim erat super petram', sound: 'foon-DAH-tah EH-neem EH-raht SOO-per PEH-tram', gloss: 'for it had been founded on rock', note: 'enim is glossed \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word begins the question?', answer: 'Quid, meaning \'why\' or \'what\'.' },
      { prompt: 'What does autem do in this sentence?', answer: 'It links the question to the previous saying, glossed \'but\' or \'however\'.' },
    ],
  },
  {
    slug: 'luke-more-7-1',
    title: 'A centurion\'s servant',
    aim: 'Meet the imperfect tense and see how a request is made.',
    practices: ['Read erat moriturus aloud and note the two parts.', 'Find the infinitive after rogans.'],
    passage: { reference: 'Luke 7:1–5', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect tense', body: 'The imperfect tense describes a state or ongoing action in the past. Erat means \'was\'. Moriturus is a future participle; together they mean \'was about to die\'. The imperfect often sets the scene.' },
    ],
    steps: [
      {
        title: 'The servant\'s condition',
        body: 'The servant is described with an imperfect verb and a participle.',
        lines: [
          { form: 'Centurionis autem cujusdam servus', sound: 'chen-too-ree-OH-nees OW-tem koo-YOOS-dahm SER-voos', gloss: 'but a certain centurion\'s servant', note: 'autem is glossed \'but\'.' },
          { form: 'erat moriturus', sound: 'EH-raht moh-ree-TOO-roos', gloss: 'was about to die', note: 'erat is imperfect of sum; moriturus is a future participle.' },
        ],
      },
      {
        title: 'The request',
        body: 'The centurion sends elders to ask Jesus to come.',
        lines: [
          { form: 'misit ad eum seniores', sound: 'MEE-seet ahd eh-oom seh-nee-OH-rehs', gloss: 'he sent elders to him' },
          { form: 'diligit enim gentem nostram', sound: 'DEE-lee-jeet EH-neem JEN-tem NOHS-tram', gloss: 'for he loves our nation', note: 'enim is glossed \'for\'; g before e is pronounced j.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is erat?', answer: 'It is imperfect, meaning \'was\'.' },
      { prompt: 'What does enim mean here?', answer: 'It gives the reason, glossed \'for\'.' },
    ],
  },
  {
    slug: 'luke-more-7-6',
    title: 'A word of command',
    aim: 'See how a command is given and how the passive is used.',
    practices: ['Read dic verbo aloud and note the imperative.', 'Find the passive form sanabitur.'],
    passage: { reference: 'Luke 7:6–10', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperative', body: 'A command can be given with the imperative mood. Dic means \'say!\' and is the singular imperative of dico. The passive sanabitur means \'will be healed\'.' },
    ],
    steps: [
      {
        title: 'The centurion\'s words',
        body: 'The centurion asks Jesus to speak a word of healing.',
        lines: [
          { form: 'Jesus autem ibat cum illis', sound: 'YEH-soos OW-tem EE-baht koom EEL-lees', gloss: 'but Jesus was going with them', note: 'autem is glossed \'but\'.' },
          { form: 'non enim sum dignus', sound: 'nohn EH-neem soom DEEN-yoos', gloss: 'for I am not worthy', note: 'enim is glossed \'for\'; gn is pronounced ny.' },
        ],
      },
      {
        title: 'Authority',
        body: 'The centurion explains his own authority with commands.',
        lines: [
          { form: 'dic verbo', sound: 'deek VER-boh', gloss: 'say with a word', note: 'dic is imperative; verbo is ablative.' },
          { form: 'sanabitur puer meus', sound: 'sah-nah-BEE-toor POO-er MEH-oos', gloss: 'my servant will be healed', note: 'sanabitur is future passive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is dic?', answer: 'It is imperative, giving a command.' },
      { prompt: 'What does sanabitur mean?', answer: 'It is future passive: \'will be healed\'.' },
    ],
  },
  {
    slug: 'luke-more-7-11',
    title: 'A widow\'s only son at the gate',
    aim: 'Read the scene at Naim and learn how a relative clause with quæ names a town.',
    practices: ['Say the soft c in civitatem and civitatis aloud.', 'Point out the relative pronoun in the phrase about Naim.'],
    passage: { reference: 'Luke 7:11–13', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Naming with a relative pronoun', body: 'The town is named by a short clause: in civitatem quæ vocatur Naim, into the city which is called Naim. The form quæ is the feminine relative pronoun, agreeing with civitatem, and vocatur is passive, is called. Latin often names a place this way rather than with an apposition. Allen and Greenough treats the relative pronoun in agreement with its antecedent.' },
    ],
    steps: [
      {
        title: 'Hear the city clause',
        body: 'Read the clause slowly; the relative word agrees with the noun it describes.',
        lines: [
          { form: 'in civitatem quæ vocatur Naim', sound: 'in chee-vee-TAH-tem kweh vo-KAH-toor NAH-im', gloss: 'into the city which is called Naim', note: 'quæ is feminine, matching civitatem.' },
        ],
      },
      {
        title: 'Hear the crowd and the mother',
        body: 'Two more phrases set the scene.',
        lines: [
          { form: 'turba copiosa', sound: 'TOOR-bah ko-pee-OH-sah', gloss: 'a large crowd' },
          { form: 'filius unicus matris suæ', sound: 'FEE-lee-oos OO-nee-koos MAH-trees SOO-eh', gloss: 'the only son of his mother', note: 'suæ agrees with matris, his mother\'s.' },
        ],
      },
      {
        title: 'Hear the transition with autem',
        body: 'The narrative moves to the next scene with autem.',
        lines: [
          { form: 'Cum autem appropinquaret portæ civitatis', sound: 'koom OW-tem ah-pro-pin-KWAH-ret POR-teh chee-vee-TAH-tees', gloss: 'when he approached the gate of the city', note: 'autem is a connecting particle, here glossed as \'now\' or \'moreover\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quæ agree with in the phrase about Naim?', answer: 'It agrees with civitatem, the feminine noun it describes.' },
      { prompt: 'How is vocatur best glossed here?', answer: 'It is passive: is called.' },
    ],
  },
  {
    slug: 'luke-more-7-14',
    title: 'He touched the bier and spoke',
    aim: 'Notice how a present imperative gives a direct command.',
    practices: ['Read surge aloud with a soft g before e.', 'Find the imperative in the words to the young man.'],
    passage: { reference: 'Luke 7:14–17', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The present imperative', body: 'The command to the young man is one word: surge, rise. This is the present imperative of a verb meaning rise up, and it gives a direct, immediate order. Latin commands often stand alone, without a pronoun, because the ending already shows who is addressed. Bennett describes the imperative mood in brief.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'The address comes first, then the command.',
        lines: [
          { form: 'Adolescens, tibi dico, surge', sound: 'ah-do-LESH-ens TEE-bee DEE-ko SOOR-jeh', gloss: 'Young man, I say to you, rise', note: 'dico is present, I say; surge is the command.' },
        ],
      },
      {
        title: 'Hear what followed',
        body: 'The dead man responds and is given back.',
        lines: [
          { form: 'resedit qui erat mortuus', sound: 'reh-SEH-deet kwee EH-raht MOR-too-oos', gloss: 'the one who was dead sat up' },
          { form: 'dedit illum matri suæ', sound: 'DEH-deet EEL-loom MAH-tree SOO-eh', gloss: 'he gave him to his mother' },
        ],
      },
      {
        title: 'Hear the crowd\'s reaction with autem',
        body: 'The narrative continues with autem.',
        lines: [
          { form: 'Accepit autem omnes timor', sound: 'ah-TCHEH-peet OW-tem OM-nes TEE-mor', gloss: 'but fear seized them all', note: 'autem is a connecting particle, here glossed as \'but\' or \'moreover\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the command to the young man?', answer: 'Surge, meaning rise.' },
      { prompt: 'Why does surge need no separate word for you?', answer: 'The verb ending already shows that one person is addressed.' },
    ],
  },
  {
    slug: 'luke-more-7-18',
    title: 'Two disciples sent to ask',
    aim: 'Read the question put to Jesus and learn the pair an ... an, whether ... or.',
    practices: ['Say the question aloud, pausing at an.', 'Identify the two alternatives joined by an.'],
    passage: { reference: 'Luke 7:18–23', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An asking whether or', body: 'The messengers ask: Tu es qui venturus es, an alium exspectamus? Are you the one who is to come, or are we waiting for another? The word an introduces the second half of a double question, so the pair means whether ... or. It is not a simple or between nouns. Allen and Greenough covers double questions under the particle an.' },
    ],
    steps: [
      {
        title: 'Hear the question',
        body: 'The first half asks about Jesus; an turns to the alternative.',
        lines: [
          { form: 'Tu es qui venturus es', sound: 'too es kwee ven-TOO-roos es', gloss: 'Are you the one who is to come', note: 'venturus is a future participle, about to come.' },
          { form: 'an alium exspectamus', sound: 'ahn AH-lee-oom ek-SPEK-tah-moos', gloss: 'or are we waiting for another', note: 'an marks the second alternative.' },
        ],
      },
      {
        title: 'Hear the report',
        body: 'The disciples first carry the news.',
        lines: [
          { form: 'nuntiaverunt Joanni discipuli ejus', sound: 'noon-tsee-ah-VEH-roont yo-AHN-nee dee-SHEE-poo-lee EH-yoos', gloss: 'his disciples reported to John', note: 'Joanni is dative, the person told.' },
        ],
      },
      {
        title: 'Hear the particle autem',
        body: 'The narrative continues with autem.',
        lines: [
          { form: 'Cum autem venissent ad eum viri', sound: 'koom OW-tem veh-NEES-sent ahd EH-oom VEE-ree', gloss: 'when the men had come to him', note: 'autem is a connecting particle, here glossed as \'now\' or \'moreover\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does an do in this question?', answer: 'It introduces the second alternative, giving the sense whether ... or.' },
      { prompt: 'Who is told the news in verse 18?', answer: 'John, in the dative Joanni.' },
    ],
  },
  {
    slug: 'luke-more-7-24',
    title: 'A reed shaken by the wind',
    aim: 'Read the questions about John and learn how quid with a verb asks what.',
    practices: ['Read the three questions in a row.', 'Note the participle agitatam describing the reed.'],
    passage: { reference: 'Luke 7:24–28', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quid asking what', body: 'Jesus asks the crowd: Quid existis in desertum videre? What did you go out into the desert to see? The word quid is the neuter form used to ask what, and it stands first in the question. The same question is repeated with different objects. Lewis and Short lists quid among the forms of the interrogative pronoun.' },
    ],
    steps: [
      {
        title: 'Hear the question and its object',
        body: 'The question is repeated; each time a new object follows videre.',
        lines: [
          { form: 'Quid existis in desertum videre', sound: 'kweed ek-SEES-tees in deh-SEHR-toom vee-DEH-reh', gloss: 'What did you go out into the desert to see', note: 'videre is the infinitive, to see.' },
          { form: 'arundinem vento agitatam', sound: 'ah-ROON-dee-nem VEN-toh ah-jee-TAH-tahm', gloss: 'a reed shaken by the wind', note: 'vento is ablative, by the wind.' },
        ],
      },
      {
        title: 'Hear the greater statement',
        body: 'The passage ends by comparing John with the kingdom.',
        lines: [
          { form: 'major inter natos mulierum propheta Joanne Baptista nemo est', sound: 'MAH-yor EEN-ter NAH-tohs moo-lee-EH-room pro-FEH-tah yo-AHN-neh bap-TEES-tah NEH-mo est', gloss: 'among those born of women no prophet is greater than John the Baptist', note: 'Joanne Baptista is ablative after major, greater than.' },
        ],
      },
      {
        title: 'Hear enim and autem',
        body: 'The passage includes two common particles.',
        lines: [
          { form: 'Dico enim vobis', sound: 'DEE-ko EH-neem VO-bees', gloss: 'For I say to you', note: 'enim is a causal particle, here glossed as \'for\'.' },
          { form: 'qui autem minor est in regno Dei', sound: 'kwee OW-tem MEE-nor est in REH-nyo DEH-ee', gloss: 'but the one who is lesser in the kingdom of God', note: 'autem is a connecting particle, here glossed as \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid ask in these questions?', answer: 'It asks what, standing first in the question.' },
      { prompt: 'What case is vento, and why?', answer: 'Ablative, expressing the means: by the wind.' },
    ],
  },
  {
    slug: 'luke-more-7-29',
    title: 'The people justify God',
    aim: 'Recognize the passive participle in -ti and the ablative of means with baptismo.',
    practices: ['Find the passive participle that modifies populus.', 'Name the case and function of baptismo.'],
    passage: { reference: 'Luke 7:29–30', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive participles and means', body: 'The form baptizati is a passive participle meaning \'having been baptized.\' It agrees with the subject. The phrase baptismo Joannis uses the ablative to name the means: \'with the baptism of John.\'' },
    ],
    steps: [
      {
        title: 'The participle baptizati',
        body: 'This participle describes the people and the publicans. It is passive: they were baptized.',
        lines: [
          { form: 'baptizati', sound: 'bahp-tee-DZAH-tee', gloss: 'having been baptized', note: 'passive participle, nominative plural' },
        ],
      },
      {
        title: 'The ablative of means',
        body: 'The ablative without a preposition can name the means or instrument.',
        lines: [
          { form: 'baptismo Joannis', sound: 'bahp-TEES-moh yoh-AHN-nees', gloss: 'with the baptism of John', note: 'ablative of means' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a conjunction that often marks a contrast or a new development. Here it introduces the Pharisees and lawyers as a contrasting group.',
        lines: [
          { form: 'Pharisæi autem', sound: 'fah-ree-SEH-ee OW-tehm', gloss: 'but the Pharisees', note: 'autem is a contrasting conjunction' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle baptizati agree with?', answer: 'It agrees with populus and publicani, the ones who were baptized.' },
      { prompt: 'What case is baptismo and why?', answer: 'It is ablative because it names the means by which they were baptized.' },
    ],
  },
  {
    slug: 'luke-more-7-31',
    title: 'Similes to children in the market',
    aim: 'Use the dative with similes and recognize the perfect tense forms cantavimus and plorastis.',
    practices: ['Identify the case of pueris after similes.', 'Parse cantavimus and plorastis.'],
    passage: { reference: 'Luke 7:31–35', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative with similes', body: 'The adjective similes \'similar\' takes a dative: similes pueris means \'like children.\' The dative names the thing compared.' },
    ],
    steps: [
      {
        title: 'Dative after similes',
        body: 'Similes sunt pueris: the children are the point of comparison, in the dative.',
        lines: [
          { form: 'similes sunt pueris', sound: 'SEE-mee-lehs soont PWEH-rees', gloss: 'they are like children', note: 'pueris is dative plural' },
        ],
      },
      {
        title: 'Perfect tense endings',
        body: 'Cantavimus and plorastis are perfect forms: \'we sang\' and \'you wept.\'',
        lines: [
          { form: 'cantavimus', sound: 'kahn-TAH-vee-moos', gloss: 'we sang', note: 'perfect, first person plural' },
          { form: 'plorastis', sound: 'ploh-RAHS-tees', gloss: 'you wept', note: 'perfect, second person plural' },
        ],
      },
      {
        title: 'The words autem and enim',
        body: 'Autem and enim are common connectives. Autem often marks a contrast or new step; enim gives a reason or explanation.',
        lines: [
          { form: 'Ait autem Dominus', sound: 'aheet OW-tehm DOH-mee-noos', gloss: 'but the Lord said', note: 'autem is a contrasting conjunction' },
          { form: 'Venit enim Joannes', sound: 'VEH-neet EH-neem yoh-AHN-nees', gloss: 'for John came', note: 'enim gives a reason' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is pueris in the dative?', answer: 'Because similes takes a dative to name what is compared.' },
      { prompt: 'What tense is cantavimus?', answer: 'It is perfect, meaning \'we sang.\'' },
    ],
  },
  {
    slug: 'luke-more-7-36',
    title: 'A woman at the Pharisee\'s house',
    aim: 'Notice the imperfect tense in rogabat and the deponent verb osculabatur.',
    practices: ['Find the imperfect verb that sets the scene.', 'Explain the form osculabatur.'],
    passage: { reference: 'Luke 7:36–38', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect for ongoing action', body: 'The imperfect tense describes action in progress or repeated. Rogabat means \'was asking\'; osculabatur means \'was kissing.\' The verb osculabatur is deponent: passive in form but active in meaning.' },
    ],
    steps: [
      {
        title: 'Imperfect rogabat',
        body: 'The -ba- marks the imperfect: rogabat is \'he was asking.\'',
        lines: [
          { form: 'Rogabat', sound: 'ROH-gah-baht', gloss: 'he was asking', note: 'imperfect, third person singular' },
        ],
      },
      {
        title: 'Deponent osculabatur',
        body: 'This verb has passive endings but active meaning: \'she was kissing.\'',
        lines: [
          { form: 'osculabatur', sound: 'oh-skoo-lah-BAH-toor', gloss: 'she was kissing', note: 'deponent, imperfect' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a conjunction that often marks a contrast or a new development. Here it introduces the Pharisee who invited Jesus.',
        lines: [
          { form: 'Rogabat autem illum', sound: 'ROH-gah-baht OW-tehm EEL-loom', gloss: 'but someone was asking him', note: 'autem is a contrasting conjunction' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperfect tense add to rogabat?', answer: 'It shows the asking as ongoing or repeated: \'he was asking.\'' },
      { prompt: 'Why is osculabatur active in meaning despite passive form?', answer: 'It is a deponent verb, which uses passive forms with active meaning.' },
    ],
  },
  {
    slug: 'luke-more-7-39',
    title: 'The Pharisee\'s silent judgment',
    aim: 'Recognize the imperfect subjunctive esset and the future perfect judicasti.',
    practices: ['Identify the mood and tense of esset.', 'Parse judicasti.'],
    passage: { reference: 'Luke 7:39–43', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Subjunctive and perfect forms', body: 'Esset is imperfect subjunctive, here in a conditional clause: si esset \'if he were.\' Judicasti is perfect: \'you judged.\'' },
    ],
    steps: [
      {
        title: 'Imperfect subjunctive esset',
        body: 'The form esset is subjunctive, used here after si for a hypothetical condition.',
        lines: [
          { form: 'si esset', sound: 'see EHS-seht', gloss: 'if he were', note: 'esset is imperfect subjunctive' },
        ],
      },
      {
        title: 'Perfect judicasti',
        body: 'The ending -isti marks the perfect: \'you judged.\'',
        lines: [
          { form: 'judicasti', sound: 'yoo-dee-KAHS-tee', gloss: 'you judged', note: 'perfect, second person singular' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem is a conjunction that often marks a contrast or a new development. Here it introduces the Pharisee who had invited Jesus.',
        lines: [
          { form: 'Videns autem pharisæus', sound: 'VEE-dehns OW-tehm fah-ree-SEH-oos', gloss: 'but the Pharisee, seeing', note: 'autem is a contrasting conjunction' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is esset and why?', answer: 'It is subjunctive because it stands in a hypothetical condition after si.' },
      { prompt: 'What tense is judicasti?', answer: 'It is perfect, meaning \'you judged.\'' },
    ],
  },
  {
    slug: 'luke-more-7-44',
    title: 'Contrasting deeds with autem',
    aim: 'Learn how autem marks a contrast between the woman\'s actions and Simon\'s.',
    practices: ['Notice how autem sets the woman\'s deeds against Simon\'s.', 'Say the phrase with autem aloud, giving it its own slight stress.'],
    passage: { reference: 'Luke 7:44–47', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Autem as a contrast marker', body: 'Autem is a common connective that often means \'but\' or \'however,\' marking a contrast with what came before. It is not a conjunction that starts a sentence but usually sits after the first word. In this passage, it highlights the difference between Simon\'s lack of hospitality and the woman\'s abundant care.' },
    ],
    steps: [
      {
        title: 'Hear the contrast',
        body: 'In each pair, Simon\'s action is stated first, then the woman\'s action is introduced with autem. The word order shows the contrast clearly.',
        lines: [
          { form: 'aquam pedibus meis non dedisti', sound: 'AH-kwam PEH-dee-boos mees nohn deh-DEES-tee', gloss: 'you did not give water for my feet' },
          { form: 'hæc autem lacrimis rigavit pedes meos', sound: 'hek OW-tem lah-KREE-mees REE-gah-weet PEH-des MEH-ohs', gloss: 'but she watered my feet with tears' },
        ],
      },
      {
        title: 'Repeat the pattern',
        body: 'The same contrast appears again with osculum and oleo. Notice how autem follows the demonstrative hæc.',
        lines: [
          { form: 'Osculum mihi non dedisti', sound: 'ohs-KOO-loom MEE-hee nohn deh-DEES-tee', gloss: 'you did not give me a kiss' },
          { form: 'hæc autem ex quo intravit, non cessavit osculari pedes meos', sound: 'hek OW-tem eks kwoh EEN-trah-weet nohn chehs-SAH-weet ohs-koo-LAH-ree PEH-des MEH-ohs', gloss: 'but she, from the time she entered, has not stopped kissing my feet' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does autem usually signal in a sentence?', answer: 'It signals a contrast or development, often translated \'but\' or \'however.\'' },
      { prompt: 'Where does autem typically stand in its clause?', answer: 'It usually comes after the first word or phrase of the clause.' },
    ],
  },
  {
    slug: 'luke-more-7-48',
    title: 'Passive verbs and forgiveness',
    aim: 'Recognize the passive form remittuntur and its meaning in context.',
    practices: ['Identify the passive ending -ntur in remittuntur.', 'Connect the passive verb with the forgiven sins.'],
    passage: { reference: 'Luke 7:48–50', href: '/word/read?book=Luke&chapter=7&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The passive voice', body: 'The verb remittuntur is passive: it means \'are forgiven\' rather than \'forgive.\' The ending -ntur marks third-person plural passive. The subject peccata receives the action. This passive construction is common in statements about forgiveness.' },
    ],
    steps: [
      {
        title: 'See the passive form',
        body: 'Remittuntur is built from the verb remitto, \'I forgive\' or \'I send back.\' The passive ending shows that the sins are forgiven, not that someone forgives.',
        lines: [
          { form: 'Dixit autem ad illam', sound: 'DEEK-seet OW-tem ad EEL-lam', gloss: 'but he said to her' },
          { form: 'Remittuntur tibi peccata', sound: 'reh-meet-TOON-toor TEE-bee pek-KAH-tah', gloss: 'your sins are forgiven' },
        ],
      },
      {
        title: 'Hear the same verb again',
        body: 'In the next verse, the same idea appears with the active verb dimittit, \'forgives.\' Comparing the two helps you see the passive and active voices side by side.',
        lines: [
          { form: 'peccata dimittit', sound: 'pek-KAH-tah dee-MEET-teet', gloss: 'forgives sins' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice is remittuntur?', answer: 'It is passive, meaning \'are forgiven.\'' },
      { prompt: 'What is the subject of remittuntur?', answer: 'The subject is peccata, \'sins.\'' },
    ],
  },
]
