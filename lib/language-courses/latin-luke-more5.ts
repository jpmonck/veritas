import type { CourseLesson } from './types'

export const latinLukeMore5Lessons: CourseLesson[] = [
  {
    slug: 'luke-more5-18-1',
    title: 'Persistent prayer in a Latin clause',
    aim: 'Read a purpose clause with quoniam and recognize the infinitive orare after oportet.',
    practices: ['Say oportet semper orare aloud and give its sense.', 'Find the two verbs joined by et non in verse 1.'],
    passage: { reference: 'Luke 18:1–8', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Oportet with an infinitive', body: 'Oportet means it is necessary. It is completed by a plain infinitive, here orare, to pray. The negative non deficere means not to give up. Latin often stacks a statement this way without a separate word for that.' },
    ],
    steps: [
      {
        title: 'The necessity clause',
        body: 'Quoniam introduces the content of the parable\'s point: that one must always pray. Read the clause as a unit.',
        lines: [
          { form: 'Dicebat autem et parabolam', sound: 'dee-cheh-BAHT OW-tem et pah-RAH-boh-lam', gloss: 'and he was speaking also a parable', note: 'autem = and, moreover' },
          { form: 'quoniam oportet semper orare', sound: 'KWOH-nee-ahm oh-POR-tet SEM-per oh-RAH-reh', gloss: 'that it is necessary always to pray', note: 'quoniam = that, because' },
          { form: 'et non deficere', sound: 'et non deh-FEE-cheh-reh', gloss: 'and not to give up', note: 'deficere = to fail, grow weary' },
        ],
      },
      {
        title: 'The judge described',
        body: 'Two imperfect verbs describe the judge\'s habit. Timebat and reverebatur both name what he did not do.',
        lines: [
          { form: 'Deum non timebat', sound: 'DEH-oom non tee-MEH-bat', gloss: 'he did not fear God' },
          { form: 'hominem non reverebatur', sound: 'HOH-mee-nem non reh-veh-reh-BAH-toor', gloss: 'he did not respect a man', note: 'reverebatur = he reverenced, held in awe' },
        ],
      },
    ],
    checks: [
      { prompt: 'What verb form follows oportet in verse 1?', answer: 'The infinitive orare, so oportet orare means it is necessary to pray.' },
      { prompt: 'What does non deficere add to the command to pray?', answer: 'It adds that one should not grow weary or give up.' },
    ],
  },
  {
    slug: 'luke-more5-18-9',
    title: 'Two men praying in the temple',
    aim: 'Notice how Latin marks a comparison with sicut and tamquam.',
    practices: ['Read the Pharisee\'s words and find the comparison word.', 'Say the publican\'s short prayer aloud.'],
    passage: { reference: 'Luke 18:9–14', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Comparison with sicut and tamquam', body: 'Sicut and tamquam both introduce a comparison, meaning like or as. In verse 9 tamquam justi describes those who trusted in themselves as if righteous. In verse 11 sicut ceteri hominum sets the Pharisee against other men. The two words work the same way here.' },
    ],
    steps: [
      {
        title: 'The Pharisee\'s comparison',
        body: 'The Pharisee prays standing and compares himself to others. Watch the list of nouns after sicut.',
        lines: [
          { form: 'Dixit autem et ad quosdam', sound: 'DEEK-seet OW-tem et ad KWOS-dahm', gloss: 'and he spoke also to some', note: 'autem = and, moreover' },
          { form: 'non sum sicut ceteri hominum', sound: 'non soom SEE-koot CHEH-teh-ree HOH-mee-noom', gloss: 'I am not like the rest of men', note: 'ceteri hominum = the rest of men' },
          { form: 'velut etiam hic publicanus', sound: 'VEH-loot EH-tsee-ahm heek poo-blee-KAH-noos', gloss: 'as even this tax collector', note: 'velut = just as' },
        ],
      },
      {
        title: 'The publican\'s prayer',
        body: 'The tax collector stands far off and will not lift his eyes. His prayer asks for mercy.',
        lines: [
          { form: 'a longe stans', sound: 'ah LON-jeh stans', gloss: 'standing far off', note: 'a longe = from a distance' },
          { form: 'Deus propitius esto mihi peccatori', sound: 'DEH-oos pro-PEE-tsee-oos EHS-toh MEE-hee peh-kah-TOH-ree', gloss: 'God, be merciful to me, a sinner', note: 'esto = be (a command)' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word introduces the Pharisee\'s comparison with other men?', answer: 'Sicut, meaning like or as.' },
      { prompt: 'What does the publican ask God to do?', answer: 'He asks God to be merciful to him, a sinner.' },
    ],
  },
  {
    slug: 'luke-more5-18-15',
    title: 'Let the children come',
    aim: 'Read a prohibition with nolite plus an infinitive.',
    practices: ['Say nolite vetare and give its force.', 'Find the command sinite and its object.'],
    passage: { reference: 'Luke 18:15–17', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Prohibition with nolite', body: 'To forbid an action Latin uses nolite, the plural imperative of nolle, with a following infinitive. Nolite vetare means do not forbid. The positive command uses sinite, allow, with the same infinitive venire.' },
    ],
    steps: [
      {
        title: 'Allow and forbid',
        body: 'Jesus gives one positive command and one negative command, each with an infinitive.',
        lines: [
          { form: 'Afferebant autem ad illum et infantes', sound: 'af-feh-reh-BAHNT OW-tem ad EEL-loom et een-FAHN-tes', gloss: 'and they were bringing even infants to him', note: 'autem = and, moreover' },
          { form: 'Sinite pueros venire ad me', sound: 'SEE-nee-teh PWEH-rohs veh-NEE-reh ad meh', gloss: 'Allow the children to come to me', note: 'sinite = allow (plural command)' },
          { form: 'et nolite vetare eos', sound: 'et NOH-lee-teh veh-TAH-reh EH-ohs', gloss: 'and do not forbid them', note: 'nolite vetare = do not forbid' },
        ],
      },
      {
        title: 'The kingdom and the child',
        body: 'The saying compares receiving the kingdom to a child. Note the future verb intrabit.',
        lines: [
          { form: 'talium est enim regnum Dei', sound: 'TAH-lee-oom est EH-neem REH-nyoom DEH-ee', gloss: 'for the kingdom of God is of such as these', note: 'enim = for' },
          { form: 'non intrabit in illud', sound: 'non een-TRAH-beet een EEL-lood', gloss: 'he will not enter into it' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Latin form the prohibition in verse 16?', answer: 'With nolite plus the infinitive vetare, meaning do not forbid.' },
      { prompt: 'What does sinite pueros venire ask?', answer: 'It asks that the children be allowed to come.' },
    ],
  },
  {
    slug: 'luke-more5-18-18',
    title: 'A ruler asks about eternal life',
    aim: 'Recognize the future tense endings in possidebo and habebis.',
    practices: ['Say possidebo and name its tense.', 'Find the future verb in Jesus\' answer about treasure.'],
    passage: { reference: 'Luke 18:18–23', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future endings', body: 'The ruler asks with possidebo, I will possess. The ending -bo marks the first person singular future. Jesus answers with habebis, you will have, where -bis marks the second person singular future. Both verbs point forward from the asking.' },
    ],
    steps: [
      {
        title: 'The ruler\'s question',
        body: 'The ruler addresses Jesus and asks about a future possession.',
        lines: [
          { form: 'quid faciens vitam æternam possidebo', sound: 'kweed FAH-chee-ens VEE-tam eh-TEHR-nam pos-see-DEH-boh', gloss: 'what shall I do to possess eternal life', note: 'possidebo = I will possess' },
          { form: 'Magister bone', sound: 'mah-JEES-ter BOH-neh', gloss: 'good teacher' },
        ],
      },
      {
        title: 'The answer about treasure',
        body: 'Jesus lists commands, then names a future reward and a present call.',
        lines: [
          { form: 'Dixit autem ei Jesus', sound: 'DEEK-seet OW-tem eh-ee YEH-soos', gloss: 'and Jesus said to him', note: 'autem = and, moreover' },
          { form: 'et habebis thesaurum in cælo', sound: 'et hah-BEH-bees teh-SOW-room een CHEH-loh', gloss: 'and you will have treasure in heaven', note: 'habebis = you will have' },
          { form: 'sequere me', sound: 'SEH-kweh-reh meh', gloss: 'follow me', note: 'sequere = follow (singular command)' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is possidebo, and what does it mean?', answer: 'It is future, first person singular, meaning I will possess.' },
      { prompt: 'What does habebis promise?', answer: 'It promises you will have treasure in heaven.' },
    ],
  },
  {
    slug: 'luke-more5-18-24',
    title: 'Asking how hard it is',
    aim: 'Read the disciples\' question about who can be saved and the answer about what is possible with God.',
    practices: ['Say the question Et quis potest salvus fieri? aloud and give its sense.', 'Point out the two forms of possibilia and impossibilia in the answer.'],
    passage: { reference: 'Luke 18:24–27', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two adjectives, one frame', body: 'The answer sets impossibilia and possibilia side by side with apud: what is impossible apud homines is possible apud Deum. Apud means \'with, in the presence of\'. The pair is a plain contrast, and the neuter plural describes things, not people.' },
    ],
    steps: [
      {
        title: 'The hard saying',
        body: 'Jesus turns from the man to the crowd and states the difficulty in one clause.',
        lines: [
          { form: 'Quam difficile', sound: 'kwam dif-FEE-chee-leh', gloss: 'how difficult', note: 'quam with an adjective marks degree.' },
          { form: 'Videns autem Jesus illum tristem factum', sound: 'VEE-dens OW-tem YEH-soos EEL-loom TREE-stem FAHK-toom, DEEK-seet', gloss: 'but Jesus, seeing him made sad, said', note: 'autem marks a turn, \'but, now\'.' },
          { form: 'facilius est enim camelum per foramen acus transire', sound: 'fah-CHEE-lee-oos est EH-neem KAH-meh-loom per foh-RAH-men AH-koos trahn-SEE-reh', gloss: 'for it is easier for a camel to pass through the eye of a needle', note: 'enim gives the reason, \'for\'.' },
        ],
      },
      {
        title: 'The question and the answer',
        body: 'The hearers ask who can be saved; the reply moves the measure from men to God.',
        lines: [
          { form: 'Et quis potest salvus fieri', sound: 'et kwees PO-test SAL-voos FEE-eh-ree', gloss: 'and who can be saved', note: 'fieri is the passive infinitive of facio, \'to be made, become\'.' },
          { form: 'Quæ impossibilia sunt apud homines', sound: 'kweh eem-pos-SEE-bee-lee-ah soont AH-pood HOH-mee-nes', gloss: 'the things that are impossible with men' },
          { form: 'possibilia sunt apud Deum', sound: 'pos-see-BEE-lee-ah soont AH-pood DEH-oom', gloss: 'are possible with God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does apud mean in apud homines and apud Deum?', answer: 'It means \'with\' or \'in the presence of\', so the contrast is between the human sphere and God.' },
      { prompt: 'What tense is intrabunt?', answer: 'It is future, \'they will enter\'.' },
    ],
  },
  {
    slug: 'luke-more5-18-28',
    title: 'We have left everything',
    aim: 'Hear Peter\'s claim and the promise of return for what is left for the kingdom.',
    practices: ['Read Ecce nos dimisimus omnia et secuti sumus te and name the two verbs.', 'List the four things named with aut in the promise.'],
    passage: { reference: 'Luke 18:28–30', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A list joined by aut', body: 'The promise names house, parents, brothers, wife, children, each joined by aut, \'or\'. The same word can also mean \'either\'; here it simply links the items of a list. The list is not exhaustive but representative.' },
    ],
    steps: [
      {
        title: 'Peter\'s claim',
        body: 'Peter speaks for the group with two first-person plural verbs.',
        lines: [
          { form: 'Ait autem Petrus', sound: 'AH-eet OW-tem PEH-troos', gloss: 'but Peter said', note: 'autem marks a turn, \'but, now\'.' },
          { form: 'Ecce nos dimisimus omnia', sound: 'EHT-cheh nohs dee-MEE-see-moos OHM-nee-ah', gloss: 'look, we have left everything', note: 'dimisimus is perfect, \'we left, we have left\'.' },
          { form: 'et secuti sumus te', sound: 'et seh-KOO-tee SOO-moos teh', gloss: 'and we have followed you', note: 'secuti sumus is perfect with a form of sum.' },
        ],
      },
      {
        title: 'The promise',
        body: 'Jesus answers with a list of what may be left and what is received.',
        lines: [
          { form: 'nemo est qui reliquit domum', sound: 'NEH-moh est kwee REH-lee-kweet DOH-moom', gloss: 'no one is who has left house' },
          { form: 'aut parentes, aut fratres, aut uxorem, aut filios', sound: 'owt pah-REN-tes, owt FRAH-tres, owt ook-SOH-rem, owt FEE-lee-ohs', gloss: 'or parents, or brothers, or wife, or children', note: 'aut repeats before each item.' },
          { form: 'propter regnum Dei', sound: 'PROHP-ter REH-nyoom DEH-ee', gloss: 'for the sake of the kingdom of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does aut do in this list?', answer: 'It links the items as alternatives, \'or\'.' },
      { prompt: 'What tense is dimisimus?', answer: 'It is perfect, \'we have left\'.' },
    ],
  },
  {
    slug: 'luke-more5-18-31',
    title: 'Going up to Jerusalem',
    aim: 'Follow the passion announcement and the note that the disciples did not understand it.',
    practices: ['Read the future forms tradetur and occident and give their sense.', 'Find the clause that says the word was hidden from them.'],
    passage: { reference: 'Luke 18:31–34', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future passives in a row', body: 'The announcement piles up future forms: tradetur, illudetur, flagellabitur, conspuetur. Several are passive, \'he will be handed over, mocked, flogged, spat on\'. The passive in -tur marks third person singular.' },
    ],
    steps: [
      {
        title: 'The announcement',
        body: 'Jesus takes the twelve aside and speaks of what is written and what will happen.',
        lines: [
          { form: 'Assumpsit autem Jesus duodecim', sound: 'ah-SOOM-psit OW-tem YEH-soos doo-OH-deh-cheem', gloss: 'but Jesus took the twelve', note: 'autem marks a turn, \'but, now\'.' },
          { form: 'Ecce ascendimus Jerosolymam', sound: 'EHT-cheh ah-SHEN-dee-moos yeh-roh-soh-LEE-mahm', gloss: 'look, we are going up to Jerusalem' },
          { form: 'tradetur enim gentibus', sound: 'trah-DEH-toor EH-neem JEN-tee-boos', gloss: 'for he will be handed over to the nations', note: 'enim gives the reason, \'for\'.' },
        ],
      },
      {
        title: 'Not understood',
        body: 'The saying stays closed to the hearers.',
        lines: [
          { form: 'Et ipsi nihil horum intellexerunt', sound: 'et EEP-see NEE-heel HOH-room een-tel-lek-SEH-roont', gloss: 'and they themselves understood nothing of these things' },
          { form: 'erat verbum istud absconditum ab eis', sound: 'EH-raht VER-boom EES-tood ahb-SKON-dee-toom ahb EH-ees', gloss: 'this word was hidden from them', note: 'absconditum agrees with verbum.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice and person is tradetur?', answer: 'It is passive, third person singular, \'he will be handed over\'.' },
      { prompt: 'What does enim add in tradetur enim gentibus?', answer: 'It gives the reason, \'for\'.' },
    ],
  },
  {
    slug: 'luke-more5-18-35',
    title: 'A blind man by the road',
    aim: 'Read the healing of the blind man near Jericho and his cry for mercy.',
    practices: ['Say miserere mei aloud and give its sense.', 'Note the two forms of clamabat and what they show.'],
    passage: { reference: 'Luke 18:35–43', href: '/word/read?book=Luke&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperative of mercy', body: 'The cry miserere mei uses an imperative with a pronoun in an older genitive-looking form, mei, \'have mercy on me\'. The same cry is repeated when the crowd tries to silence him, and it is the faith named in the answer.' },
    ],
    steps: [
      {
        title: 'The cry',
        body: 'The blind man hears the crowd and calls out to Jesus by title.',
        lines: [
          { form: 'Factum est autem, cum appropinquaret Jericho', sound: 'FAHK-toom est OW-tem, koom ah-proh-peen-KWAH-ret YEH-ree-koh', gloss: 'but it came to pass, when he drew near to Jericho', note: 'autem marks a turn, \'but, now\'.' },
          { form: 'cæcus quidam sedebat secus viam, mendicans', sound: 'CHEH-koos KWEE-dahm seh-DEH-baht SEH-koos VEE-ahm, men-DEE-kahns', gloss: 'a certain blind man was sitting beside the road, begging' },
          { form: 'Jesu, fili David, miserere mei', sound: 'YEH-soo, FEE-lee DAH-veed, mee-seh-REH-reh MEH-ee', gloss: 'Jesus, son of David, have mercy on me', note: 'fili is vocative.' },
        ],
      },
      {
        title: 'The answer',
        body: 'Jesus stops, calls him near, and names what has saved him.',
        lines: [
          { form: 'Quid tibi vis faciam', sound: 'kweed TEE-bee vees FAH-chee-ahm', gloss: 'what do you want me to do' },
          { form: 'Respice, fides tua te salvum fecit', sound: 'REH-spee-cheh, FEE-des TOO-ah teh SAL-voom FEH-cheet', gloss: 'look up, your faith has saved you', note: 'salvum agrees with the man.' },
          { form: 'Et confestim vidit', sound: 'et kon-FES-teem VEE-deet', gloss: 'and at once he saw' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does miserere mei mean?', answer: 'It means \'have mercy on me\'.' },
      { prompt: 'What does fides tua te salvum fecit say?', answer: 'It says \'your faith has saved you\'.' },
    ],
  },
  {
    slug: 'luke-more5-19-1',
    title: 'A chief tax collector climbs a tree',
    aim: 'Recognize the Latin imperfect and its use in background description.',
    practices: ['Say perambulabat aloud, stressing the third syllable.', 'Find the imperfect verbs in verses 1–3.'],
    passage: { reference: 'Luke 19:1–7', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect', body: 'Latin imperfects describe ongoing or repeated action in past time. The ending -bat marks the third person singular. Allen and Greenough calls this the imperfect of description.' },
    ],
    steps: [
      {
        title: 'Hear the ongoing action',
        body: 'The imperfect perambulabat presents Jesus\' walking as a scene already in progress.',
        lines: [
          { form: 'perambulabat', sound: 'peh-ram-boo-LAH-bat', gloss: 'he was walking through' },
        ],
      },
      {
        title: 'More imperfects',
        body: 'These verbs also set the scene with ongoing past action.',
        lines: [
          { form: 'quærebat', sound: 'keh-REH-bat', gloss: 'he was seeking' },
          { form: 'poterat', sound: 'po-TEH-rat', gloss: 'he was able' },
        ],
      },
    ],
    checks: [
      { prompt: 'What time and aspect does perambulabat express?', answer: 'It is imperfect, expressing ongoing past action: he was walking through.' },
      { prompt: 'Which ending marks the third person singular imperfect?', answer: 'The ending -bat marks the third person singular imperfect.' },
    ],
  },
  {
    slug: 'luke-more5-19-8',
    title: 'Zacchaeus gives half his goods',
    aim: 'Recognize the Latin present tense in a direct speech promise.',
    practices: ['Read do pauperibus aloud, keeping do short.', 'Identify the present-tense verbs in verse 8.'],
    passage: { reference: 'Luke 19:8–10', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present tense in promises', body: 'Latin often uses the present tense for a firm promise. Here do and reddo state what Zacchaeus does now and will do. Bennett notes that the present can express a settled intention.' },
    ],
    steps: [
      {
        title: 'Present promise',
        body: 'These present verbs state Zacchaeus\' resolve as if already in effect.',
        lines: [
          { form: 'do', sound: 'DOH', gloss: 'I give' },
          { form: 'reddo', sound: 'REHD-doh', gloss: 'I give back' },
        ],
      },
      {
        title: 'The amount',
        body: 'The phrase names the portion he gives.',
        lines: [
          { form: 'dimidium bonorum meorum', sound: 'dee-MEE-dee-oom boh-NOH-room meh-OH-room', gloss: 'half of my goods' },
        ],
      },
      {
        title: 'The connecting words',
        body: 'Autem links this scene to the previous one, and enim gives the reason for the saying.',
        lines: [
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however' },
          { form: 'enim', sound: 'EH-neem', gloss: 'for' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does Latin use do rather than a future form here?', answer: 'The present tense can express a firm promise or settled intention.' },
      { prompt: 'What does reddo quadruplum mean?', answer: 'It means I give back fourfold.' },
    ],
  },
  {
    slug: 'luke-more5-19-11',
    title: 'A nobleman goes to receive a kingdom',
    aim: 'Recognize the Latin infinitive after a verb of motion or purpose.',
    practices: ['Say accipere aloud with stress on the second syllable.', 'Find the infinitive in verse 12.'],
    passage: { reference: 'Luke 19:11–14', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Infinitive of purpose', body: 'After verbs of motion, Latin uses an infinitive to express purpose. Here accipere tells why the nobleman went. Allen and Greenough describes this as the infinitive of purpose.' },
    ],
    steps: [
      {
        title: 'Purpose infinitive',
        body: 'The infinitive accipere depends on abiit and states the goal.',
        lines: [
          { form: 'abiit', sound: 'AH-bee-it', gloss: 'he went away' },
          { form: 'accipere', sound: 'ah-TCHEE-peh-reh', gloss: 'to receive' },
        ],
      },
      {
        title: 'The kingdom',
        body: 'The phrase shows what is to be received.',
        lines: [
          { form: 'accipere sibi regnum', sound: 'ah-TCHEE-peh-reh SEE-bee REH-nyoom', gloss: 'to receive a kingdom for himself' },
        ],
      },
      {
        title: 'The connecting word',
        body: 'The word autem marks a transition in the narrative.',
        lines: [
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive accipere express after abiit?', answer: 'It expresses purpose: he went away to receive a kingdom.' },
      { prompt: 'Which word is the infinitive in verse 12?', answer: 'Accipere is the infinitive.' },
    ],
  },
  {
    slug: 'luke-more5-19-15',
    title: 'The servants report their gains',
    aim: 'Recognize the Latin perfect tense in reports of completed action.',
    practices: ['Say acquisivit aloud, stressing the fourth syllable.', 'Find the perfect verbs in verses 16 and 18.'],
    passage: { reference: 'Luke 19:15–19', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The perfect', body: 'Latin perfects report completed past action. The ending -vit marks the third person singular perfect. Bennett calls this the perfect of completed action.' },
    ],
    steps: [
      {
        title: 'Completed gain',
        body: 'The perfect acquisivit states what the mina has already gained.',
        lines: [
          { form: 'acquisivit', sound: 'ah-kwee-SEE-vit', gloss: 'it gained' },
        ],
      },
      {
        title: 'Another perfect',
        body: 'The verb fecit also reports a completed result.',
        lines: [
          { form: 'fecit', sound: 'FEH-cheet', gloss: 'it made' },
        ],
      },
      {
        title: 'The connecting word',
        body: 'The word autem introduces the first servant\'s report.',
        lines: [
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is acquisivit and what does it report?', answer: 'It is perfect and reports a completed gain: it gained.' },
      { prompt: 'Which ending marks the third person singular perfect?', answer: 'The ending -vit marks the third person singular perfect.' },
    ],
  },
  {
    slug: 'luke-more5-19-20',
    title: 'The servant\'s fear and the master\'s hardness',
    aim: 'Read the servant\'s excuse and meet the accusative with an infinitive after a verb of saying.',
    practices: ['Say the phrase timui enim te aloud, giving enim its gloss \'for\'.', 'Point out the two relative clauses quod non posuisti and quod non seminasti.'],
    passage: { reference: 'Luke 19:20–23', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Accusative with the infinitive', body: 'After a verb of saying or thinking, Latin puts the subject in the accusative and the verb in the infinitive. Here te is the accusative subject and the infinitive is understood from the sense \'you to be a hard man\'. Bennett calls this the accusative with the infinitive.' },
    ],
    steps: [
      {
        title: 'Hear the servant\'s words',
        body: 'The servant names his fear, then gives the reason with enim.',
        lines: [
          { form: 'timui enim te', sound: 'TEE-moo-ee EH-neem teh', gloss: 'for I feared you', note: 'enim is a postpositive particle, \'for\'.' },
          { form: 'quia homo austerus es', sound: 'KWEE-ah OH-moh ow-STEH-roos es', gloss: 'because you are a hard man' },
        ],
      },
      {
        title: 'The master\'s charge',
        body: 'The master repeats the servant\'s own words back to him.',
        lines: [
          { form: 'De ore tuo te judico', sound: 'deh OH-reh TOO-oh teh YOO-dee-koh', gloss: 'Out of your own mouth I judge you', note: 'tuo is the ablative of tuus, \'your\'.' },
          { form: 'serve nequam', sound: 'SER-veh NEH-kwahm', gloss: 'wicked servant' },
        ],
      },
    ],
    checks: [
      { prompt: 'In timui enim te, what does enim add?', answer: 'It adds the sense \'for\', giving the reason for the fear.' },
      { prompt: 'What case is te after timui?', answer: 'It is accusative, the object of the verb of fearing.' },
    ],
  },
  {
    slug: 'luke-more5-19-24',
    title: 'Take the mina and give it to the one with ten',
    aim: 'Notice how the relative pronoun qui introduces the person who receives.',
    practices: ['Read date illi qui decem mnas habet and name the antecedent of qui.', 'Say auferetur ab eo and give the passive its gloss.'],
    passage: { reference: 'Luke 19:24–27', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The relative pronoun qui', body: 'The form qui here is masculine singular nominative, \'who\'. It points back to illi, \'to that one\', and introduces the clause that describes him. Allen and Greenough treats the relative as agreeing with its antecedent in gender and number.' },
    ],
    steps: [
      {
        title: 'The command to the bystanders',
        body: 'The master orders the mina taken and given.',
        lines: [
          { form: 'Auferte ab illo mnam', sound: 'ow-FEHR-teh ab EEL-loh MNAHM', gloss: 'Take the mina from him' },
          { form: 'date illi qui decem mnas habet', sound: 'DAH-teh EEL-lee kwee DEH-chem mnahs HAH-bet', gloss: 'give it to the one who has ten minas', note: 'qui is nominative, the subject of habet.' },
        ],
      },
      {
        title: 'The principle stated',
        body: 'The saying is given with autem marking a turn.',
        lines: [
          { form: 'omni habenti dabitur', sound: 'OHM-nee hah-BEN-tee dah-BEE-toor', gloss: 'to everyone who has, it will be given', note: 'habenti is a participle used as a noun, \'to the one having\'.' },
          { form: 'ab eo autem qui non habet', sound: 'ab EH-oh OW-tem kwee nohn HAH-bet', gloss: 'but from the one who does not have', note: 'autem is \'but, however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does qui refer to in date illi qui decem mnas habet?', answer: 'It refers to illi, the one who is to receive the mina.' },
      { prompt: 'What case and number is qui in that clause?', answer: 'It is masculine singular nominative, the subject of habet.' },
    ],
  },
  {
    slug: 'luke-more5-19-28',
    title: 'Going up to Jerusalem and sending two disciples',
    aim: 'See how a present participle describes accompanying action.',
    practices: ['Say præcedebat ascendens and give each part its gloss.', 'Find the two imperatives in the words to the disciples.'],
    passage: { reference: 'Luke 19:28–31', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The present participle', body: 'The form ascendens is a present participle, \'going up\'. It agrees with the subject and describes what the subject was doing as he went ahead. Bennett notes that the present participle often expresses action going on at the same time as the main verb.' },
    ],
    steps: [
      {
        title: 'On the road',
        body: 'A short clause sets the scene before the sending.',
        lines: [
          { form: 'his dictis', sound: 'hees DEEK-tees', gloss: 'when these things had been said', note: 'an ablative absolute, literally \'these things having been said\'.' },
          { form: 'præcedebat ascendens Jerosolymam', sound: 'preh-cheh-DEH-baht ah-SHEN-dens yeh-roh-soh-LEE-mahm', gloss: 'he was going ahead, going up to Jerusalem', note: 'ascendens agrees with the subject of præcedebat.' },
        ],
      },
      {
        title: 'Instructions for the colt',
        body: 'The disciples are told what to do and what they will find.',
        lines: [
          { form: 'invenietis pullum asinæ alligatum', sound: 'een-veh-nee-EH-tees POOL-loom ah-SEE-neh ahl-lee-GAH-toom', gloss: 'you will find a colt of a donkey tied', note: 'alligatum agrees with pullum.' },
          { form: 'solvite illum, et adducite', sound: 'SOL-vee-teh EEL-loom et ah-DOO-chee-teh', gloss: 'untie it and bring it', note: 'both verbs are plural imperatives.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ascendens describe?', answer: 'It describes the subject as going up while he went ahead.' },
      { prompt: 'What form are solvite and adducite?', answer: 'They are plural imperatives, commands to the disciples.' },
    ],
  },
  {
    slug: 'luke-more5-19-32',
    title: 'The disciples find the colt as told',
    aim: 'Read an ablative absolute and a perfect passive participle together.',
    practices: ['Say solventibus autem illis pullum and name the absolute phrase.', 'Compare missi erant with dixit illis.'],
    passage: { reference: 'Luke 19:32–35', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The ablative absolute', body: 'In solventibus autem illis pullum, the noun illis and the participle solventibus stand apart in the ablative, giving the setting \'while they were untying the colt\'. Allen and Greenough describes this as the ablative absolute.' },
    ],
    steps: [
      {
        title: 'The report of the finding',
        body: 'The narrator confirms the disciples did as told.',
        lines: [
          { form: 'Abierunt autem qui missi erant', sound: 'ah-bee-EH-roont OW-tem kwee MEES-see EH-rahnt', gloss: 'but those who had been sent went away', note: 'missi erant is a perfect passive, \'had been sent\'.' },
          { form: 'invenerunt, sicut dixit illis, stantem pullum', sound: 'een-veh-NEH-roont SEE-koot DEEK-seet EEL-lees STAHN-tem POOL-loom', gloss: 'they found the colt standing, just as he had told them', note: 'stantem is a present participle agreeing with pullum.' },
        ],
      },
      {
        title: 'The owners\' question',
        body: 'The owners ask why the colt is being untied.',
        lines: [
          { form: 'Solventibus autem illis pullum', sound: 'sol-VEN-tee-boos OW-tem EEL-lees POOL-loom', gloss: 'but while they were untying the colt', note: 'an ablative absolute.' },
          { form: 'Quid solvitis pullum?', sound: 'kweed SOL-vee-tees POOL-loom', gloss: 'Why are you untying the colt?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two words form the ablative absolute in this verse?', answer: 'The participle solventibus and the pronoun illis.' },
      { prompt: 'What tense and voice is missi erant?', answer: 'It is perfect passive, \'had been sent\'.' },
    ],
  },
  {
    slug: 'luke-more5-19-36',
    title: 'The coming king and the stones',
    aim: 'Learn to read the Latin present participle and the future perfect in a scene of praise and warning.',
    practices: ['Say the participle and its noun together.', 'Note the tense of the verb in each clause.'],
    passage: { reference: 'Luke 19:36–40', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Participles and future perfect', body: 'The Latin present participle ends in -ns or -nt- and is translated with -ing. The future perfect (like tacuerint) names an action completed before another future action. Allen and Greenough treats these forms under the verb.' },
    ],
    steps: [
      {
        title: 'The crowd praises',
        body: 'The participle gaudentes describes the disciples as they praise. The word autem marks a turn in the narrative and is glossed \'but\' or \'now\'.',
        lines: [
          { form: 'gaudentes', sound: 'gow-DEN-tes', gloss: 'rejoicing' },
          { form: 'Eunte autem illo', sound: 'eh-OON-teh OW-tem EEL-loh', gloss: 'as he was going, but' },
        ],
      },
      {
        title: 'The warning',
        body: 'The future perfect tacuerint sets the condition for the stones\' cry.',
        lines: [
          { form: 'si hi tacuerint', sound: 'see hee tah-KWEH-rint', gloss: 'if these have been silent' },
          { form: 'lapides clamabunt', sound: 'LAH-pee-des klah-MAH-boont', gloss: 'the stones will cry out' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle gaudentes tell us about the disciples?', answer: 'It describes them as rejoicing while they praise.' },
      { prompt: 'What time does tacuerint refer to?', answer: 'It is future perfect, an action completed before the stones cry out.' },
    ],
  },
  {
    slug: 'luke-more5-19-41',
    title: 'Weeping over the city',
    aim: 'Recognize the Latin passive and the ablative of means in the account of Jesus weeping over Jerusalem.',
    practices: ['Find the passive verb and its subject.', 'Ask what the ablative names.'],
    passage: { reference: 'Luke 19:41–48', href: '/word/read?book=Luke&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive and ablative', body: 'The passive voice (abscondita sunt) shows the subject receiving the action. The ablative without a preposition can name the means or instrument. Bennett explains these uses briefly.' },
    ],
    steps: [
      {
        title: 'Hidden from the eyes',
        body: 'The passive abscondita sunt takes ab oculis tuis for the agent. The word autem here marks a contrast and is glossed \'but\'.',
        lines: [
          { form: 'abscondita sunt', sound: 'ahb-SKON-dee-tah soont', gloss: 'have been hidden' },
          { form: 'nunc autem abscondita sunt', sound: 'noongk OW-tem ahb-SKON-dee-tah soont', gloss: 'but now they have been hidden' },
        ],
      },
      {
        title: 'The city surrounded',
        body: 'The future circumdabunt is active, but the ablative vallo names the means. The word enim gives a reason and is glossed \'for\'.',
        lines: [
          { form: 'circumdabunt te', sound: 'cheer-koom-DAH-boont teh', gloss: 'they will surround you' },
          { form: 'Omnis enim populus', sound: 'OM-nees EH-neem POH-poo-loos', gloss: 'for all the people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice is abscondita sunt?', answer: 'It is passive, meaning \'have been hidden\'.' },
      { prompt: 'What does the ablative vallo express?', answer: 'It expresses the means: \'with a rampart\'.' },
    ],
  },
  {
    slug: 'luke-more5-20-1',
    title: 'A question about authority',
    aim: 'Learn to read the Latin indirect question and the deliberative subjunctive in the exchange about John\'s baptism.',
    practices: ['Identify the interrogative word that introduces the clause.', 'Note the mood of the verb in the question.'],
    passage: { reference: 'Luke 20:1–8', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Indirect questions', body: 'An indirect question uses a subjunctive verb after an interrogative word (unde esset). A deliberative subjunctive (dixerimus) asks what should be done. Allen and Greenough covers both.' },
    ],
    steps: [
      {
        title: 'They did not know',
        body: 'The indirect question unde esset depends on nescire. The word autem marks a new speaker and is glossed \'but\'.',
        lines: [
          { form: 'nescire unde esset', sound: 'neh-SHEE-reh OON-deh EHS-set', gloss: 'not to know where it was from' },
          { form: 'Respondens autem Jesus', sound: 'res-PON-dens OW-tem YEH-soos', gloss: 'but Jesus, answering' },
        ],
      },
      {
        title: 'What shall we say?',
        body: 'The subjunctive dixerimus presents a deliberative question. The word enim gives a reason and is glossed \'for\'.',
        lines: [
          { form: 'si dixerimus', sound: 'see deek-SEH-ree-moos', gloss: 'if we say' },
          { form: 'certi sunt enim', sound: 'CHEHR-tee soont EH-neem', gloss: 'for they are certain' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is esset in \'nescire unde esset\'?', answer: 'It is subjunctive because it is an indirect question.' },
      { prompt: 'What kind of question does dixerimus express?', answer: 'It is a deliberative subjunctive: \'if we say\'.' },
    ],
  },
  {
    slug: 'luke-more5-20-9',
    title: 'The parable of the vineyard',
    aim: 'Recognize the Latin purpose clause and the ablative absolute in the parable of the tenants.',
    practices: ['Look for ut with a subjunctive verb.', 'Find the participle and noun in the ablative absolute.'],
    passage: { reference: 'Luke 20:9–16', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose and ablative absolute', body: 'A purpose clause uses ut with a subjunctive (ut darent). An ablative absolute pairs a noun and participle in the ablative (Quo audito). Bennett gives short definitions.' },
    ],
    steps: [
      {
        title: 'Sending for fruit',
        body: 'The purpose clause ut darent depends on misit. The word autem opens the parable and is glossed \'but\' or \'now\'.',
        lines: [
          { form: 'misit ad cultores servum', sound: 'MEE-sit ahd kool-TOH-res SEHR-voom', gloss: 'he sent a servant to the tenants' },
          { form: 'Cœpit autem dicere', sound: 'CHEH-pit OW-tem dee-CHEH-reh', gloss: 'but he began to speak' },
        ],
      },
      {
        title: 'When they heard',
        body: 'Quo audito is an ablative absolute: \'when this was heard\'.',
        lines: [
          { form: 'Quo audito', sound: 'kwoh ow-DEE-toh', gloss: 'when this was heard' },
          { form: 'dixerunt illi: Absit', sound: 'deek-SEH-roont EEL-lee AHB-sit', gloss: 'they said to him: May it not be!' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause in \'ut darent illi\' express?', answer: 'It expresses purpose: \'so that they might give\'.' },
      { prompt: 'What is the function of \'Quo audito\'?', answer: 'It is an ablative absolute meaning \'when this was heard\'.' },
    ],
  },
  {
    slug: 'luke-more5-20-17',
    title: 'The stone the builders rejected',
    aim: 'Learn to read a relative clause with quem and the passive perfect factus est.',
    practices: ['Find the relative pronoun quem and its antecedent.', 'Notice how factus est agrees with its subject.'],
    passage: { reference: 'Luke 20:17–19', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative pronoun and passive perfect', body: 'Quem is the accusative singular of the relative pronoun; it refers back to Lapidem. Factus est is the perfect passive of facio, \'was made\'. The phrase in caput anguli means \'into the head of the corner\', that is, the cornerstone.' },
    ],
    steps: [
      {
        title: 'Identify the relative clause',
        body: 'The clause quem reprobaverunt ædificantes modifies Lapidem. Quem is the object of reprobaverunt.',
        lines: [
          { form: 'Lapidem quem reprobaverunt ædificantes', sound: 'LAH-pee-dem kwem re-pro-bah-VEH-roont eh-dee-fee-KAHN-tes', gloss: 'The stone which the builders rejected' },
        ],
      },
      {
        title: 'The passive perfect',
        body: 'Factus est is passive: \'was made\'. It agrees with hic, referring to the stone.',
        lines: [
          { form: 'hic factus est in caput anguli', sound: 'heek FAHK-toos est in KAH-poot AHN-goo-lee', gloss: 'this one was made into the head of the corner' },
        ],
      },
      {
        title: 'Autem and enim',
        body: 'Autem and enim are postpositive. Autem marks a contrast or transition; enim gives a reason.',
        lines: [
          { form: 'Ille autem aspiciens eos', sound: 'EEL-leh OW-tem ah-SPEE-chee-ens EH-ohs', gloss: 'But he, looking at them' },
          { form: 'cognoverunt enim', sound: 'ko-nyo-VEH-roont EH-neem', gloss: 'for they knew' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is quem and why?', answer: 'Quem is accusative because it is the direct object of reprobaverunt.' },
      { prompt: 'What does factus est mean here?', answer: 'It means \'was made\', a passive perfect.' },
    ],
  },
  {
    slug: 'luke-more5-20-20',
    title: 'Render to Caesar',
    aim: 'Learn the dative with reddite and the use of quæ as a relative pronoun.',
    practices: ['Find the dative Cæsari and Deo.', 'Notice quæ as a neuter plural relative pronoun.'],
    passage: { reference: 'Luke 20:20–26', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative of indirect object', body: 'Reddite is an imperative \'give back\'. The things given back are quæ sunt Cæsaris, and the recipient is Cæsari, dative singular. Similarly Deo is dative with quæ sunt Dei.' },
    ],
    steps: [
      {
        title: 'The dative recipients',
        body: 'Cæsari and Deo are datives showing to whom the things are to be given.',
        lines: [
          { form: 'Reddite ergo quæ sunt Cæsaris, Cæsari', sound: 'RED-dee-teh ER-go kweh soont CHEH-sah-rees, CHEH-sah-ree', gloss: 'Render therefore the things that are Caesar\'s to Caesar' },
        ],
      },
      {
        title: 'Quæ as relative',
        body: 'Quæ is neuter plural accusative, the object of reddite, referring to \'the things\'.',
        lines: [
          { form: 'et quæ sunt Dei, Deo', sound: 'et kweh soont DEH-ee, DEH-oh', gloss: 'and the things that are God\'s, to God' },
        ],
      },
      {
        title: 'Autem in context',
        body: 'Autem is a postpositive conjunction meaning \'but\' or \'however\'.',
        lines: [
          { form: 'Considerans autem dolum illorum', sound: 'kon-see-DEH-rans OW-tem DOH-loom EEL-loh-room', gloss: 'But seeing their deceit' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Cæsari and why?', answer: 'Cæsari is dative because it is the indirect object of reddite.' },
      { prompt: 'What does quæ refer to?', answer: 'Quæ refers to \'the things\' (neuter plural) that are to be given.' },
    ],
  },
  {
    slug: 'luke-more5-20-27',
    title: 'The Sadducees and the resurrection',
    aim: 'Learn the accusative with the infinitive after negant and the future perfect fuerit.',
    practices: ['Find the infinitive esse after negant.', 'Notice the future perfect fuerit in the conditional clause.'],
    passage: { reference: 'Luke 20:27–33', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Accusative with infinitive', body: 'After verbs of saying, thinking, and denying, Latin uses an accusative subject with an infinitive. Here negant esse resurrectionem means \'they deny that there is a resurrection\'. The accusative resurrectionem is the subject of esse.' },
    ],
    steps: [
      {
        title: 'The accusative with infinitive',
        body: 'Negant introduces the indirect statement: resurrectionem esse. The subject is resurrectionem, the verb is esse.',
        lines: [
          { form: 'qui negant esse resurrectionem', sound: 'kwee NEH-gahnt ES-seh re-soor-rek-tsyoh-NEM', gloss: 'who deny that there is a resurrection' },
        ],
      },
      {
        title: 'Future perfect in a condition',
        body: 'Fuerit is future perfect, \'will have been\'. In a conditional clause it sets a condition for the future.',
        lines: [
          { form: 'Si frater alicujus mortuus fuerit habens uxorem', sound: 'see FRAH-ter ah-lee-KOO-yoos MOR-too-oos FWEH-reet HAH-bens OOK-soh-rem', gloss: 'If a brother of someone will have died having a wife' },
        ],
      },
      {
        title: 'Autem in context',
        body: 'Autem is a postpositive conjunction meaning \'but\' or \'however\'.',
        lines: [
          { form: 'Accesserunt autem quidam sadducæorum', sound: 'aht-cheh-SEH-roont OW-tem KWEE-dam sah-doo-cheh-OH-room', gloss: 'But some Sadducees came' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction follows negant?', answer: 'An accusative with infinitive: resurrectionem esse.' },
      { prompt: 'What tense is fuerit?', answer: 'Fuerit is future perfect.' },
    ],
  },
  {
    slug: 'luke-more5-20-34',
    title: 'Children of the resurrection',
    aim: 'Learn the use of enim and the dative with vivunt.',
    practices: ['Find enim and give its gloss.', 'Notice the dative ei with vivunt.'],
    passage: { reference: 'Luke 20:34–38', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Enim and the dative of reference', body: 'Enim is a postpositive conjunction meaning \'for\'. In omnes enim vivunt ei, the dative ei means \'to him\' or \'for him\': \'all live to him\'.' },
    ],
    steps: [
      {
        title: 'Enim as a conjunction',
        body: 'Enim gives a reason. It is never first in its clause.',
        lines: [
          { form: 'neque enim ultra mori potuerunt', sound: 'NEH-kweh EH-neem OOL-trah MOH-ree po-TOO-eh-roont', gloss: 'for they can no longer die' },
        ],
      },
      {
        title: 'Dative with vivunt',
        body: 'Vivunt can take a dative of the person for whom one lives. Ei refers to God.',
        lines: [
          { form: 'omnes enim vivunt ei', sound: 'OM-nes EH-neem VEE-voont EH-ee', gloss: 'for all live to him' },
        ],
      },
      {
        title: 'Autem in context',
        body: 'Autem is a postpositive conjunction meaning \'but\' or \'however\'.',
        lines: [
          { form: 'Deus autem non est mortuorum', sound: 'DEH-oos OW-tem non est mor-too-OH-room', gloss: 'But God is not of the dead' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does enim mean?', answer: 'Enim means \'for\' and gives a reason.' },
      { prompt: 'What case is ei with vivunt?', answer: 'Ei is dative, showing the person for whom they live.' },
    ],
  },
  {
    slug: 'luke-more5-20-39',
    title: 'Speaking well and asking no more',
    aim: 'Read the scribes\' praise and the silence that follows, and meet the Latin way of saying \'no longer\' with a comparative.',
    practices: ['Say bene dixisti aloud with a soft c in dixisti.', 'Find the word that means \'anything at all\' in the second verse.'],
    passage: { reference: 'Luke 20:39–44', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Amplius and the comparative', body: 'Amplius means \'more\' or \'further\'; with non it means \'no longer, not further\'. It is the neuter of the comparative of amplus, so it carries the idea of \'more\' without an explicit \'than\'. Bennett notes that comparatives can stand alone this way.' },
    ],
    steps: [
      {
        title: 'The praise',
        body: 'The scribes answer and address him as teacher.',
        lines: [
          { form: 'Respondentes autem quidam scribarum', sound: 'reh-spon-DEHN-tehs OW-tehm KWEE-dahm skree-BAH-room', gloss: 'but some of the scribes answering', note: 'autem is \'but, however\'; it marks a shift.' },
          { form: 'bene dixisti', sound: 'BEH-neh deek-SEES-tee', gloss: 'you have spoken well', note: 'dixisti is the perfect of dico, \'I say\'.' },
        ],
      },
      {
        title: 'The silence',
        body: 'A single negative plus a comparative closes the questioning.',
        lines: [
          { form: 'non audebant', sound: 'non ow-DEH-bahnt', gloss: 'they were not daring', note: 'audebant is imperfect, an ongoing past state.' },
          { form: 'amplius', sound: 'AHM-plee-oos', gloss: 'further, any more' },
          { form: 'interrogare', sound: 'een-teh-roh-GAH-reh', gloss: 'to question' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non amplius mean here?', answer: 'It means \'no longer\' or \'not further\'.' },
      { prompt: 'What tense is audebant?', answer: 'It is imperfect, describing their ongoing state of not daring.' },
    ],
  },
  {
    slug: 'luke-more5-20-45',
    title: 'Warnings about the scribes',
    aim: 'Hear a warning with the imperative and see how a relative clause describes a habit.',
    practices: ['Read attendite a scribis and note the soft c in scribis.', 'Point out the two things the scribes are said to love.'],
    passage: { reference: 'Luke 20:45–47', href: '/word/read?book=Luke&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperative attendite', body: 'Attendite is a plural imperative, \'pay attention, be on guard\'. The preposition a with a person here marks the source to beware of. Allen and Greenough treats such imperatives as direct commands to a group.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Jesus speaks to his disciples while the people listen.',
        lines: [
          { form: 'Audiente autem omni populo', sound: 'ow-dee-EHN-teh OW-tehm OHM-nee POH-poo-loh', gloss: 'with all the people listening', note: 'autem is \'however, now\'; it marks a shift.' },
          { form: 'Attendite a scribis', sound: 'aht-TEHN-dee-teh ah SKREE-beess', gloss: 'be on guard against the scribes' },
        ],
      },
      {
        title: 'Their habits',
        body: 'A relative clause lists what they want and love.',
        lines: [
          { form: 'qui volunt ambulare', sound: 'kwee VOH-loont ahm-boo-LAH-reh', gloss: 'who wish to walk about' },
          { form: 'amant salutationes', sound: 'AH-mahnt sah-loo-tah-tee-OH-nehs', gloss: 'they love greetings', note: 'salutationes has ti before a vowel, sounded ts.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is being warned in attendite a scribis?', answer: 'The disciples, addressed in the plural.' },
      { prompt: 'What does qui volunt ambulare tell us about the scribes?', answer: 'It says they wish to walk about, that is, they like to be seen.' },
    ],
  },
  {
    slug: 'luke-more5-21-1',
    title: 'Two small coins',
    aim: 'Compare amounts with plus quam and read a partitive phrase with ex.',
    practices: ['Say æra minuta duo and remember æ is eh.', 'Find the phrase that means \'more than all\'.'],
    passage: { reference: 'Luke 21:1–4', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Plus quam', body: 'Plus quam means \'more than\'. Quam joins the two things compared. The adverb plus stands in for a comparative adjective here, and the following word gives the standard of comparison.' },
    ],
    steps: [
      {
        title: 'The gift',
        body: 'A poor widow puts in two small coins.',
        lines: [
          { form: 'Vidit autem et quamdam viduam pauperculam', sound: 'VEE-deet OW-tehm eht KWAHM-dahm VEE-doo-ahm pow-PEHR-koo-lahm', gloss: 'but he also saw a certain poor little widow', note: 'autem is \'but\'; pauperculam is a diminutive of pauper, \'poor\'.' },
          { form: 'æra minuta duo', sound: 'EH-rah mee-NOO-tah DOO-oh', gloss: 'two small bronze coins', note: 'æ is pronounced eh.' },
        ],
      },
      {
        title: 'The comparison',
        body: 'Jesus compares her gift with the gifts of all the others.',
        lines: [
          { form: 'plus quam omnes', sound: 'ploos kwahm OHM-nehs', gloss: 'more than all' },
          { form: 'ex abundanti sibi', sound: 'eks ah-boon-DAHN-tee SEE-bee', gloss: 'out of what was abundant for themselves', note: 'ex with the ablative marks the source.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does plus quam introduce?', answer: 'It introduces the standard of comparison, \'more than\'.' },
      { prompt: 'How is æ in æra pronounced?', answer: 'It is pronounced eh, so EH-rah.' },
    ],
  },
  {
    slug: 'luke-more5-21-5',
    title: 'Not one stone left',
    aim: 'Recognise purpose and result with ne and the subjunctive, and read a future passive.',
    practices: ['Read videte ne seducamini aloud.', 'Note the future passive relinquetur.'],
    passage: { reference: 'Luke 21:5–11', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne with the subjunctive', body: 'After verbs of fearing or watching, ne introduces what is to be avoided: videte ne seducamini, \'see that you are not led astray\'. The subjunctive seducamini expresses the feared outcome. Bennett calls this a clause of fearing.' },
    ],
    steps: [
      {
        title: 'The warning',
        body: 'Jesus warns about deceivers who come in his name.',
        lines: [
          { form: 'Videte ne seducamini', sound: 'vee-DEH-teh neh seh-doo-KAH-mee-nee', gloss: 'see that you are not led astray', note: 'seducamini is present passive subjunctive, plural.' },
          { form: 'multi enim venient', sound: 'MOOL-tee EH-neem VEH-nee-ehnt', gloss: 'for many will come', note: 'enim is \'for\'; venient is future.' },
        ],
      },
      {
        title: 'The stones',
        body: 'A future passive says the stones will not be left.',
        lines: [
          { form: 'Interrogaverunt autem illum', sound: 'een-teh-roh-gah-VEH-roont OW-tehm EEL-loom', gloss: 'but they questioned him', note: 'autem is \'but\'; interrogaverunt is perfect.' },
          { form: 'non relinquetur lapis super lapidem', sound: 'non reh-leen-KWEH-toor LAH-peess SOO-pehr LAH-pee-dehm', gloss: 'not a stone will be left upon a stone', note: 'relinquetur is future passive, \'will be left\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ne introduce after videte?', answer: 'It introduces what the disciples must avoid, with a subjunctive verb.' },
      { prompt: 'What voice and tense is relinquetur?', answer: 'It is future passive, \'will be left\'.' },
    ],
  },
  {
    slug: 'luke-more5-21-12',
    title: 'Hands laid on you for the name',
    aim: 'Read the promise that opposition becomes testimony, and meet the future passive in injicient and tradentes.',
    practices: ['Say injicient and persequentur aloud, keeping the stress on the penult.', 'Find the phrase propter nomen meum and give its gloss.'],
    passage: { reference: 'Luke 21:12–15', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future and participle together', body: 'Latin often pairs a future verb with a participle that carries the action along. In injicient vobis manus suas the verb is future, \'they will lay on you their hands.\' The participle tradentes, \'handing over,\' describes the same people as they do it. English splits this into two clauses; Latin keeps it in one flow.' },
    ],
    steps: [
      {
        title: 'The future verb',
        body: 'Injicient is third person plural future. The ending marks the future, and the subject is the same \'they\' who persecute.',
        lines: [
          { form: 'injicient vobis manus suas', sound: 'een-YEE-chee-ent WOH-bees MAH-noos SOO-ahs', gloss: 'they will lay their hands on you', note: 'vobis is dative, \'on you.\'' },
          { form: 'persequentur', sound: 'per-seh-KWEN-toor', gloss: 'they will persecute', note: 'A future passive in form used with active sense here.' },
        ],
      },
      {
        title: 'The participle in the train',
        body: 'Tradentes agrees with the subject and names what they are doing as they persecute. The phrase in synagogas et custodias tells where.',
        lines: [
          { form: 'tradentes in synagogas et custodias', sound: 'trah-DEN-tes een see-NAH-gohs et koos-TOH-dee-ahs', gloss: 'handing you over to synagogues and prisons', note: 'tradentes is present active, plural.' },
          { form: 'trahentes ad reges et præsides', sound: 'trah-HEN-tes ahd REH-jes et preh-SEE-des', gloss: 'dragging you before kings and governors', note: 'præsides is the accusative plural of præses.' },
        ],
      },
      {
        title: 'Two small connectives',
        body: 'Autem and enim are common connectives that English often leaves out. Autem marks a turn, \'but, however.\' Enim gives a reason, \'for.\'',
        lines: [
          { form: 'continget autem vobis in testimonium', sound: 'kon-TEEN-jet OW-tem WOH-bees een tees-TEE-moh-nee-oom', gloss: 'but it will turn out for you as a testimony', note: 'autem is \'but, however.\'' },
          { form: 'ego enim dabo vobis os et sapientiam', sound: 'EH-goh EH-neem DAH-boh WOH-bees os et sah-pee-EN-tsee-ahm', gloss: 'for I will give you a mouth and wisdom', note: 'enim is \'for.\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is injicient, and who acts?', answer: 'It is future, and the same opponents act: they will lay hands on the disciples.' },
      { prompt: 'What does the participle tradentes add to the sentence?', answer: 'It describes the opponents as they persecute, namely by handing the disciples over.' },
    ],
  },
  {
    slug: 'luke-more5-21-16',
    title: 'Betrayed by kin, kept by patience',
    aim: 'See how a passive verb and a genitive of quality carry the warning and the promise.',
    practices: ['Read Trademini autem aloud and mark the stress on the antepenult.', 'Say eritis odio omnibus and give the sense of odio.'],
    passage: { reference: 'Luke 21:16–19', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A dative of purpose', body: 'In eritis odio omnibus the word odio is a dative naming what the disciples will be \'for\' — an object of hatred. The verb eritis is future, \'you will be.\' Latin can express this with a single noun in the dative where English needs a phrase.' },
    ],
    steps: [
      {
        title: 'The passive warning',
        body: 'Trademini is second person plural passive. The agents are named with a and the ablative: a parentibus, et fratribus, et cognatis, et amicis.',
        lines: [
          { form: 'Trademini autem a parentibus', sound: 'trah-DEH-mee-nee OW-tem ah pah-REN-tee-boos', gloss: 'but you will be handed over by parents', note: 'autem is \'but, however.\'' },
          { form: 'et morte afficient ex vobis', sound: 'et MOR-teh ahf-FEE-chee-ent eks WOH-bees', gloss: 'and they will put some of you to death', note: 'morte afficere is \'to put to death.\'' },
        ],
      },
      {
        title: 'Hatred and patience',
        body: 'Odio omnibus names what they will be to all. Then the promise turns on patientia, the means by which the souls are kept.',
        lines: [
          { form: 'eritis odio omnibus', sound: 'eh-REE-tees OH-dee-oh OM-nee-boos', gloss: 'you will be an object of hatred to all', note: 'odio is dative of purpose.' },
          { form: 'In patientia vestra possidebitis animas vestras', sound: 'een pah-tee-EN-tsee-ah VES-trah pos-see-DEH-bee-tees AH-nee-mahs VES-trahs', gloss: 'in your patience you will possess your souls', note: 'possidebitis is future.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is odio in eritis odio omnibus, and what does it express?', answer: 'It is dative, naming the purpose: the disciples will be \'for hatred\' to all.' },
      { prompt: 'How is the agent of Trademini marked?', answer: 'With a and the ablative, as in a parentibus, \'by parents.\'' },
    ],
  },
  {
    slug: 'luke-more5-21-20',
    title: 'When the army surrounds the city',
    aim: 'Read the warning to flee and notice the cum clause with the future perfect.',
    practices: ['Say Cum autem videritis and name the tense of videritis.', 'Read cadent in ore gladii and give the gloss of gladii.'],
    passage: { reference: 'Luke 21:20–24', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with the future perfect', body: 'Cum autem videritis uses a perfect-form verb after cum to mean \'when you will have seen.\' Latin often uses this after cum for a future event viewed as complete before the next action. The main clause then gives the command: tunc scitote.' },
    ],
    steps: [
      {
        title: 'The cum clause',
        body: 'Videritis is second person plural, perfect in form. With cum it sets the time for the command that follows.',
        lines: [
          { form: 'Cum autem videritis circumdari ab exercitu Jerusalem', sound: 'koom OW-tem vee-DEH-ree-tees cheer-koom-DAH-ree ahb ek-SER-chee-too yeh-ROO-sah-lem', gloss: 'but when you see Jerusalem surrounded by an army', note: 'circumdari is a passive infinitive.' },
          { form: 'tunc scitote quia appropinquavit desolatio ejus', sound: 'toonk shee-TOH-teh KWEE-ah ah-proh-peen-KWAH-veet deh-soh-LAH-tsee-oh EH-yoos', gloss: 'then know that its desolation has drawn near', note: 'scitote is a future imperative.' },
        ],
      },
      {
        title: 'The commands to flee',
        body: 'The three short clauses each name a group and a command. The verbs are present subjunctive in form, used here as commands.',
        lines: [
          { form: 'fugiant ad montes', sound: 'FOO-jee-ahnt ahd MON-tes', gloss: 'let them flee to the mountains', note: 'fugiant is third person plural.' },
          { form: 'non intrent in eam', sound: 'non EEN-trent een EH-ahm', gloss: 'let them not enter it', note: 'eam refers to Jerusalem.' },
        ],
      },
      {
        title: 'A reason with enim',
        body: 'Enim gives the reason for what precedes, \'for.\' Here it explains why those days are days of vengeance.',
        lines: [
          { form: 'erit enim pressura magna super terram', sound: 'EH-reet EH-neem pres-SOO-rah MAH-nyah SOO-per TER-rahm', gloss: 'for there will be great distress upon the earth', note: 'enim is \'for.\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum autem videritis mean, and why is the verb perfect in form?', answer: 'It means \'but when you will have seen,\' and the perfect form presents the seeing as complete before the next event.' },
      { prompt: 'What do the verbs fugiant and intrent express here?', answer: 'They are commands: \'let them flee\' and \'let them not enter.\'' },
    ],
  },
  {
    slug: 'luke-more5-21-25',
    title: 'Signs in sun and moon',
    aim: 'Read the cosmic signs and the call to lift up the head, meeting the ablative absolute.',
    practices: ['Say arescentibus hominibus and name the case of both words.', 'Read levate capita vestra and give the gloss of levate.'],
    passage: { reference: 'Luke 21:25–28', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The ablative absolute', body: 'His autem fieri incipientibus is an ablative absolute: a noun and participle standing apart from the main clause to set the time. \'With these things beginning to happen\' prepares for the command respicite. The main verb is not affected grammatically by the phrase.' },
    ],
    steps: [
      {
        title: 'The setting phrase',
        body: 'His and incipientibus are ablative, and fieri is the infinitive that completes them. The phrase hangs free of the main sentence.',
        lines: [
          { form: 'His autem fieri incipientibus', sound: 'hees OW-tem FEE-eh-ree een-chee-PEE-en-tee-boos', gloss: 'but as these things begin to happen', note: 'autem is \'but.\'' },
          { form: 'respicite, et levate capita vestra', sound: 'reh-SPEE-chee-teh et leh-VAH-teh KAH-pee-tah VES-trah', gloss: 'look up and lift your heads', note: 'Both verbs are plural imperatives.' },
        ],
      },
      {
        title: 'The reason given',
        body: 'Quoniam introduces the ground for the command: the redemption is near. Appropinquat is present, \'is drawing near.\'',
        lines: [
          { form: 'quoniam appropinquat redemptio vestra', sound: 'KWOH-nee-ahm ah-proh-PEEN-kwaht reh-DEMP-tsee-oh VES-trah', gloss: 'because your redemption is near', note: 'quoniam is \'because.\'' },
          { form: 'videbunt Filium hominis venientem in nube', sound: 'vee-DEH-boont FEE-lee-oom HOH-mee-nees veh-nee-EN-tem een NOO-beh', gloss: 'they will see the Son of man coming in a cloud', note: 'venientem agrees with Filium.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of His autem fieri incipientibus?', answer: 'It is an ablative absolute setting the time: \'as these things begin to happen.\'' },
      { prompt: 'What does quoniam appropinquat redemptio vestra give?', answer: 'It gives the reason for the command to lift up the head: the redemption is near.' },
    ],
  },
  {
    slug: 'luke-more5-21-29',
    title: 'The fig tree and the coming summer',
    aim: 'Recognize a temporal clause with cum and a verb in the present, and read the parable\'s short comparison.',
    practices: ['Say cum producunt aloud and name the tense of the verb.', 'Point to the two clauses joined by cum in verse 30.'],
    passage: { reference: 'Luke 21:29–33', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with the present', body: 'Cum here introduces the time when something happens: cum producunt, when they put forth. The verb producunt is present, and the main clause scitis is also present. Latin often uses cum this way for a general or repeated circumstance. Read the clause as a unit before translating the main clause.' },
    ],
    steps: [
      {
        title: 'Hear the time clause',
        body: 'The clause begins with cum and ends with fructum. The subject is the trees, carried over from ficulneam and arbores in the previous verse.',
        lines: [
          { form: 'cum producunt', sound: 'koom PROH-doo-koont', gloss: 'when they put forth', note: 'cum plus a present verb marks the time.' },
          { form: 'scitis', sound: 'SHEE-tees', gloss: 'you know', note: 'second person plural, present; sc before i is pronounced sh.' },
          { form: 'prope est æstas', sound: 'PROH-peh est EHS-tahs', gloss: 'summer is near', note: 'æ is pronounced eh.' },
        ],
      },
      {
        title: 'The comparison stated',
        body: 'Ita et vos opens the application: just so also you. The same pattern of cum plus present verb returns with videritis, and the main clause names what is near.',
        lines: [
          { form: 'Ita et vos', sound: 'EE-tah et wohs', gloss: 'so also you' },
          { form: 'cum videritis', sound: 'koom wee-DEH-ree-tees', gloss: 'when you see', note: 'the time clause again, this time with a completed-action form.' },
          { form: 'regnum Dei', sound: 'REH-nyoom DEH-ee', gloss: 'the kingdom of God', note: 'gn is pronounced ny.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The last verse adds autem to set the Lord\'s words against the passing of heaven and earth.',
        lines: [
          { form: 'verba autem mea', sound: 'WER-bah OW-tem MEH-ah', gloss: 'but my words', note: 'autem is a mild contrast, but or however.' },
          { form: 'non transibunt', sound: 'nohn trahn-SEE-boont', gloss: 'will not pass away' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum producunt mark in verse 30?', answer: 'It marks the time when the trees put forth fruit.' },
      { prompt: 'What two things does the passage say are near?', answer: 'Summer, in the parable, and the kingdom of God, in the application.' },
    ],
  },
  {
    slug: 'luke-more5-21-34',
    title: 'Watch yourselves and pray',
    aim: 'Read a purpose clause with ut and a command with ne, and notice how the passage contrasts day and night.',
    practices: ['Find the ne clause and the ut clause and say what each depends on.', 'Say vigilate itaque aloud and give the force of itaque.'],
    passage: { reference: 'Luke 21:34–38', href: '/word/read?book=Luke&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne and ut clauses', body: 'Attendite is followed by ne forte graventur: a negative clause of precaution, watch that they not be weighed down. Later, orantes is followed by ut digni habeamini: a positive clause of purpose, praying that you may be counted worthy. The same verb pattern serves both, and the particle ne or ut tells you which way it points.' },
    ],
    steps: [
      {
        title: 'The warning clause',
        body: 'The main command comes first, then the negative clause names what to avoid. Three items are listed with in and the ablative.',
        lines: [
          { form: 'Attendite autem vobis', sound: 'aht-TEN-dee-teh OW-tem WOH-bees', gloss: 'but pay attention to yourselves', note: 'autem is a mild contrast, but or however.' },
          { form: 'ne forte graventur', sound: 'neh FOR-teh grah-WEN-toor', gloss: 'lest perhaps they be weighed down', note: 'ne introduces the negative precaution.' },
          { form: 'corda vestra', sound: 'KOR-dah WES-trah', gloss: 'your hearts' },
        ],
      },
      {
        title: 'The prayer clause',
        body: 'Vigilate itaque is the main command, and orantes describes how. The ut clause states the goal of the praying.',
        lines: [
          { form: 'Vigilate itaque', sound: 'wee-jee-LAH-teh ee-TAH-kweh', gloss: 'watch, therefore', note: 'g before i is pronounced j.' },
          { form: 'omni tempore orantes', sound: 'OM-nee TEM-poh-reh oh-RAHN-tehs', gloss: 'praying at every time' },
          { form: 'ut digni habeamini', sound: 'oot DEEN-yee hah-beh-AH-mee-nee', gloss: 'that you may be counted worthy', note: 'ut introduces the purpose.' },
        ],
      },
      {
        title: 'Day and night',
        body: 'The closing verses set the daytime teaching in the temple against the nights on the mount called Oliveti.',
        lines: [
          { form: 'diebus docens in templo', sound: 'dee-EH-boos DOH-chehns een TEM-ploh', gloss: 'teaching in the temple by day', note: 'c before e is pronounced ch.' },
          { form: 'noctibus vero', sound: 'NOK-tee-boos WEH-roh', gloss: 'but at night', note: 'vero marks the contrast.' },
          { form: 'tamquam laqueus enim', sound: 'TAHM-kwahm LAH-kwehs EH-neem', gloss: 'for as a snare', note: 'enim gives the reason, for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ne clause in verse 34 tell the hearers to avoid?', answer: 'It warns that their hearts not be weighed down by excess and cares.' },
      { prompt: 'What does the ut clause in verse 36 express?', answer: 'It expresses the purpose of the praying, that they may be counted worthy to escape and to stand before the Son of man.' },
    ],
  },
]
