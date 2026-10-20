import type { CourseLesson } from './types'

export const latinLukeMore4Lessons: CourseLesson[] = [
  {
    slug: 'luke-more4-14-1',
    title: 'Asking whether it is lawful',
    aim: 'Read a yes-or-no question built with si and an impersonal licet.',
    practices: ['Say the question aloud with the stress on LEE-chet.', 'Find the two nouns joined by et after dixit ad.'],
    passage: { reference: 'Luke 14:1–6', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A question with si', body: 'Here si does not mean if in the ordinary sense; it introduces a direct question, so the whole clause means whether it is lawful. The verb licet is impersonal: it has no subject and takes a following infinitive, curare, to heal. Allen and Greenough treats such clauses under indirect questions.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Si licet sabbato curare? The word sabbato is a time expression, on the sabbath.',
        lines: [
          { form: 'Si licet sabbato curare', sound: 'see LEE-chet SAHB-bah-toh koo-RAH-reh', gloss: 'whether it is lawful to heal on the sabbath', note: 'si opens a question here, not a condition' },
        ],
      },
      {
        title: 'Who is asked',
        body: 'The question is put to two groups, each named with ad.',
        lines: [
          { form: 'dixit ad legisperitos et pharisæos', sound: 'DEEK-seet ahd leh-jees-peh-REE-tohs et fah-ree-SEH-ohs', gloss: 'he said to the experts in the law and the Pharisees' },
          { form: 'Et respondens Jesus dixit', sound: 'et reh-SPAWN-dens YEH-soos DEEK-seet', gloss: 'and Jesus answering said' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si do in Si licet sabbato curare?', answer: 'It introduces a direct yes-or-no question, so the clause means whether it is lawful.' },
      { prompt: 'Does licet have a personal subject?', answer: 'No, it is impersonal and is completed by the infinitive curare.' },
    ],
  },
  {
    slug: 'luke-more4-14-7',
    title: 'Choosing the first place',
    aim: 'Notice how a purpose clause with ut states the outcome of an invitation.',
    practices: ['Read the ut clause and name the verb it depends on.', 'Compare primo loco with novissimo loco.'],
    passage: { reference: 'Luke 14:7–11', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'The clause ut, cum venerit qui te invitavit, dicat tibi states the purpose of the command recumbe: sit lower so that your host may speak to you. The verb dicat is present subjunctive, which is the mood Latin uses after ut for purpose. Bennett sets out this use of ut with the subjunctive.' },
    ],
    steps: [
      {
        title: 'The command and its purpose',
        body: 'The main verb is an imperative; the ut clause tells what the hearer hopes will follow.',
        lines: [
          { form: 'recumbe in novissimo loco', sound: 'reh-KOOM-beh een noh-VEES-see-moh LOH-koh', gloss: 'recline in the lowest place' },
          { form: 'dicat tibi', sound: 'DEE-kaht TEE-bee', gloss: 'he may say to you', note: 'dicat is subjunctive after ut' },
        ],
      },
      {
        title: 'The words of the host',
        body: 'Inside the purpose clause a second cum clause sets the time.',
        lines: [
          { form: 'cum venerit qui te invitavit', sound: 'koom veh-NEH-reet kwee teh een-vee-TAH-veet', gloss: 'when the one who invited you has come' },
          { form: 'Amice, ascende superius', sound: 'AH-mee-cheh ah-SHEN-deh soo-PEH-ree-oos', gloss: 'Friend, go up higher' },
        ],
      },
      {
        title: 'The opening word',
        body: 'The parable is introduced with autem, which marks a slight turn and is best given a light gloss.',
        lines: [
          { form: 'Dicebat autem et ad invitatos parabolam', sound: 'DEE-cheh-baht OW-tem et ahd een-vee-TAH-tohs pah-RAH-boh-lahm', gloss: 'and he was telling a parable also to those invited', note: 'autem is a mild connective, here rendered and' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is dicat subjunctive?', answer: 'It stands in a purpose clause introduced by ut.' },
      { prompt: 'What does the ut clause explain?', answer: 'It gives the purpose of the command to take the lowest place.' },
    ],
  },
  {
    slug: 'luke-more4-14-12',
    title: 'Whom to invite',
    aim: 'Read a prohibition with noli and an infinitive, and a purpose clause with ne.',
    practices: ['Say noli vocare and then voca, noting the difference in mood.', 'Find the ne clause and give its verb.'],
    passage: { reference: 'Luke 14:12–14', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Prohibition with noli', body: 'Latin often forbids with noli, literally do not wish, plus an infinitive: noli vocare amicos tuos means do not invite your friends. The positive command in the next verse uses the plain imperative voca. Allen and Greenough describes noli with the infinitive as a common way to express a prohibition.' },
    ],
    steps: [
      {
        title: 'Forbidding and commanding',
        body: 'One verse forbids, the next commands; the mood of the verb marks the difference.',
        lines: [
          { form: 'noli vocare amicos tuos', sound: 'NOH-lee voh-KAH-reh ah-MEE-kohs TOO-ohs', gloss: 'do not invite your friends', note: 'noli with the infinitive forbids' },
          { form: 'voca pauperes, debiles, claudos, et cæcos', sound: 'VOH-kah POW-peh-rehs DEH-bee-lehs KLOW-dohs et CHEH-kohs', gloss: 'invite the poor, the weak, the lame, and the blind' },
        ],
      },
      {
        title: 'The warning clause',
        body: 'The ne clause gives the feared result of inviting the wrong guests.',
        lines: [
          { form: 'ne forte te et ipsi reinvitent', sound: 'neh FOR-teh teh et EEP-see reh-een-VEE-tent', gloss: 'lest perhaps they too invite you back', note: 'ne forte introduces a clause of feared result' },
          { form: 'et fiat tibi retributio', sound: 'et FEE-aht TEE-bee reh-tree-BOO-tsee-oh', gloss: 'and it become a repayment to you' },
        ],
      },
      {
        title: 'Two connectives',
        body: 'The verse opens with autem and closes with enim; both are small connectives that English often leaves light.',
        lines: [
          { form: 'Dicebat autem et ei, qui invitaverat', sound: 'DEE-cheh-baht OW-tem et EH-ee kwee een-vee-TAH-veh-raht', gloss: 'and he was saying also to the one who had invited him', note: 'autem is a mild connective, here rendered and' },
          { form: 'retribuetur enim tibi', sound: 'reh-tree-BOO-eh-toor EH-neem TEE-bee', gloss: 'for it will be repaid to you', note: 'enim gives the reason, for' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does noli vocare differ from voca?', answer: 'Noli with the infinitive forbids the action, while voca is a plain positive command.' },
      { prompt: 'What does the ne clause express?', answer: 'It names the feared result, that the guests might invite you back.' },
    ],
  },
  {
    slug: 'luke-more4-14-15',
    title: 'Excuses at the great supper',
    aim: 'Read a future indicative inside a relative clause and a purpose clause with ut.',
    practices: ['Find the relative clause that begins with qui and give its verb.', 'Read the ut clause after misit and name the verb of going.'],
    passage: { reference: 'Luke 14:15–20', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clause with a future verb', body: 'In Beatus qui manducabit panem in regno Dei the relative qui takes the future indicative manducabit, will eat. The clause describes the person called blessed. Lewis and Short is a reliable guide to the range of such future forms.' },
    ],
    steps: [
      {
        title: 'The blessing',
        body: 'The relative clause follows the adjective beatus and tells who is blessed.',
        lines: [
          { form: 'Beatus qui manducabit panem in regno Dei', sound: 'beh-AH-toos kwee mahn-doo-KAH-beet PAH-nem een REH-nyoh DEH-ee', gloss: 'blessed is the one who will eat bread in the kingdom of God', note: 'manducabit is future indicative' },
        ],
      },
      {
        title: 'Sending to invite',
        body: 'The ut clause states the purpose of sending the servant.',
        lines: [
          { form: 'misit servum suum hora cœnæ', sound: 'MEE-seet SEHR-voom SOO-oom OH-rah CHEH-neh', gloss: 'he sent his servant at the hour of the supper' },
          { form: 'dicere invitatis ut venirent', sound: 'DEE-cheh-reh een-vee-TAH-tees oot veh-NEE-rent', gloss: 'to say to those invited that they should come', note: 'venirent is subjunctive after ut' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood is manducabit?', answer: 'It is future indicative, will eat.' },
      { prompt: 'What does the ut clause after dicere express?', answer: 'It gives the content of the message, that the invited guests should come.' },
    ],
  },
  {
    slug: 'luke-more4-14-21',
    title: 'The servant reports and the master sends',
    aim: 'Learn to read a report and a command in Latin, noticing the dative of the person told and the imperative forms.',
    practices: ['Say the syllables of servo suo and exi cito aloud.', 'Find the two imperatives in the master\'s speech.'],
    passage: { reference: 'Luke 14:21–24', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative of the person addressed', body: 'In nuntiavit hæc domino suo and dixit servo suo, the person told stands in the dative: domino, servo. The same case marks the one for whom something is done. Allen and Greenough treats this dative of the indirect object.' },
    ],
    steps: [
      {
        title: 'The report',
        body: 'The servant brings news to his master. Notice the dative domino suo after nuntiavit.',
        lines: [
          { form: 'nuntiavit hæc domino suo', sound: 'noon-tee-AH-weet hehk DOH-mee-noh SOO-oh', gloss: 'he reported these things to his master' },
          { form: 'Dico autem vobis', sound: 'DEE-koh OW-tehm VOH-bees', gloss: 'but I say to you' },
        ],
      },
      {
        title: 'The command',
        body: 'The master, angry, speaks to his servant. Exi and introduc are commands.',
        lines: [
          { form: 'Exi cito', sound: 'EHK-see CHEE-toh', gloss: 'go out quickly' },
          { form: 'introduc huc', sound: 'een-TROH-dook hook', gloss: 'bring in here' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is servo in dixit servo suo?', answer: 'It is dative, marking the person spoken to.' },
      { prompt: 'Which word in Exi cito in plateas is a command?', answer: 'Exi is the imperative \'go out\'.' },
    ],
  },
  {
    slug: 'luke-more4-14-25',
    title: 'The crowds follow and the cost is named',
    aim: 'See how a condition with si and a negative with non express the demand of discipleship.',
    practices: ['Read si quis venit ad me aloud, then non odit.', 'Note the repeated et joining the list of family members.'],
    passage: { reference: 'Luke 14:25–27', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Si with the indicative', body: 'Si quis venit ad me, et non odit... sets a condition in the indicative: \'if anyone comes... and does not hate...\'. The apodosis is non potest meus esse discipulus. Bennett describes si with the indicative in simple conditions.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The sentence begins with si and a present verb, then adds a negative clause.',
        lines: [
          { form: 'Si quis venit ad me', sound: 'see kwees VEH-neet ahd meh', gloss: 'if anyone comes to me' },
          { form: 'Ibant autem turbæ multæ', sound: 'EE-bahnt OW-tehm TOOR-beh MOOL-teh', gloss: 'but great crowds were going' },
        ],
      },
      {
        title: 'The conclusion',
        body: 'The result is stated with potest and the infinitive esse.',
        lines: [
          { form: 'non potest meus esse discipulus', sound: 'nohn POH-test MEH-oos EHS-seh dee-SHEE-poo-loos', gloss: 'he cannot be my disciple' },
          { form: 'discipulus', sound: 'dee-SHEE-poo-loos', gloss: 'disciple' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word introduces the condition in verse 26?', answer: 'Si, meaning \'if\'.' },
      { prompt: 'What does non potest meus esse discipulus mean?', answer: 'He cannot be my disciple.' },
    ],
  },
  {
    slug: 'luke-more4-14-28',
    title: 'Counting the cost with purpose and result',
    aim: 'Recognize the supine with ad and the ne clause of result in the parables of the tower and the king.',
    practices: ['Say ad perficiendum and ne incipiant aloud.', 'Find the two purpose expressions with ad and the two ne clauses.'],
    passage: { reference: 'Luke 14:28–33', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ad with the supine', body: 'Ad perficiendum uses the supine after ad to express purpose: \'to finish\'. The same form appears in ad perficiendum after habeat. Allen and Greenough explains the supine with ad.' },
    ],
    steps: [
      {
        title: 'Purpose with ad',
        body: 'The builder counts the cost for the purpose of finishing.',
        lines: [
          { form: 'si habeat ad perficiendum', sound: 'see HAH-beh-aht ahd pehr-fee-chee-EHN-doom', gloss: 'if he has [enough] to finish' },
          { form: 'Quis enim ex vobis', sound: 'kwees EH-neem ehks VOH-bees', gloss: 'for which of you' },
        ],
      },
      {
        title: 'Result with ne',
        body: 'The negative purpose or result clause uses ne with the subjunctive: ne incipiant illudere ei.',
        lines: [
          { form: 'incipiant illudere ei', sound: 'een-CHEE-pee-ahnt eel-LOO-deh-reh EH-ee', gloss: 'they begin to mock him' },
          { form: 'posuerit fundamentum', sound: 'poh-soo-EH-reet foon-dah-MEHN-toom', gloss: 'he has laid the foundation' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ad perficiendum express?', answer: 'Purpose: \'for finishing\' or \'to finish\'.' },
      { prompt: 'What does ne incipiant illudere ei mean?', answer: 'Lest they begin to mock him.' },
    ],
  },
  {
    slug: 'luke-more4-14-34',
    title: 'Salt and hearing',
    aim: 'Read a conditional sentence about salt and the call to hear, noting the future passive and the gerundive.',
    practices: ['Say si autem sal evanuerit and audiat aloud.', 'Notice the gerundive audiendi after aures.'],
    passage: { reference: 'Luke 14:34–35', href: '/word/read?book=Luke&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Gerundive with aures', body: 'Aures audiendi uses the gerundive audiendi, \'of hearing\', to describe the ears\' purpose. The form is a verbal adjective in -ndus. Bennett covers the gerundive.' },
    ],
    steps: [
      {
        title: 'The condition about salt',
        body: 'Si autem sal evanuerit states a future condition; the question in quo condietur follows.',
        lines: [
          { form: 'si autem sal evanuerit', sound: 'see OW-tehm sahl eh-vah-noo-EH-reet', gloss: 'but if the salt has lost its taste' },
          { form: 'in quo condietur', sound: 'een kwoh kohn-dee-EH-tsoor', gloss: 'with what will it be seasoned' },
        ],
      },
      {
        title: 'The call to hear',
        body: 'The sentence ends with a jussive subjunctive audiat and the gerundive audiendi.',
        lines: [
          { form: 'Qui habet aures audiendi, audiat', sound: 'kwee HAH-beht OW-rehs ow-dee-EHN-dee OW-dee-aht', gloss: 'whoever has ears to hear, let him hear' },
          { form: 'foras mittetur', sound: 'FOH-rahs meet-TEH-toor', gloss: 'it will be thrown outside' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does audiendi mean in aures audiendi?', answer: 'It is a gerundive meaning \'of hearing\' or \'for hearing\'.' },
      { prompt: 'What mood is audiat?', answer: 'It is subjunctive, used here as a command: \'let him hear\'.' },
    ],
  },
  {
    slug: 'luke-more4-15-1',
    title: 'Who draws near to hear',
    aim: 'Read the opening scene and notice how a purpose clause is expressed with ut and a verb in the subjunctive.',
    practices: ['Say the opening words aloud with the stress marked.', 'Point out the purpose clause and name the verb form it uses.'],
    passage: { reference: 'Luke 15:1–3', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'Latin often states a purpose with ut plus a verb in the subjunctive: ut audirent, \'so that they might hear.\' The same shape recurs in the next verses. Bennett treats this use of ut in his syntax chapters.' },
    ],
    steps: [
      {
        title: 'The crowd and its aim',
        body: 'The first verse names two groups and gives their reason for coming.',
        lines: [
          { form: 'Erant autem appropinquantes ei', sound: 'EH-rahnt OW-tehm ap-pro-pin-KWAHN-tehs AY', gloss: 'Now they were drawing near to him', note: 'autem is a mild connective, \'now, moreover.\'' },
          { form: 'publicani, et peccatores', sound: 'poo-blee-KAH-nee eht peh-kah-TOH-rehs', gloss: 'tax collectors and sinners' },
          { form: 'ut audirent illum', sound: 'oot ow-DEE-rehnt EEL-loom', gloss: 'so that they might hear him', note: 'ut with a subjunctive verb states the purpose.' },
        ],
      },
      {
        title: 'The complaint',
        body: 'The second verse reports what the religious leaders were saying.',
        lines: [
          { form: 'Et murmurabant', sound: 'eht moor-moo-RAH-bahnt', gloss: 'And they were murmuring' },
          { form: 'Quia hic peccatores recipit', sound: 'KWEE-ah eek peh-kah-TOH-rehs reh-CHEE-peet', gloss: 'Because this man receives sinners', note: 'recipit has soft c before i: reh-CHEE-peet.' },
          { form: 'et manducat cum illis', sound: 'eht MAHN-doo-kaht koom EEL-lees', gloss: 'and eats with them' },
        ],
      },
      {
        title: 'The parable is introduced',
        body: 'The third verse gives the setting for what follows.',
        lines: [
          { form: 'Et ait ad illos', sound: 'eht AH-eet ahd EEL-lohs', gloss: 'And he said to them' },
          { form: 'parabolam istam dicens', sound: 'pah-RAH-boh-lahm EES-tahm DEE-chehns', gloss: 'this parable, saying', note: 'dicens has soft c before e: DEE-chehns.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut audirent express?', answer: 'It expresses purpose: \'so that they might hear.\'' },
      { prompt: 'What mood follows ut in this purpose clause?', answer: 'The subjunctive, here audirent.' },
    ],
  },
  {
    slug: 'luke-more4-15-4',
    title: 'The shepherd and the lost sheep',
    aim: 'Notice how a present-tense verb carries the main action while a cum clause sets the time.',
    practices: ['Read the question aloud and mark the stressed syllables.', 'Find the cum clause and say what tense its verb has.'],
    passage: { reference: 'Luke 15:4–7', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Time with cum', body: 'A clause with cum plus a subjunctive verb can mark the time of the main action: cum invenerit eam, \'when he has found it.\' The main verb then follows in the present. Allen and Greenough covers cum clauses in the syntax of subordinate clauses.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The fourth verse asks who would not leave the ninety-nine.',
        lines: [
          { form: 'Quis ex vobis homo', sound: 'kwees eks VOH-bees HOH-moh', gloss: 'Which man of you' },
          { form: 'qui habet centum oves', sound: 'kwee HAH-beht CHEN-toom OH-vehs', gloss: 'who has a hundred sheep', note: 'centum has soft c before e: CHEN-toom.' },
          { form: 'nonne dimittit nonaginta novem in deserto', sound: 'NOHN-neh dee-MEET-teet noh-nah-GEEN-tah NOH-vehm een deh-SEHR-toh', gloss: 'does he not leave the ninety-nine in the desert', note: 'nonne expects the answer yes.' },
        ],
      },
      {
        title: 'Finding and rejoicing',
        body: 'The fifth and sixth verses describe the shepherd\'s joy.',
        lines: [
          { form: 'Et cum invenerit eam', sound: 'eht koom in-VEH-neh-reet EH-ahm', gloss: 'And when he has found it', note: 'cum with a subjunctive verb marks the time.' },
          { form: 'imponit in humeros suos gaudens', sound: 'eem-POH-neet een OO-meh-rohs SOO-ohs GOW-dehns', gloss: 'he lays it on his own shoulders, rejoicing' },
          { form: 'Congratulamini mihi', sound: 'kon-grah-too-LAH-mee-nee MEE-hee', gloss: 'Rejoice with me' },
        ],
      },
      {
        title: 'Joy in heaven',
        body: 'The seventh verse draws the comparison.',
        lines: [
          { form: 'Dico vobis quod ita gaudium erit in cælo', sound: 'DEE-koh WOH-bees kwod EE-tah GOW-dee-oom EH-reet een CHEH-loh', gloss: 'I tell you that so there will be joy in heaven', note: 'cælo: æ is eh, and c before æ is ch: CHEH-loh.' },
          { form: 'super uno peccatore pœnitentiam agente', sound: 'SOO-pehr OO-noh peh-kah-TOH-reh peh-nee-TEN-tsee-ahm ah-GEHN-teh', gloss: 'over one sinner who repents', note: 'pœnitentiam: œ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum invenerit eam mark?', answer: 'It marks the time of the main action: \'when he has found it.\'' },
      { prompt: 'What mood is invenerit after cum?', answer: 'The subjunctive.' },
    ],
  },
  {
    slug: 'luke-more4-15-8',
    title: 'The woman and the lost coin',
    aim: 'See how a relative clause with a subjunctive verb can describe a quality rather than a fact.',
    practices: ['Read the opening question aloud.', 'Identify the relative clause and say why its verb is subjunctive.'],
    passage: { reference: 'Luke 15:8–10', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clause of characteristic', body: 'A relative clause with a subjunctive verb can describe what kind of person is meant: quæ mulier habens drachmas decem, \'what woman having ten drachmas.\' The subjunctive marks a type, not a single event. Bennett describes this use of the relative.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The eighth verse asks which woman would not light a lamp.',
        lines: [
          { form: 'Aut quæ mulier habens drachmas decem', sound: 'owt kweh MOO-lee-ehr HAH-behns DRAHK-mahs DEH-chem', gloss: 'Or what woman having ten drachmas', note: 'decem has soft c before e: DEH-chem.' },
          { form: 'nonne accendit lucernam', sound: 'NOHN-neh aht-CHEN-deet loo-CHER-nahm', gloss: 'does she not light a lamp', note: 'cc before e is t-ch: aht-CHEN-deet.' },
          { form: 'et everrit domum, et quærit diligenter', sound: 'eht eh-VEHR-reet DOH-moom eht KWEH-reet dee-lee-JEN-tehr', gloss: 'and sweep the house, and search carefully' },
        ],
      },
      {
        title: 'Calling the neighbors',
        body: 'The ninth verse repeats the call to rejoice.',
        lines: [
          { form: 'Et cum invenerit convocat amicas et vicinas', sound: 'eht koom in-VEH-neh-reet kon-VOH-kaht ah-MEE-kahs eht vee-CHEE-nahs', gloss: 'And when she has found it she calls together her friends and neighbors', note: 'vicinas has soft c before i: vee-CHEE-nahs.' },
          { form: 'Congratulamini mihi', sound: 'kon-grah-too-LAH-mee-nee MEE-hee', gloss: 'Rejoice with me' },
          { form: 'quia inveni drachmam quam perdideram', sound: 'KWEE-ah in-VEH-nee DRAHK-mahm kwahm pehr-DEE-deh-rahm', gloss: 'because I have found the drachma that I had lost' },
        ],
      },
      {
        title: 'Joy before the angels',
        body: 'The tenth verse closes the scene.',
        lines: [
          { form: 'Ita, dico vobis', sound: 'EE-tah DEE-koh WOH-bees', gloss: 'So, I tell you' },
          { form: 'gaudium erit coram angelis Dei', sound: 'GOW-dee-oom EH-reet KOH-rahm AHN-jeh-lees DEH-ee', gloss: 'there will be joy before the angels of God', note: 'g before e is j: AHN-jeh-lees.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the subjunctive in quæ mulier habens drachmas decem do?', answer: 'It marks the woman as a type, \'what woman,\' rather than naming a fact.' },
      { prompt: 'What does nonne accendit expect as an answer?', answer: 'It expects the answer yes: \'does she not light a lamp?\'' },
    ],
  },
  {
    slug: 'luke-more4-15-11',
    title: 'A father and two sons',
    aim: 'Read the opening of the parable and notice an ablative absolute with a perfect passive participle.',
    practices: ['Read the third verse aloud and mark the stress.', 'Find the ablative absolute and name its two parts.'],
    passage: { reference: 'Luke 15:11–13', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'A noun in the ablative with a participle in the ablative can stand apart from the main sentence to set the scene: congregatis omnibus, \'when all had been gathered.\' Allen and Greenough treats the ablative absolute in its syntax of cases.' },
    ],
    steps: [
      {
        title: 'The father and the request',
        body: 'The eleventh and twelfth verses introduce the father and the younger son.',
        lines: [
          { form: 'Ait autem: Homo quidam habuit duos filios', sound: 'AH-eet OW-tehm HOH-moh KWEE-dahm HAH-boo-eet DOO-ohs FEE-lee-ohs', gloss: 'But he said: A certain man had two sons', note: 'autem is a mild connective, \'but, moreover.\'' },
          { form: 'et dixit adolescentior ex illis patri', sound: 'eht DEEK-seet ah-doh-leh-SHEN-tsee-ohr eks EEL-lees PAH-tree', gloss: 'and the younger of them said to his father', note: 'adolescentior has sc before e, pronounced sh: ah-doh-leh-SHEN-tsee-ohr.' },
          { form: 'Pater, da mihi portionem substantiæ', sound: 'PAH-tehr dah MEE-hee por-TSEE-oh-nehm soob-STAHN-tsee-eh', gloss: 'Father, give me the share of the property', note: 'substantia has ti before a vowel, unstressed: -TSEE-.' },
        ],
      },
      {
        title: 'The younger son leaves',
        body: 'The thirteenth verse sets the scene with an ablative absolute.',
        lines: [
          { form: 'Et non post multos dies', sound: 'eht nohn pohst MOOL-tohs DEE-ehs', gloss: 'And not after many days' },
          { form: 'congregatis omnibus', sound: 'kon-greh-GAH-tees OHM-nee-boos', gloss: 'when all had been gathered', note: 'congregatis omnibus is an ablative absolute.' },
          { form: 'adolescentior filius peregre profectus est', sound: 'ah-doh-leh-SHEN-tsee-ohr FEE-lee-oos PEH-reh-greh proh-FEK-toos est', gloss: 'the younger son set out abroad', note: 'adolescentior has sc before e, pronounced sh: ah-doh-leh-SHEN-tsee-ohr.' },
        ],
      },
      {
        title: 'Waste in a far country',
        body: 'The verse ends with the result of the journey.',
        lines: [
          { form: 'in regionem longinquam', sound: 'een reh-JEE-oh-nehm lon-GEEN-kwahm', gloss: 'into a far country', note: 'g before e is j: reh-JEE-oh-nehm.' },
          { form: 'et ibi dissipavit substantiam suam', sound: 'eht EE-bee dees-see-PAH-veet soob-STAHN-tsee-ahm SOO-ahm', gloss: 'and there he squandered his property' },
          { form: 'vivendo luxuriose', sound: 'vee-VEHN-doh look-soo-ree-OH-seh', gloss: 'by living luxuriously' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two parts of congregatis omnibus?', answer: 'A noun and a participle, both in the ablative, forming an ablative absolute.' },
      { prompt: 'What does the ablative absolute here set?', answer: 'It sets the time: \'when all had been gathered.\'' },
    ],
  },
  {
    slug: 'luke-more4-15-14',
    title: 'Famine in the region',
    aim: 'Read the narrative of the famine and recognize the imperfect and perfect forms that carry the story forward.',
    practices: ['Say facta est and cœpit aloud with correct stress.', 'Match each verb form to its gloss.'],
    passage: { reference: 'Luke 15:14–16', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two past tenses at work', body: 'Latin often pairs a completed action with a following state. Here consummasset names what was finished, and facta est names what came to be. The verb cœpit, "began," then takes a complementary infinitive, egere, "to be in need." Read the pair as one movement: the spending was done, and the hunger began.' },
    ],
    steps: [
      {
        title: 'The completed action',
        body: 'Consummasset is a pluperfect form: it looks back on an action already finished before the famine came.',
        lines: [
          { form: 'omnia consummasset', sound: 'OM-ni-a kon-soo-MAHS-set', gloss: 'he had spent everything', note: 'omnia is neuter plural, "all things."' },
        ],
      },
      {
        title: 'The new state',
        body: 'Facta est introduces what came about. Cœpit then opens a second verb, egere, in the infinitive.',
        lines: [
          { form: 'facta est fames valida', sound: 'FAHK-tah est FAH-mes WAH-li-dah', gloss: 'a severe famine came about', note: 'fames is feminine; valida agrees with it.' },
          { form: 'cœpit egere', sound: 'CHEH-pit EH-jeh-reh', gloss: 'he began to be in need', note: 'cœpit takes the infinitive egere.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cœpit egere mean, and how are the two verbs related?', answer: 'It means "he began to be in need," with cœpit taking egere as its complementary infinitive.' },
      { prompt: 'Does facta est describe an action already finished or a new situation?', answer: 'It describes a new situation coming about, the famine that followed the spending.' },
    ],
  },
  {
    slug: 'luke-more4-15-17',
    title: 'Coming to himself',
    aim: 'Read the son\'s resolve and recognize how a purpose clause is built with a future form and a subjunctive.',
    practices: ['Read surgam and ibo as one resolve.', 'Identify the purpose expressed by fac me sicut unum.'],
    passage: { reference: 'Luke 15:17–20', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Resolve and purpose', body: 'The son speaks to himself in the future: surgam, "I will rise," and ibo, "I will go." The words dicam ei then introduce what he will say. A request follows in the imperative, fac, "make," with sicut unum, "like one." Bennett notes that such plain futures carry a resolve as well as a prediction.' },
    ],
    steps: [
      {
        title: 'The resolve',
        body: 'Two futures stand side by side, joined by et, and express a decision.',
        lines: [
          { form: 'surgam, et ibo', sound: 'SOOR-gahm et EE-bo', gloss: 'I will rise and I will go', note: 'Both are first person singular future.' },
        ],
      },
      {
        title: 'The request',
        body: 'Fac is an imperative, and sicut introduces the comparison.',
        lines: [
          { form: 'fac me sicut unum', sound: 'fahk meh SEE-koot OO-noom', gloss: 'make me like one', note: 'unum is masculine accusative, agreeing with an understood man.' },
          { form: 'de mercenariis tuis', sound: 'deh mehr-cheh-NAH-ree-ees TOO-ees', gloss: 'of your hired workers', note: 'de takes the ablative.' },
        ],
      },
      {
        title: 'The turning point',
        body: 'Autem marks a mild contrast, "however," as the son comes to himself.',
        lines: [
          { form: 'In se autem reversus', sound: 'in seh OW-tem reh-WEHR-soos', gloss: 'but when he had come to himself', note: 'autem is a mild contrast, "but" or "however."' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do surgam and ibo express together?', answer: 'A resolve: "I will rise and I will go."' },
      { prompt: 'What case follows de in de mercenariis tuis?', answer: 'The ablative, as in mercenariis and tuis.' },
    ],
  },
  {
    slug: 'luke-more4-15-21',
    title: 'Bring the best robe',
    aim: 'Read the father\'s commands and recognize imperative forms addressed to servants.',
    practices: ['Say proferte and induite with correct stress.', 'Note which commands take an accusative object.'],
    passage: { reference: 'Luke 15:21–24', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands to servants', body: 'The father speaks to his servants in the plural imperative: proferte, "bring out," induite, "clothe," date, "give," and adducite, "lead here." Each command carries an accusative object, and the clothing verbs take the person clothed in the accusative as well. Allen and Greenough treats this double accusative with verbs of clothing as a standard pattern.' },
    ],
    steps: [
      {
        title: 'The first commands',
        body: 'Proferte and induite are plural imperatives, and each governs an accusative.',
        lines: [
          { form: 'proferte stolam primam', sound: 'pro-FEHR-teh STO-lahm PREE-mahm', gloss: 'bring out the best robe', note: 'stolam is feminine accusative; primam agrees with it.' },
          { form: 'induite illum', sound: 'in-DOO-i-teh EEL-loom', gloss: 'clothe him', note: 'induite takes the person clothed in the accusative.' },
        ],
      },
      {
        title: 'The speaker',
        body: 'Autem marks a mild contrast, "but" or "however," as the father answers.',
        lines: [
          { form: 'Dixit autem pater', sound: 'DEEK-sit OW-tem PAH-ter', gloss: 'but the father said', note: 'autem is a mild contrast, "but" or "however."' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number are proferte and induite, and to whom are they addressed?', answer: 'They are plural imperatives, addressed to the servants.' },
      { prompt: 'What case does induite give the person clothed?', answer: 'The accusative, as in illum.' },
    ],
  },
  {
    slug: 'luke-more4-15-25',
    title: 'The elder son in the field',
    aim: 'Read the elder son\'s return and recognize imperfect forms that set the scene.',
    practices: ['Say erat and veniret with correct stress.', 'Distinguish the imperfect scene-setting from the completed actions.'],
    passage: { reference: 'Luke 15:25–28', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Setting the scene', body: 'Latin uses the imperfect to describe what was ongoing: erat, "he was," and nolebat, "he was unwilling." The clause cum veniret, "when he was coming," also uses an imperfect form to frame the action. The completed events, audivit and vocavit, then stand in the perfect. Lewis and Short is a reliable guide to these tense values.' },
    ],
    steps: [
      {
        title: 'The ongoing state',
        body: 'Erat and nolebat describe conditions rather than single events.',
        lines: [
          { form: 'Erat autem filius ejus senior in agro', sound: 'EH-raht OW-tem FEE-li-oos EH-yoos SEH-ni-or in AH-gro', gloss: 'his elder son was in the field, however', note: 'autem is a mild contrast, "however."' },
          { form: 'nolebat introire', sound: 'no-LEH-baht in-TRO-i-reh', gloss: 'he was unwilling to go in', note: 'nolebat takes the infinitive introire.' },
        ],
      },
      {
        title: 'The framing clause',
        body: 'Cum with an imperfect form sets the time for the main action.',
        lines: [
          { form: 'audivit symphoniam et chorum', sound: 'ow-DEE-wit seem-FO-ni-ahm et KHO-rooms', gloss: 'he heard music and dancing', note: 'audivit is perfect, a completed event.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why are erat and nolebat imperfect rather than perfect?', answer: 'They describe ongoing states, "he was" and "he was unwilling," not single completed events.' },
      { prompt: 'What does cum veniret frame?', answer: 'It sets the time for the main action that follows, his hearing the music.' },
    ],
  },
  {
    slug: 'luke-more4-15-29',
    title: 'The father\'s answer to the elder son',
    aim: 'Read the elder son\'s complaint and the father\'s reply, noticing how a purpose clause with ut states the goal.',
    practices: ['Say the purpose clause aloud and name the goal it states.', 'Match each form to its gloss before reading the whole sentence.'],
    passage: { reference: 'Luke 15:29–32', href: '/word/read?book=Luke&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'In this verse the son says he never received a kid so that he might feast with his friends. The word ut introduces the goal of the missing gift. Read ut cum amicis meis epularer as one unit: the feasting is the purpose, not a second statement. Latin marks purpose this way; Bennett describes the ut clause of purpose.' },
    ],
    steps: [
      {
        title: 'Hear the complaint',
        body: 'The son lists his long service and his father\'s never giving. Read the clause slowly.',
        lines: [
          { form: 'Ecce tot annis servio tibi', sound: 'EHT-cheh toht AN-nees SEHR-vee-oh TEE-bee', gloss: 'Look, for so many years I serve you', note: 'ecce is a pointer word, here drawing attention to the length of service.' },
          { form: 'et numquam dedisti mihi hædum', sound: 'eht NOOM-kwah deh-DEE-stee MEE-hee HEH-doom', gloss: 'and you never gave me a kid', note: 'hædum is the accusative object of dedisti.' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The gift he wanted had a goal. The ut clause names it.',
        lines: [
          { form: 'ut cum amicis meis epularer', sound: 'oot koom ah-MEE-chees MEH-ees eh-poo-LAH-rehr', gloss: 'so that I might feast with my friends', note: 'ut introduces the purpose; epularer is the verb of the clause.' },
        ],
      },
      {
        title: 'The father\'s reply',
        body: 'The father answers with a statement of fact and a call to rejoice.',
        lines: [
          { form: 'epulari autem, et gaudere oportebat', sound: 'eh-poo-LAH-ree OW-tehm eht gow-DEH-reh oh-POHR-teh-baht', gloss: 'but it was necessary to feast and rejoice', note: 'autem marks a contrast with the son\'s complaint.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the word ut introduce in this sentence?', answer: 'It introduces the purpose, the goal the son had in mind.' },
      { prompt: 'Whose friends are meant in cum amicis meis?', answer: 'The son\'s own friends, since meis is his.' },
    ],
  },
  {
    slug: 'luke-more4-16-1',
    title: 'A steward accused',
    aim: 'Read the opening of the parable and see how a relative clause with qui describes the steward.',
    practices: ['Point to the noun the qui clause describes.', 'Read the accusation aloud and give the gloss of each part.'],
    passage: { reference: 'Luke 16:1–4', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The relative qui', body: 'The steward is first named, then described by a clause beginning with qui. The clause adds information about the same person. Read homo quidam erat dives, qui habebat villicum as one sentence: the rich man is the one who had a steward. Allen and Greenough treats the relative pronoun as agreeing with its antecedent in gender and number.' },
    ],
    steps: [
      {
        title: 'The rich man and his steward',
        body: 'The sentence introduces two people. The relative clause ties them together.',
        lines: [
          { form: 'Homo quidam erat dives', sound: 'HOH-moh KWEE-dahm EH-raht DEE-vehs', gloss: 'a certain man was rich' },
          { form: 'qui habebat villicum', sound: 'kwee hah-BEH-baht VEEL-lee-koom', gloss: 'who had a steward', note: 'qui refers back to the rich man.' },
          { form: 'Dicebat autem et ad discipulos suos', sound: 'DEE-cheh-baht OW-tehm eht ahd dee-SHEE-poo-lohs SOO-ohs', gloss: 'he was saying also to his disciples' },
        ],
      },
      {
        title: 'The report',
        body: 'The steward\'s trouble is stated with a passive verb and a comparison.',
        lines: [
          { form: 'hic diffamatus est apud illum', sound: 'heek deef-fah-MAH-toos ehst AH-pood EEL-loom', gloss: 'this one was accused before him', note: 'apud illum means in his presence, before him.' },
          { form: 'quasi dissipasset bona ipsius', sound: 'KWAH-see dees-see-PAHS-seht BOH-nah EEP-see-oos', gloss: 'as if he had squandered his goods', note: 'ipsius points back to the rich man.' },
        ],
      },
      {
        title: 'The master\'s summons',
        body: 'The master calls the steward and speaks to him.',
        lines: [
          { form: 'Et vocavit illum, et ait illi', sound: 'eht voh-KAH-veet EEL-loom eht AH-eet EEL-lee', gloss: 'and he called him and said to him' },
          { form: 'jam enim non poteris villicare', sound: 'yahm EH-neem nohn poh-TEH-rees VEEL-lee-KAH-reh', gloss: 'for now you will not be able to be steward', note: 'enim gives the reason for the summons.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the clause qui habebat villicum tell us?', answer: 'It describes the rich man as the one who had a steward.' },
      { prompt: 'Who is meant by ipsius in bona ipsius?', answer: 'The rich man, the owner of the goods.' },
    ],
  },
  {
    slug: 'luke-more4-16-5',
    title: 'Calling the debtors',
    aim: 'Read the steward\'s questions to the debtors and notice how quantum asks about amount.',
    practices: ['Ask each question aloud and answer with the amount given.', 'Notice the measure words cados and coros.'],
    passage: { reference: 'Luke 16:5–7', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Asking amount with quantum', body: 'The steward calls each debtor and asks how much is owed. The word quantum asks for a quantity. Read Quantum debes domino meo? as a direct question expecting a number. The answers give measures of oil and wheat. Lewis and Short lists quantum among the words for how much.' },
    ],
    steps: [
      {
        title: 'The first debtor',
        body: 'The steward speaks first to one debtor. The question and answer are short.',
        lines: [
          { form: 'Quantum debes domino meo', sound: 'KWAHN-toom DEH-behs DOH-mee-noh MEH-oh', gloss: 'how much do you owe my master', note: 'quantum asks for the amount owed.' },
        ],
      },
      {
        title: 'The second debtor',
        body: 'A second debtor is asked the same question and gives a different measure.',
        lines: [
          { form: 'Tu vero quantum debes', sound: 'too VEH-roh KWAHN-toom DEH-behs', gloss: 'but you, how much do you owe', note: 'vero marks a contrast with the first debtor.' },
          { form: 'Centum coros tritici', sound: 'CHEN-toom KOH-rohs TREE-tee-chee', gloss: 'a hundred measures of wheat', note: 'coros is a larger measure than cados.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quantum ask for in these questions?', answer: 'It asks for an amount, how much is owed.' },
      { prompt: 'Which measure is named for the wheat?', answer: 'Coros, a hundred of them.' },
    ],
  },
  {
    slug: 'luke-more4-16-8',
    title: 'The master\'s praise and a command',
    aim: 'Read the master\'s verdict and the command that follows, noticing the imperative facite.',
    practices: ['Find the imperative verb and say what it commands.', 'Read the purpose clause with ut and name its goal.'],
    passage: { reference: 'Luke 16:8–9', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperative facite', body: 'The master praises the dishonest steward for acting shrewdly. Then the speaker turns to his hearers with a command: facite vobis amicos. The form facite is a plural imperative, telling several people to do something. Bennett explains the imperative as the mood of command. The command is followed by a ut clause naming the result.' },
    ],
    steps: [
      {
        title: 'The master\'s praise',
        body: 'The master commends the steward, not for honesty but for shrewdness.',
        lines: [
          { form: 'laudavit dominus villicum iniquitatis', sound: 'low-DAH-veet DOH-mee-noos VEEL-lee-koom ee-nee-KWEE-tah-tees', gloss: 'the master praised the steward of unrighteousness', note: 'iniquitatis describes the steward, not the master.' },
          { form: 'quia prudenter fecisset', sound: 'KWEE-ah proo-DEN-tehr feh-CHEES-seht', gloss: 'because he had acted shrewdly', note: 'prudenter is an adverb telling how he acted.' },
        ],
      },
      {
        title: 'The command',
        body: 'The speaker now addresses his hearers directly.',
        lines: [
          { form: 'facite vobis amicos', sound: 'FAH-chee-teh VOH-bees ah-MEE-kohs', gloss: 'make friends for yourselves', note: 'facite is a plural imperative.' },
          { form: 'ut, cum defeceritis, recipiant vos in æterna tabernacula', sound: 'oot koom deh-feh-CHEH-ree-tees reh-CHEE-pee-ahnt vohs een EH-tehr-nah tah-behr-NAH-koo-lah', gloss: 'so that, when you have failed, they may receive you into eternal dwellings', note: 'ut introduces the goal of making friends.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperative facite command?', answer: 'It commands the hearers to make friends for themselves.' },
      { prompt: 'What does the ut clause name?', answer: 'It names the goal, that they may receive you into eternal dwellings.' },
    ],
  },
  {
    slug: 'luke-more4-16-10',
    title: 'Faithful in little and in much',
    aim: 'Read a paired comparison built on in plus a noun and notice how Latin repeats the same adjective on both sides.',
    practices: ['Say the two halves of the comparison aloud, keeping the stress on the same syllable of fidelis each time.', 'Match each in-phrase with the adjective that follows it.'],
    passage: { reference: 'Luke 16:10–12', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'In with a noun of measure', body: 'The preposition in here takes a plain noun and marks the sphere in which someone is faithful or unjust: in minimo, in modico, in majori. English says in the least, in little, in much. The same adjective is repeated across the two halves of the sentence, so the contrast is carried by the nouns, not by new vocabulary. Latin is a bridge here, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'Hear the first pair',
        body: 'The first clause sets a small thing against a greater one.',
        lines: [
          { form: 'in minimo', sound: 'in MEE-nee-moh', gloss: 'in the least' },
          { form: 'in majori', sound: 'een mah-YOH-ree', gloss: 'in the greater' },
        ],
      },
      {
        title: 'Hear the second pair',
        body: 'The second clause repeats the shape with a different noun.',
        lines: [
          { form: 'in modico', sound: 'in MOH-dee-koh', gloss: 'in a little thing' },
          { form: 'iniquus est', sound: 'ee-NEE-kwoos est', gloss: 'is unjust' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in minimo mean in this verse?', answer: 'It means in the least, the small matter in which faithfulness is tested.' },
      { prompt: 'Which word is repeated in both halves of the sentence?', answer: 'The adjective fidelis, faithful, is repeated on both sides of the contrast.' },
    ],
  },
  {
    slug: 'luke-more4-16-13',
    title: 'Serving two masters',
    aim: 'See how aut...aut and et frame two alternatives, and read the infinitives that depend on potest and potestis.',
    practices: ['Read the sentence aloud and pause at each aut to feel the two branches.', 'Name the infinitive that each form of possum governs.'],
    passage: { reference: 'Luke 16:13–15', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two alternatives with aut', body: 'The word aut introduces an alternative, and a second aut closes the pair: either one thing or the other. Between them sit two short clauses with odiet and diliget. The verb possum, I am able, takes a plain infinitive, servire, to serve. The plural potestis addresses several hearers. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The two branches',
        body: 'Each aut opens a possibility, and the second balances the first.',
        lines: [
          { form: 'aut enim unum odiet', sound: 'owt EH-neem OO-noom oh-DEE-et', gloss: 'for either he will hate the one' },
          { form: 'aut uni adhærebit', sound: 'owt OO-nee ad-heh-REH-beet', gloss: 'or he will cling to one' },
        ],
      },
      {
        title: 'Able to serve',
        body: 'Possum and potestis both take the same infinitive.',
        lines: [
          { form: 'servire', sound: 'ser-VEE-reh', gloss: 'to serve' },
          { form: 'Non potestis', sound: 'nohn poh-TEHS-tees', gloss: 'you cannot' },
          { form: 'Audiebant autem omnia hæc pharisæi', sound: 'ow-dee-EH-bahnt OW-tehm OHM-nee-ah hehk fah-ree-SEH-ee', gloss: 'the Pharisees heard all these things' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does aut do in this verse?', answer: 'It marks an alternative, either one or the other.' },
      { prompt: 'What form follows potest and potestis?', answer: 'A plain infinitive, servire, to serve.' },
    ],
  },
  {
    slug: 'luke-more4-16-16',
    title: 'Until John, and the least letter',
    aim: 'Read usque ad for a limit in time and quam for a comparison of difficulty.',
    practices: ['Say the time phrase and then the comparison, marking the pause at the colon.', 'Compare the two halves of the comparison and name what is easier and what is harder.'],
    passage: { reference: 'Luke 16:16–18', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Limit and comparison', body: 'Usque ad marks how far something reaches in time: up to John. The word quam after facilius introduces the second term of a comparison: easier than. Both halves use an infinitive, præterire and cadere, so the comparison is between two events, not two nouns. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'A limit in time',
        body: 'The phrase reaches forward to a named point.',
        lines: [
          { form: 'usque ad Joannem', sound: 'OOS-kweh ahd yoh-AHN-nem', gloss: 'until John' },
          { form: 'Lex et prophetæ', sound: 'leks eht proh-FEH-teh', gloss: 'the Law and the Prophets' },
        ],
      },
      {
        title: 'Easier than',
        body: 'Facilius sets up the comparison, and quam names the harder case.',
        lines: [
          { form: 'Facilius est autem', sound: 'fah-CHEE-lee-oos est OW-tehm', gloss: 'but it is easier' },
          { form: 'quam de lege unum apicem cadere', sound: 'kwahm deh LEH-jeh OO-noom AH-pee-chem KAH-deh-reh', gloss: 'than for one letter to fall from the law' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does usque ad Joannem mean?', answer: 'It means up to John, marking the limit of the period.' },
      { prompt: 'What does quam introduce after facilius?', answer: 'It introduces the second term of the comparison, the harder case.' },
    ],
  },
  {
    slug: 'luke-more4-16-19',
    title: 'A rich man and a beggar at the door',
    aim: 'Read two imperfect verbs that describe ongoing scenes, and notice the ablative of means with plenus.',
    practices: ['Say each imperfect verb aloud and note that the action is ongoing, not a single event.', 'Name what the beggar was full of and which case marks it.'],
    passage: { reference: 'Luke 16:19–21', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ongoing action in the imperfect', body: 'Induebatur and epulabatur are imperfect forms: they describe what was going on, not a single completed act. English often brings this out with was being clothed or was feasting. The word plenus, full, takes an ablative to name what fills: ulceribus plenus, full of sores. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'Two ongoing scenes',
        body: 'Both verbs paint a continuing picture of the rich man.',
        lines: [
          { form: 'induebatur', sound: 'in-doo-eh-BAH-toor', gloss: 'he was clothed' },
          { form: 'epulabatur quotidie', sound: 'eh-poo-lah-BAH-toor kwoh-TEE-dee-eh', gloss: 'he feasted daily' },
        ],
      },
      {
        title: 'Full of sores',
        body: 'Plenus names its contents in the ablative.',
        lines: [
          { form: 'ulceribus plenus', sound: 'ool-CHEH-ree-boos PLEH-noos', gloss: 'full of sores' },
          { form: 'ad januam ejus', sound: 'ad YAH-noo-ahm EH-yoos', gloss: 'at his door' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of action do induebatur and epulabatur describe?', answer: 'Ongoing action, since both are imperfect forms describing a continuing scene.' },
      { prompt: 'Which case does plenus use for what fills?', answer: 'The ablative, as in ulceribus plenus, full of sores.' },
    ],
  },
  {
    slug: 'luke-more4-16-22',
    title: 'The beggar carried by angels',
    aim: 'Read the passive forms that report what was done to the beggar and the rich man.',
    practices: ['Say portaretur and sepultus est aloud with the stress marked.', 'Match each passive form to the one who receives the action.'],
    passage: { reference: 'Luke 16:22–24', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive voice', body: 'Latin changes the verb form to show that the subject receives the action. Portaretur means he was being carried; sepultus est means he was buried. The same event in Greek is the underlying text; the Latin here is a bridge, not the original.' },
    ],
    steps: [
      {
        title: 'What happened to the beggar',
        body: 'Two passive forms report the beggar\'s fate. Notice who performs the action in each case.',
        lines: [
          { form: 'portaretur', sound: 'por-ta-REH-toor', gloss: 'he was being carried', note: 'Passive, imperfect.' },
          { form: 'ab angelis', sound: 'ahb AHN-jeh-lees', gloss: 'by angels', note: 'Ab marks the one doing the action.' },
          { form: 'Factum est autem ut moreretur mendicus', sound: 'FAHK-toom est OW-tehm oot moh-reh-REH-toor MEHN-dee-koos', gloss: 'it came to pass that the beggar died' },
        ],
      },
      {
        title: 'What happened to the rich man',
        body: 'The rich man\'s burial is stated with a passive form built from the participle plus est.',
        lines: [
          { form: 'sepultus est', sound: 'seh-POOL-toos est', gloss: 'he was buried' },
          { form: 'mortuus est', sound: 'MOHR-too-oos est', gloss: 'he died', note: 'Here the same pattern reports his own death.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In portaretur ab angelis, who carries out the action?', answer: 'The angels do, marked by ab.' },
      { prompt: 'Does sepultus est describe something the rich man did or something done to him?', answer: 'Something done to him: he was buried.' },
    ],
  },
  {
    slug: 'luke-more4-16-25',
    title: 'A great gulf fixed',
    aim: 'See how purpose and result are expressed with ut and ne.',
    practices: ['Read the ut and ne clauses aloud and say what each one introduces.', 'Decide for each clause whether it states a purpose or a result.'],
    passage: { reference: 'Luke 16:25–31', href: '/word/read?book=Luke&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut and ne clauses', body: 'Ut introduces a clause of purpose or result; ne introduces the negative counterpart. In this speech ut hi qui volunt hinc transire states the result of the fixed gulf, and neque inde huc transmeare completes the denial. Bennett treats ut and ne clauses together under purpose and result.' },
    ],
    steps: [
      {
        title: 'The positive clause',
        body: 'The first clause with ut names what the gulf is meant to prevent.',
        lines: [
          { form: 'ut hi qui volunt hinc transire ad vos', sound: 'oot hee kwee VOH-loont hink TRAHN-see-reh ahd vohs', gloss: 'so that those who wish to cross from here to you' },
          { form: 'non possint', sound: 'non POHS-seent', gloss: 'may not be able' },
        ],
      },
      {
        title: 'The negative clause',
        body: 'Neque continues the same denial for the opposite direction.',
        lines: [
          { form: 'neque inde huc transmeare', sound: 'NEH-kweh EEN-deh hook trahns-meh-AH-reh', gloss: 'nor to cross over from there to here' },
        ],
      },
      {
        title: 'The connecting particle',
        body: 'The sentence begins with autem, which links this speech to the previous one.',
        lines: [
          { form: 'nunc autem hic consolatur', sound: 'noonk OW-tehm heek kon-so-LAH-toor', gloss: 'but now he is comforted', note: 'Autem is a connecting particle meaning but or now.' },
          { form: 'habeo enim quinque fratres', sound: 'HAH-beh-oh EH-neem KWEEN-kweh FRAH-trehs', gloss: 'for I have five brothers' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut introduce in this sentence?', answer: 'A clause stating the result the fixed gulf is meant to secure.' },
      { prompt: 'Which word makes the second half of the denial negative?', answer: 'Neque, meaning nor.' },
      { prompt: 'What does autem do in nunc autem hic consolatur?', answer: 'It marks a contrast, meaning but or now.' },
    ],
  },
  {
    slug: 'luke-more4-17-1',
    title: 'Woe to the one through whom',
    aim: 'Recognise the relative clause with per quem and the subjunctive in a warning.',
    practices: ['Say per quem veniunt and name the person it points to.', 'Read the whole warning aloud and mark the subjunctive verb.'],
    passage: { reference: 'Luke 17:1–4', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses', body: 'A relative pronoun links a clause to a noun already mentioned. Here illi is the one in view, and per quem veniunt tells how the scandala come. The verb veniunt is indicative because it states a fact; veniant earlier is subjunctive because it follows ut non. Allen and Greenough covers relative clauses of this kind.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'The clause with per quem identifies the person the woe falls on.',
        lines: [
          { form: 'væ autem illi per quem veniunt', sound: 'veh OW-tehm EEL-lee pehr kwem veh-NEE-oont', gloss: 'but woe to that one through whom they come', note: 'Væ is an interjection of woe; autem is but.' },
        ],
      },
      {
        title: 'The purpose clause before it',
        body: 'The earlier clause uses a subjunctive after ut non.',
        lines: [
          { form: 'ut non veniant scandala', sound: 'oot non VEH-nee-ahnt SKAHN-dah-lah', gloss: 'that scandals should not come', note: 'Variant spelling of scandalum; here plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does per quem refer back to?', answer: 'Illi, the person on whom the woe is pronounced.' },
      { prompt: 'Why is veniant subjunctive while veniunt is indicative?', answer: 'Veniant follows ut non in a purpose clause, while veniunt states a fact.' },
    ],
  },
  {
    slug: 'luke-more4-17-5',
    title: 'Increase our faith',
    aim: 'Read a command in the plural and a future condition with si.',
    practices: ['Say adauge nobis fidem and identify the command form.', 'Read the conditional sentence and name the two parts.'],
    passage: { reference: 'Luke 17:5–6', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands and conditions', body: 'Adauge is a singular command, but the apostles speak to the Lord on behalf of all, so the sense is plural in English. In the next verse si habueritis introduces a condition, and the main clause dicetis gives the result. Lewis and Short is useful for the range of adaugeo.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'The apostles ask for more faith with a direct command.',
        lines: [
          { form: 'Adauge nobis fidem', sound: 'ah-DOW-jeh NOH-bees FEE-dem', gloss: 'increase faith for us', note: 'Nobis is dative, the ones for whom the increase is asked.' },
        ],
      },
      {
        title: 'The condition',
        body: 'A condition with si is followed by a future main verb.',
        lines: [
          { form: 'Si habueritis fidem', sound: 'see ah-boo-EH-ree-tees FEE-dem', gloss: 'if you will have faith' },
          { form: 'dicetis', sound: 'dee-CHEH-tees', gloss: 'you will say', note: 'Soft c before e is ch.' },
        ],
      },
      {
        title: 'The speaker introduced',
        body: 'The sentence begins with dixit autem, marking a new speaker.',
        lines: [
          { form: 'Dixit autem Dominus', sound: 'DEEK-seet OW-tehm DOH-mee-noos', gloss: 'but the Lord said', note: 'Autem is a connecting particle meaning but or now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does adauge ask the Lord to do?', answer: 'To increase faith for the speakers.' },
      { prompt: 'Which part of the sentence is the condition?', answer: 'Si habueritis fidem, the clause introduced by si.' },
      { prompt: 'What does autem mean in Dixit autem Dominus?', answer: 'It means but or now, marking a transition.' },
    ],
  },
  {
    slug: 'luke-more4-17-7',
    title: 'A servant\'s duty',
    aim: 'Learn to recognize the dative of possession with the verb sum and the dative of indirect object.',
    practices: ['Find the dative forms in the verse.', 'Explain the difference between the dative of possession and the dative of indirect object.'],
    passage: { reference: 'Luke 17:7–10', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative with sum', body: 'The dative case often marks the person who has something when used with the verb sum. In \'Quis autem vestrum habens servum arantem aut pascentem\' the verb habens already expresses possession, but the dative vestrum shows the possessor. In \'non puto. Sic et vos cum feceritis omnia quæ præcepta sunt vobis\' the dative vobis is an indirect object with præcepta sunt. Allen and Greenough notes that the dative is used with verbs meaning to be, to give, and to command.' },
    ],
    steps: [
      {
        title: 'Identify the dative forms',
        body: 'Look for words in the dative case. In this passage, vestrum, illi, ei, servo, vobis are dative forms.',
        lines: [
          { form: 'Quis autem vestrum', sound: 'kwees OW-tem VES-troom', gloss: 'who indeed of you', note: 'autem is a mild connective, here best given as \'indeed\' or \'however\'.' },
          { form: 'illi', sound: 'EEL-lee', gloss: 'to him (dative singular)' },
          { form: 'vobis', sound: 'VOH-bees', gloss: 'to you (dative plural)' },
        ],
      },
      {
        title: 'Dative of indirect object',
        body: 'The dative often marks the person to whom something is said or given. In \'dicat illi\' the dative illi is the indirect object of dicat. In \'præcepta sunt vobis\' the dative vobis is the indirect object with præcepta sunt.',
        lines: [
          { form: 'dicat illi', sound: 'DEE-kaht EEL-lee', gloss: 'he may say to him' },
          { form: 'præcepta sunt vobis', sound: 'preh-CHEP-tah soont VOH-bees', gloss: 'were commanded to you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is vobis in \'præcepta sunt vobis\'?', answer: 'It is dative plural, marking the indirect object.' },
      { prompt: 'What does the dative illi in \'dicat illi\' indicate?', answer: 'It indicates the person to whom the saying is directed.' },
    ],
  },
  {
    slug: 'luke-more4-17-11',
    title: 'Ten lepers healed',
    aim: 'Learn to recognize the ablative absolute and the use of the accusative with certain verbs.',
    practices: ['Find the ablative absolute construction.', 'Explain the accusative object of ostendite.'],
    passage: { reference: 'Luke 17:11–14', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'An ablative absolute consists of a noun and a participle in the ablative case, grammatically independent of the main clause. In \'Quos ut vidit\' there is no ablative absolute, but in \'dum iret\' the conjunction dum takes the subjunctive. The ablative absolute appears in \'cum magna voce\' (with a great voice) but that is an ablative of manner. Bennett notes that the ablative absolute is common in narrative.' },
    ],
    steps: [
      {
        title: 'Recognize the ablative of manner',
        body: 'The phrase \'cum magna voce\' uses the preposition cum with the ablative to express manner. The noun voce is ablative singular.',
        lines: [
          { form: 'levaverunt vocem', sound: 'leh-VAH-veh-roont VOH-chem', gloss: 'they raised their voice' },
        ],
      },
      {
        title: 'Accusative object',
        body: 'The verb ostendite takes a direct object in the accusative. In \'ostendite vos\' the pronoun vos is accusative plural, meaning \'yourselves\'.',
        lines: [
          { form: 'ostendite vos', sound: 'ohs-TEHN-dee-teh vohs', gloss: 'show yourselves' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is vocem in \'levaverunt vocem\'?', answer: 'It is accusative singular, the direct object of levaverunt.' },
      { prompt: 'What is the function of vos in \'ostendite vos\'?', answer: 'It is the accusative direct object of ostendite.' },
    ],
  },
  {
    slug: 'luke-more4-17-15',
    title: 'The grateful Samaritan',
    aim: 'Learn to recognize the participle and its use in expressing cause or time.',
    practices: ['Identify the participle forms.', 'Explain the meaning of the participle in context.'],
    passage: { reference: 'Luke 17:15–19', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'The present participle often expresses an action simultaneous with the main verb. In \'gratias agens\' the participle agens (from ago) means \'giving\' and is in the nominative singular. In \'Respondens autem Jesus\' the participle Respondens introduces the speaker\'s action. Allen and Greenough explains that the present participle denotes continued or repeated action.' },
    ],
    steps: [
      {
        title: 'Find the participles',
        body: 'Look for words ending in -ns or -ens. In this passage, \'magnificans\', \'agens\', and \'Respondens\' are present participles.',
        lines: [
          { form: 'magnificans', sound: 'mah-nyee-FEE-kahns', gloss: 'magnifying' },
          { form: 'agens', sound: 'AH-jens', gloss: 'giving' },
          { form: 'Respondens autem', sound: 'reh-SPOHN-dens OW-tehm', gloss: 'answering however', note: 'autem is a mild connective, here best given as \'however\'.' },
        ],
      },
      {
        title: 'Participle expressing cause',
        body: 'The participle \'agens\' in \'gratias agens\' expresses the reason for the action: he fell at his feet because he was giving thanks.',
        lines: [
          { form: 'gratias agens', sound: 'GRAH-tsee-ahs AH-jens', gloss: 'giving thanks' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle agens mean in \'gratias agens\'?', answer: 'It means \'giving\' and expresses the action of giving thanks.' },
      { prompt: 'What is the case of Respondens in \'Respondens autem Jesus\'?', answer: 'It is nominative singular, agreeing with Jesus.' },
    ],
  },
  {
    slug: 'luke-more4-17-20',
    title: 'The kingdom within',
    aim: 'Learn to recognize the use of the preposition intra with the accusative and the meaning of ecce.',
    practices: ['Identify the prepositional phrase.', 'Explain the force of ecce.'],
    passage: { reference: 'Luke 17:20–21', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Preposition intra', body: 'The preposition intra takes the accusative and means \'within\' or \'inside\'. In \'intra vos est\' the pronoun vos is accusative plural, so the phrase means \'is within you\'. Lewis and Short notes that intra can denote position within limits.' },
    ],
    steps: [
      {
        title: 'Preposition with accusative',
        body: 'The phrase \'intra vos\' uses the preposition intra with the accusative vos. It expresses location within a group.',
        lines: [
          { form: 'intra vos', sound: 'EEN-trah vohs', gloss: 'within you' },
        ],
      },
      {
        title: 'Ecce as a demonstrative',
        body: 'The word ecce is an interjection meaning \'behold\' or \'look\'. It draws attention to what follows. In \'Ecce enim regnum Dei intra vos est\' it points to the kingdom.',
        lines: [
          { form: 'Interrogatus autem', sound: 'een-teh-roh-GAH-toos OW-tehm', gloss: 'asked however', note: 'autem is a mild connective, here best given as \'however\'.' },
          { form: 'Ecce enim', sound: 'EHT-cheh EH-neem', gloss: 'behold, for' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does intra take in \'intra vos\'?', answer: 'It takes the accusative, so vos is accusative.' },
      { prompt: 'What is the meaning of ecce in \'Ecce enim regnum Dei\'?', answer: 'It means \'behold\' and calls attention to the kingdom.' },
    ],
  },
  {
    slug: 'luke-more4-17-22',
    title: 'Future tense in a promise of days',
    aim: 'Recognize the future active forms venient, desideretis, videbitis, and dicent, and read them as promises or predictions.',
    practices: ['Say venient and videbitis aloud, keeping the stress on the penult.', 'Find the two future forms in verse 23 and gloss each.'],
    passage: { reference: 'Luke 17:22–24', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future endings on the verb', body: 'Latin marks future time with its own endings. In this passage venient, desideretis, videbitis, and dicent all look ahead. The endings -et and -ent sit on the third and third-plural persons, while -etis marks the second plural. Bennett lists these future endings in his paradigm of the verb. Read each form with its subject in mind: the days come, you will desire, you will not see, they will say.' },
    ],
    steps: [
      {
        title: 'Hear the future plural',
        body: 'Two forms address the disciples directly as a group. Both carry the ending -etis, which points to you all as the ones who will act or fail to act.',
        lines: [
          { form: 'desideretis', sound: 'deh-SEE-deh-reh-tees', gloss: 'you will desire', note: 'second person plural, future' },
          { form: 'videbitis', sound: 'vee-DEH-bee-tees', gloss: 'you will see', note: 'negated by non' },
        ],
      },
      {
        title: 'Hear the future third person',
        body: 'The other futures speak about what will happen rather than to the hearers. The singular ends in -et and the plural in -ent.',
        lines: [
          { form: 'Venient dies', sound: 'VEH-nee-ehnt DEE-ehs', gloss: 'days will come', note: 'dies is the subject' },
          { form: 'dicent vobis', sound: 'DEE-chehnt VOH-bees', gloss: 'they will say to you', note: 'soft c in dicent' },
        ],
      },
    ],
    checks: [
      { prompt: 'What time do venient and videbitis point to?', answer: 'Both are future forms, so they speak of days still to come.' },
      { prompt: 'Which ending marks the second person plural future in desideretis?', answer: 'The ending -etis marks you all as the ones who will desire.' },
    ],
  },
  {
    slug: 'luke-more4-17-25',
    title: 'Impersonal oportet with an infinitive',
    aim: 'Read oportet with an infinitive and a dative of the person who must act.',
    practices: ['Say oportet and pati aloud, then give the gloss of each.', 'Name the person who must suffer in verse 25.'],
    passage: { reference: 'Luke 17:25–27', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Oportet and the one who must', body: 'Oportet is an impersonal verb: it has no personal subject and means it is necessary. The person who must do something stands in the dative, here illum, and the action is an infinitive, here pati. So the clause reads that he must suffer many things. Allen and Greenough treats impersonal verbs of this kind under the syntax of the verb.' },
    ],
    steps: [
      {
        title: 'The impersonal verb and its infinitive',
        body: 'Oportet carries the sense of necessity by itself. The infinitive pati supplies what is necessary, and the dative illum names who undergoes it.',
        lines: [
          { form: 'Primum autem oportet', sound: 'PREE-moom OW-tehm oh-POHR-teht', gloss: 'but first it is necessary', note: 'autem is a mild contrast, but or however' },
          { form: 'illum multa pati', sound: 'EEL-loom MOOL-tah PAH-tee', gloss: 'that he suffer many things', note: 'dative with the infinitive pati' },
        ],
      },
      {
        title: 'A passive infinitive',
        body: 'The second infinitive in the verse is passive. It names what will be done to him rather than what he will do.',
        lines: [
          { form: 'reprobari', sound: 'reh-proh-BAH-ree', gloss: 'to be rejected', note: 'passive infinitive' },
          { form: 'a generatione hac', sound: 'ah geh-neh-rah-TSEE-oh-neh ahk', gloss: 'by this generation', note: 'a with the ablative marks the agent' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does oportet mean, and what case names the person who must act?', answer: 'Oportet means it is necessary, and the person who must act stands in the dative, as illum does.' },
      { prompt: 'What does the infinitive pati add to the clause?', answer: 'It names the action that is necessary, namely to suffer.' },
    ],
  },
  {
    slug: 'luke-more4-17-28',
    title: 'Imperfect past in a list of daily deeds',
    aim: 'Recognize imperfect forms such as edebant, bibebant, emebant, and plantabant as ongoing past action.',
    practices: ['Say edebant and plantabant aloud with stress on the penult.', 'Point out the ending shared by the four imperfects in verse 28.'],
    passage: { reference: 'Luke 17:28–33', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect for repeated action', body: 'The imperfect describes action that went on or kept happening in the past. The ending -bant marks the third person plural. In verse 28 the list edebant, bibebant, emebant, vendebant, plantabant, and ædificabant paints ordinary life going on day after day. Bennett sets out the imperfect endings in his verb tables.' },
    ],
    steps: [
      {
        title: 'The -bant ending',
        body: 'Each of these forms ends in -bant, the sign of the third person plural imperfect. The stress falls on the syllable before it.',
        lines: [
          { form: 'edebant', sound: 'EH-deh-bahnt', gloss: 'they were eating', note: 'imperfect, third plural' },
          { form: 'bibebant', sound: 'BEE-beh-bahnt', gloss: 'they were drinking', note: 'imperfect, third plural' },
          { form: 'plantabant', sound: 'plahn-TAH-bahnt', gloss: 'they were planting', note: 'imperfect, third plural' },
        ],
      },
      {
        title: 'The same ending on other verbs',
        body: 'The pattern holds across the list, so the whole scene reads as habitual activity rather than single acts.',
        lines: [
          { form: 'emebant', sound: 'EH-meh-bahnt', gloss: 'they were buying', note: 'imperfect, third plural' },
          { form: 'vendebant', sound: 'VEHN-deh-bahnt', gloss: 'they were selling', note: 'imperfect, third plural' },
          { form: 'ædificabant', sound: 'eh-dee-fee-KAH-bahnt', gloss: 'they were building', note: 'æ sounds as eh' },
        ],
      },
      {
        title: 'The contrast with autem',
        body: 'The word autem marks a contrast or transition. Here it introduces the day when Lot left Sodom, setting it against the ordinary days just described.',
        lines: [
          { form: 'qua die autem', sound: 'kwah DEE-eh OW-tehm', gloss: 'but on the day when', note: 'autem is a mild contrast, but or however' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -bant tell you about these verbs?', answer: 'It marks the third person plural imperfect, so the action was ongoing or repeated in the past.' },
      { prompt: 'How would you gloss edebant in this list?', answer: 'They were eating, describing habitual activity in past time.' },
    ],
  },
  {
    slug: 'luke-more4-17-34',
    title: 'Two futures side by side',
    aim: 'Read assumetur and relinquetur as future passives set against each other in paired clauses.',
    practices: ['Say assumetur and relinquetur aloud, then gloss each.', 'Find the pair of futures repeated in verse 35.'],
    passage: { reference: 'Luke 17:34–37', href: '/word/read?book=Luke&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future passive in paired clauses', body: 'Assumetur and relinquetur are future passive forms: one will be taken, the other will be left. The two are set side by side to contrast the fate of each person. The ending -tur marks the third person singular passive. Lewis and Short is a reliable place to confirm the sense of the underlying verbs.' },
    ],
    steps: [
      {
        title: 'The -tur ending',
        body: 'Both verbs carry -tur, the sign of a third person singular passive. The subject receives the action rather than doing it.',
        lines: [
          { form: 'assumetur', sound: 'ahs-SOO-meh-toor', gloss: 'will be taken up', note: 'future passive, third singular' },
          { form: 'relinquetur', sound: 'reh-LEEN-kweh-toor', gloss: 'will be left', note: 'future passive, third singular' },
        ],
      },
      {
        title: 'The contrast in pairs',
        body: 'The verse sets unus against alter, and the same two futures return in the next verse for the women at the mill.',
        lines: [
          { form: 'unus assumetur', sound: 'OO-noos ahs-SOO-meh-toor', gloss: 'one will be taken', note: 'unus is the subject' },
          { form: 'et alter relinquetur', sound: 'eht AHL-tehr reh-LEEN-kweh-toor', gloss: 'and the other will be left', note: 'alter contrasts with unus' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice and time are assumetur and relinquetur?', answer: 'Both are future passive forms, so their subjects will receive the action.' },
      { prompt: 'How does the verse use the two futures together?', answer: 'It sets them in contrast, one person taken and the other left.' },
    ],
  },
]
