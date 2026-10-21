import type { CourseLesson } from './types'

export const latinLukeMore3Lessons: CourseLesson[] = [
  {
    slug: 'luke-more3-11-1',
    title: 'The vocative and the imperative in prayer',
    aim: 'Recognize a direct address and a command in the Lord\'s Prayer.',
    practices: ['Say the forms Domine and doce aloud, noting the stressed syllable.', 'Find the two commands in the prayer and give their glosses.'],
    passage: { reference: 'Luke 11:1–4', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Addressing and commanding', body: 'A direct address uses a special form, as Domine, \'O Lord\'. A command uses the imperative, as doce, \'teach\'. Both appear in the disciples\' request.' },
    ],
    steps: [
      {
        title: 'The address',
        body: 'Domine is the form used when speaking to the Lord. It is not the same as the subject form.',
        lines: [
          { form: 'Domine', sound: 'DOH-mee-neh', gloss: 'O Lord' },
          { form: 'doce nos orare', sound: 'DOH-cheh nohs oh-RAH-reh', gloss: 'teach us to pray' },
        ],
      },
      {
        title: 'The command',
        body: 'Doce is a command to a single person. The same sentence has a second command, dicite, addressed to several.',
        lines: [
          { form: 'dicite', sound: 'DEE-chee-teh', gloss: 'say (to several)' },
          { form: 'Pater', sound: 'PAH-ter', gloss: 'Father' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Domine and what does it do?', answer: 'It is the form used to address the Lord directly, glossed \'O Lord\'.' },
      { prompt: 'Which word in the prayer is a command to several people?', answer: 'Dicite, \'say\', is a command addressed to several.' },
    ],
  },
  {
    slug: 'luke-more3-11-5',
    title: 'A request at midnight',
    aim: 'See how a request is made with a command and a polite word.',
    practices: ['Read the words Amice and commoda aloud.', 'Note how Noli is used with an infinitive to forbid.'],
    passage: { reference: 'Luke 11:5–8', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Asking and forbidding', body: 'A request can be a simple command, as commoda, \'lend\'. A negative command uses noli with an infinitive, as Noli ... esse, \'do not be\'.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'Amice is the address to the friend. Commoda is the command to lend.',
        lines: [
          { form: 'Amice', sound: 'ah-MEE-cheh', gloss: 'O friend' },
          { form: 'commoda mihi tres panes', sound: 'KOHM-mo-dah MEE-hee trehs PAH-nehs', gloss: 'lend me three loaves' },
        ],
      },
      {
        title: 'The refusal',
        body: 'Noli with an infinitive expresses a negative command. Here it is followed by esse, \'to be\'.',
        lines: [
          { form: 'Noli mihi molestus esse', sound: 'NOH-lee MEE-hee moh-LEHS-toos EHS-seh', gloss: 'do not be troublesome to me' },
          { form: 'non possum surgere', sound: 'nohn POHS-soom SOOR-jeh-reh', gloss: 'I cannot get up' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does the friend forbid being troubled?', answer: 'He uses Noli with the infinitive esse, \'do not be\'.' },
      { prompt: 'What is the force of commoda?', answer: 'It is a command meaning \'lend\'.' },
    ],
  },
  {
    slug: 'luke-more3-11-9',
    title: 'Ask, seek, knock',
    aim: 'Notice commands in a series and a passive form that follows.',
    practices: ['Say Petite, quærite, pulsate in order.', 'Match each command with the passive form that follows it.'],
    passage: { reference: 'Luke 11:9–13', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands and their results', body: 'Three commands are given: Petite, quærite, pulsate. Each is followed by a passive form, dabitur, invenietis, aperietur, telling what will happen.' },
    ],
    steps: [
      {
        title: 'The commands',
        body: 'These are commands to several people. Petite and quærite and pulsate each tell the hearers to do something.',
        lines: [
          { form: 'Petite', sound: 'PEH-tee-teh', gloss: 'ask (to several)' },
          { form: 'quærite', sound: 'KWEH-reh-teh', gloss: 'seek (to several)' },
          { form: 'pulsate', sound: 'POOL-sah-teh', gloss: 'knock (to several)' },
        ],
      },
      {
        title: 'The promised result',
        body: 'Dabitur and aperietur are passive forms: \'it will be given\', \'it will be opened\'. Invenietis is active: \'you will find\'. The passage also includes enim and autem, which are glossed here.',
        lines: [
          { form: 'dabitur vobis', sound: 'DAH-bee-toor VOH-bees', gloss: 'it will be given to you' },
          { form: 'invenietis', sound: 'een-veh-nee-EH-tsees', gloss: 'you will find' },
          { form: 'aperietur vobis', sound: 'ah-peh-ree-EH-toor VOH-bees', gloss: 'it will be opened to you' },
          { form: 'Omnis enim qui petit, accipit', sound: 'OM-nees EH-neem kwee PEH-teet, aht-CHEE-peet', gloss: 'For everyone who asks receives', note: 'enim gives the reason for the promise.' },
          { form: 'Quis autem ex vobis patrem petit panem', sound: 'KWEES OW-tehm eks VOH-bees PAH-trem PEH-teet PAH-nem', gloss: 'But which of you asks his father for bread?', note: 'autem turns to a new question.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which three commands are given in verse 9?', answer: 'Petite, quærite, and pulsate, meaning \'ask\', \'seek\', and \'knock\'.' },
      { prompt: 'What kind of form is dabitur?', answer: 'It is a passive form meaning \'it will be given\'.' },
    ],
  },
  {
    slug: 'luke-more3-11-14',
    title: 'A mute man speaks',
    aim: 'See how an imperfect and a perfect tell what was happening and what happened.',
    practices: ['Compare erat ejiciens with ejecisset.', 'Read locutus est and note its gloss.'],
    passage: { reference: 'Luke 11:14–16', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ongoing and completed action', body: 'Erat ejiciens describes what was going on: \'he was casting out\'. Ejecisset and locutus est tell what happened: \'he had cast out\', \'he spoke\'.' },
    ],
    steps: [
      {
        title: 'What was happening',
        body: 'Erat with a participle describes an ongoing action. Here it tells what Jesus was doing.',
        lines: [
          { form: 'erat ejiciens dæmonium', sound: 'EH-raht eh-YEE-chee-ehns DEH-moh-nee-oom', gloss: 'he was casting out a demon' },
          { form: 'illud erat mutum', sound: 'EEL-lood EH-raht MOO-toom', gloss: 'it was mute' },
        ],
      },
      {
        title: 'What happened',
        body: 'Ejecisset and locutus est report completed events. The crowd\'s reaction follows. The passage also includes autem, glossed here.',
        lines: [
          { form: 'cum ejecisset dæmonium', sound: 'koom eh-yeh-CHEES-seht DEH-moh-nee-oom', gloss: 'when he had cast out the demon' },
          { form: 'locutus est mutus', sound: 'loh-KOO-toos ehst MOO-toos', gloss: 'the mute man spoke' },
          { form: 'admiratæ sunt turbæ', sound: 'ahd-mee-RAH-teh soont TOOR-beh', gloss: 'the crowds were amazed' },
          { form: 'Quidam autem ex eis dixerunt', sound: 'KWEE-dahm OW-tehm eks EH-ees deek-SEH-roont', gloss: 'But some of them said', note: 'autem marks the contrast with the crowds.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does erat ejiciens tell us?', answer: 'It tells what was going on: \'he was casting out\'.' },
      { prompt: 'What does locutus est report?', answer: 'It reports a completed event: \'he spoke\'.' },
    ],
  },
  {
    slug: 'luke-more3-11-17',
    title: 'When he saw their thoughts',
    aim: 'Read ut with an indicative verb as a temporal clause, and tell it from purpose ut with the subjunctive.',
    practices: ['Find ut and name its verb.', 'Decide from the mood whether the clause is temporal or purpose.'],
    passage: { reference: 'Luke 11:17–20', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'ut with the indicative', body: 'A purpose clause tells why something happens, and it often uses ut with a subjunctive verb. In verse 17, ut vidit cogitationes eorum gives the time of the speaking: "when he saw their thoughts." The verb vidit is indicative here, so this ut introduces a temporal clause, not a purpose. Purpose ut would take a subjunctive.' },
    ],
    steps: [
      {
        title: 'Read the opening clause',
        body: 'The verse begins with a temporal clause. Ipse autem ut vidit cogitationes eorum, dixit eis. The ut here means \'when\' and takes an indicative verb, vidit.',
        lines: [
          { form: 'Ipse autem ut vidit cogitationes eorum', sound: 'EHP-seh OW-tehm oot VEE-dit ko-JEE-tah-tsee-OH-nehs eh-OH-room', gloss: 'But he himself, when he saw their thoughts' },
          { form: 'dixit eis', sound: 'DEEK-seet EH-ees', gloss: 'said to them' },
        ],
      },
      {
        title: 'The saying about the kingdom',
        body: 'The words of Jesus follow. Omne regnum in seipsum divisum desolabitur. The future passive desolabitur means \'will be laid waste.\'',
        lines: [
          { form: 'Omne regnum in seipsum divisum desolabitur', sound: 'OHM-neh REH-nyoom een seh-EEP-soom dee-VEE-soom deh-so-lah-BEE-toor', gloss: 'Every kingdom divided against itself will be laid waste' },
          { form: 'et domus supra domum cadet', sound: 'eht DOH-moos SOO-prah DOH-moom KAH-det', gloss: 'and house will fall upon house' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut in verse 17 introduce?', answer: 'A temporal clause meaning "when", with the indicative verb vidit.' },
      { prompt: 'What tense and voice is desolabitur?', answer: 'It is future passive, meaning \'will be laid waste.\'' },
    ],
  },
  {
    slug: 'luke-more3-11-21',
    title: 'The strong man armed',
    aim: 'Recognize a conditional sentence with si and the future perfect.',
    practices: ['Identify the si clause and its verb form.', 'Note how the future perfect sets up a condition.'],
    passage: { reference: 'Luke 11:21–23', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Conditions with si', body: 'A conditional sentence has a condition (si, \'if\') and a result. In verse 22, Si autem fortior eo superveniens vicerit eum, the verb vicerit is future perfect, \'will have conquered.\' The main clause then gives the result: universa arma ejus auferet, \'he will take away all his armor.\' The future perfect often appears in conditions about the future.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The si clause states the condition. Fortior eo means \'stronger than he.\' Superveniens is a present participle, \'coming upon him.\'',
        lines: [
          { form: 'Si autem fortior eo superveniens vicerit eum', sound: 'see OW-tehm FOR-tee-or EH-oh soo-per-VEH-nee-ehns VEE-cheh-reet EH-oom', gloss: 'But if one stronger than he comes upon him and conquers him' },
        ],
      },
      {
        title: 'The result',
        body: 'The main clause tells what happens. Auferet is future active, \'he will take away.\' Distribuet is future, \'he will distribute.\'',
        lines: [
          { form: 'universa arma ejus auferet', sound: 'oo-nee-VEHR-sah AR-mah EH-yoos OW-feh-ret', gloss: 'he will take away all his armor' },
          { form: 'et spolia ejus distribuet', sound: 'eht SPOH-lee-ah EH-yoos dee-STREE-boo-et', gloss: 'and he will distribute his spoils' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the tense of vicerit in verse 22?', answer: 'It is future perfect, \'will have conquered.\'' },
      { prompt: 'What does the si clause set up?', answer: 'It sets up a condition whose result is given in the main clause.' },
    ],
  },
  {
    slug: 'luke-more3-11-24',
    title: 'The unclean spirit returns',
    aim: 'Notice the present participle in -ens and its function.',
    practices: ['Find the participle quærens and say what it modifies.', 'See how the participle describes an accompanying action.'],
    passage: { reference: 'Luke 11:24–26', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'A present participle ends in -ns in the nominative. In verse 24, quærens requiem means \'seeking rest.\' It agrees with the subject, the unclean spirit, and describes what it does as it goes about. The participle often expresses an action happening at the same time as the main verb.' },
    ],
    steps: [
      {
        title: 'The spirit\'s activity',
        body: 'The verse describes the spirit\'s wandering. Ambulat is present, \'it walks.\' Quærens is the participle, \'seeking.\'',
        lines: [
          { form: 'ambulat per loca inaquosa', sound: 'AHM-boo-laht pehr LOH-kah ee-nah-KWOH-sah', gloss: 'it walks through waterless places' },
          { form: 'quærens requiem', sound: 'KWEH-rehns REH-kwee-em', gloss: 'seeking rest' },
        ],
      },
      {
        title: 'The return',
        body: 'The spirit speaks. Revertar is future, \'I will return.\' Unde exivi means \'from where I went out.\'',
        lines: [
          { form: 'Revertar in domum meam unde exivi', sound: 'reh-VEHR-tar een DOH-moom MEH-ahm OON-deh EHK-see-vee', gloss: 'I will return to my house from which I went out' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quærens modify in verse 24?', answer: 'It modifies the unclean spirit, describing it as seeking rest.' },
      { prompt: 'What tense is revertar?', answer: 'It is future, \'I will return.\'' },
    ],
  },
  {
    slug: 'luke-more3-11-27',
    title: 'Blessed are those who hear',
    aim: 'Learn the relative pronoun qui, quæ, quod in agreement.',
    practices: ['Identify the relative pronoun in verse 27 and its antecedent.', 'See how the relative clause describes the antecedent.'],
    passage: { reference: 'Luke 11:27–28', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative pronoun', body: 'The relative pronoun qui, quæ, quod means \'who,\' \'which,\' or \'that.\' It agrees with its antecedent in gender and number, but its case depends on its use in the relative clause. In verse 27, quæ in ubera quæ suxisti agrees with ubera (neuter plural) and is the object of suxisti, \'which you sucked.\'' },
    ],
    steps: [
      {
        title: 'The blessing',
        body: 'A woman from the crowd speaks. Beatus venter qui te portavit means \'blessed is the womb that bore you.\' The relative qui agrees with venter (masculine) and is the subject of portavit.',
        lines: [
          { form: 'Beatus venter qui te portavit', sound: 'beh-AH-toos VEHN-ter kwee teh por-TAH-veet', gloss: 'Blessed is the womb that bore you' },
          { form: 'et ubera quæ suxisti', sound: 'eht OO-beh-rah kweh sook-SEE-stee', gloss: 'and the breasts that you sucked' },
        ],
      },
      {
        title: 'The true blessing',
        body: 'Jesus answers with a stronger blessing. Factum est autem, cum hæc diceret introduces the scene. Then Quinimmo beati, qui audiunt verbum Dei et custodiunt illud. The relative qui is masculine plural, \'those who.\'',
        lines: [
          { form: 'Factum est autem, cum hæc diceret', sound: 'FAHK-toom est OW-tehm koom hahk DEE-cheh-ret', gloss: 'But it happened, when she said these things' },
          { form: 'Quinimmo beati, qui audiunt verbum Dei et custodiunt illud', sound: 'kwee-NEEM-moh beh-AH-tee kwee OW-dee-oont VEHR-boom DEH-ee eht koos-TOH-dee-oont EEL-lood', gloss: 'Rather, blessed are those who hear the word of God and keep it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the antecedent of quæ in verse 27?', answer: 'It is ubera, \'breasts,\' which is neuter plural.' },
      { prompt: 'What case is qui in the phrase beati qui audiunt?', answer: 'It is nominative, because it is the subject of audiunt.' },
    ],
  },
  {
    slug: 'luke-more3-11-29',
    title: 'The sign sought and the sign given',
    aim: 'Read the noun signum with its genitive and dative limits, and hear autem and nam as connectives.',
    practices: ['Say signum Jonæ prophetæ aloud, keeping the genitive phrase after the noun.', 'Read the whole verse slowly, giving autem its light contrast.'],
    passage: { reference: 'Luke 11:29–32', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Genitive after a noun', body: 'A genitive can limit a noun: signum Jonæ prophetæ is the sign belonging to Jonah the prophet. Latin often stacks the genitive after the head noun, so read the head first and let the genitive follow. Allen and Greenough treats this use of the genitive briefly.' },
    ],
    steps: [
      {
        title: 'Hear the connectives',
        body: 'Autem marks a turn or contrast and is best glossed but, however. Nam gives a reason and is glossed for. Neither is left untranslated.',
        lines: [
          { form: 'Turbis autem concurrentibus', sound: 'TOOR-bees OW-tehm kon-koor-REN-tee-boos', gloss: 'as the crowds were running together, however', note: 'autem is the connective, glossed however.' },
          { form: 'Nam sicut fuit Jonas signum Ninivitis', sound: 'nahm SEE-koot FOO-it YOH-nahs SEE-nyoom nee-nee-VEE-tees', gloss: 'for just as Jonah was a sign to the Ninevites', note: 'nam is glossed for; Ninivitis is dative.' },
        ],
      },
      {
        title: 'The sign and its limits',
        body: 'Signum is the head noun. Jonæ prophetæ names whose sign it is; ei marks the one to whom no sign is given.',
        lines: [
          { form: 'signum quærit', sound: 'SEE-nyoom KWEH-reet', gloss: 'he seeks a sign' },
          { form: 'signum non dabitur ei', sound: 'SEE-nyoom nohn dah-BEE-toor EH-ee', gloss: 'a sign will not be given to him', note: 'ei is dative, to him.' },
          { form: 'nisi signum Jonæ prophetæ', sound: 'NEE-see SEE-nyoom YOH-neh proh-FEH-teh', gloss: 'except the sign of Jonah the prophet', note: 'Jonæ prophetæ limits signum.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the genitive Jonæ prophetæ do in signum Jonæ prophetæ?', answer: 'It names whose sign it is, the sign belonging to Jonah the prophet.' },
      { prompt: 'How is autem handled in reading?', answer: 'It is glossed as however, marking a contrast, not skipped.' },
    ],
  },
  {
    slug: 'luke-more3-11-33',
    title: 'The lamp and the eye',
    aim: 'Notice purpose clauses with ut and the subjunctive, and the future of sum in erit.',
    practices: ['Read the ut clause aloud and name the verb that shows purpose.', 'Say erit and fuerit in one breath, hearing the future and the completed future.'],
    passage: { reference: 'Luke 11:33–36', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'A purpose clause can be introduced by ut with a verb in the subjunctive: ut ... lumen videant, so that they may see the light. The subjunctive verb carries the purpose, not a separate word for in order that. Bennett sets out this construction plainly.' },
    ],
    steps: [
      {
        title: 'Purpose and result',
        body: 'Ut with a subjunctive states the aim of the action. Here the lamp is put on the stand for the sake of the light being seen.',
        lines: [
          { form: 'sed supra candelabrum', sound: 'sed SOO-prah kan-deh-LAH-broom', gloss: 'but on the lampstand' },
          { form: 'ut qui ingrediuntur', sound: 'oot kwee in-greh-dee-OON-toor', gloss: 'so that those who enter' },
          { form: 'lumen videant', sound: 'LOO-men VEE-deh-ahnt', gloss: 'may see the light', note: 'videant is subjunctive, showing purpose.' },
        ],
      },
      {
        title: 'The eye and the body',
        body: 'Oculus is the subject; corporis tui limits lucerna. The future erit states what the body will be.',
        lines: [
          { form: 'Lucerna corporis tui est oculus tuus', sound: 'loo-CHEHR-nah KOR-po-rees TOO-ee est OH-koo-loos TOO-oos', gloss: 'the lamp of your body is your eye', note: 'corporis tui is genitive, of your body.' },
          { form: 'totum corpus tuum lucidum erit', sound: 'TOH-toom KOR-poos TOO-oom LOO-chee-doom EH-reet', gloss: 'your whole body will be bright', note: 'erit is future of sum.' },
          { form: 'si autem nequam fuerit', sound: 'see OW-tehm NEH-kwahm FOO-eh-reet', gloss: 'but if it has been worthless', note: 'autem is glossed but, marking the contrast.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What marks the purpose in ut qui ingrediuntur, lumen videant?', answer: 'The subjunctive verb videant after ut marks the purpose.' },
      { prompt: 'What tense is erit?', answer: 'It is the future of sum, will be.' },
    ],
  },
  {
    slug: 'luke-more3-11-37',
    title: 'Inside and outside the cup',
    aim: 'Read quod with an implied antecedent and contrast deforis with intus.',
    practices: ['Say quod deforis est and quod autem intus est as a pair.', 'Read the rebuke aloud, keeping the contrast between outside and inside.'],
    passage: { reference: 'Luke 11:37–44', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quod as a substantival relative', body: 'Quod can stand for a thing, with its antecedent left unstated: quod deforis est, what is on the outside. The same word introduces the second half, quod autem intus est, what is inside. Read quod as the thing which.' },
    ],
    steps: [
      {
        title: 'Outside and inside',
        body: 'The two clauses balance each other. Deforis means from outside, intus means within. Autem marks the turn from one to the other.',
        lines: [
          { form: 'quod deforis est calicis et catini', sound: 'kwod deh-FOH-rees est KAH-lee-chees et kah-TEE-nee', gloss: 'what is on the outside of the cup and dish', note: 'deforis, from outside; calicis et catini are genitive.' },
          { form: 'quod autem intus est vestrum', sound: 'kwod OW-tehm EEN-toos est VES-troom', gloss: 'but what is inside is yours', note: 'autem marks the contrast.' },
        ],
      },
      {
        title: 'The rebuke',
        body: 'Stulti addresses them directly. Nonne expects the answer yes. The relative clause qui fecit names the maker.',
        lines: [
          { form: 'Stulti', sound: 'STOOL-tee', gloss: 'fools', note: 'vocative plural, direct address.' },
          { form: 'nonne qui fecit quod deforis est', sound: 'NOHN-neh kwee FEH-cheet kwod deh-FOH-rees est', gloss: 'did not the one who made what is outside', note: 'nonne expects the answer yes.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quod mean in quod deforis est?', answer: 'It means what, standing for the thing that is outside.' },
      { prompt: 'What does nonne signal in a question?', answer: 'It signals that the expected answer is yes.' },
    ],
  },
  {
    slug: 'luke-more3-11-45',
    title: 'The lawyers answer back',
    aim: 'Read the dative of the person addressed and the future forms in the saying of wisdom.',
    practices: ['Say vobis legisperitis aloud, hearing the dative plural.', 'Read the future verbs mittam, occident, and persequentur in sequence.'],
    passage: { reference: 'Luke 11:45–54', href: '/word/read?book=Luke&chapter=11&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative of the one addressed', body: 'Væ vobis, woe to you, puts the person addressed in the dative. The same dative appears in ait illi, he said to him, and in the rebuke to the lawyers. The dative marks the one to whom the words are directed.' },
    ],
    steps: [
      {
        title: 'Woe to you',
        body: 'Vobis and legisperitis are both dative. The woe is directed at the lawyers, and the dative shows the target.',
        lines: [
          { form: 'Et vobis legisperitis væ', sound: 'et VOH-bees leh-jees-PEH-ree-tees veh', gloss: 'and woe to you lawyers', note: 'vobis and legisperitis are dative.' },
          { form: 'Magister, hæc dicens etiam contumeliam nobis facis', sound: 'mah-JEES-ter hek DEE-chens EH-tee-ahm kon-TOO-meh-lee-ahm NOH-bees FAH-chees', gloss: 'Teacher, saying these things you also do us an insult', note: 'nobis is dative, to us.' },
        ],
      },
      {
        title: 'The saying of wisdom',
        body: 'The future verbs announce what will happen. Mittam is first person, I will send; occident and persequentur are third person plural.',
        lines: [
          { form: 'Mittam ad illos prophetas', sound: 'MEET-tahm ahd EEL-lohs proh-FEH-tahs', gloss: 'I will send prophets to them', note: 'mittam is future, first person.' },
          { form: 'et ex illis occident, et persequentur', sound: 'et eks EEL-lees oht-CHEE-dent et per-seh-KWEN-toor', gloss: 'and some of them they will kill, and they will persecute', note: 'occident and persequentur are future, third person plural.' },
          { form: 'patres autem vestri occiderunt illos', sound: 'PAH-tres OW-tehm VES-tree oht-CHEE-deh-roont EEL-lohs', gloss: 'but your fathers killed them', note: 'autem is glossed but, marking the contrast.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is vobis in væ vobis?', answer: 'It is dative, marking those to whom the woe is addressed.' },
      { prompt: 'What person and number is mittam?', answer: 'It is first person singular future, I will send.' },
    ],
  },
  {
    slug: 'luke-more3-12-1',
    title: 'Fear and hidden things',
    aim: 'Learn the ablative of separation with a and the passive subjunctive in a relative clause of characteristic.',
    practices: ['Say the phrase \'a fermento\' aloud, noting the ablative ending.', 'Identify the passive subjunctive \'reveletur\' and its meaning.'],
    passage: { reference: 'Luke 12:1–3', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative with a', body: 'The preposition a (ab before a vowel) with the ablative marks separation or source. Here \'a fermento\' means \'from the leaven\'. The passive subjunctive \'reveletur\' stands in a relative clause of characteristic: \'that will not be revealed\'.' },
    ],
    steps: [
      {
        title: 'The warning',
        body: 'Jesus warns the disciples about the leaven of the Pharisees.',
        lines: [
          { form: 'Multis autem turbis circumstantibus', sound: 'MOOL-tees OW-tehm TOOR-bees cheer-koom-STAHN-tee-boos', gloss: 'with many crowds standing around, however' },
          { form: 'Attendite a fermento pharisæorum', sound: 'at-TEN-dee-teh ah fehr-MEN-toh fah-ree-seh-OH-room', gloss: 'Be on guard against the leaven of the Pharisees' },
        ],
      },
      {
        title: 'Hidden and revealed',
        body: 'The passive subjunctive states what will not happen.',
        lines: [
          { form: 'quod non reveletur', sound: 'kwod non reh-veh-LEH-toor', gloss: 'that will not be revealed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does \'a\' take in \'a fermento\'?', answer: 'The ablative.' },
      { prompt: 'What does the passive subjunctive \'reveletur\' express here?', answer: 'A relative clause of characteristic: \'that will not be revealed\'.' },
    ],
  },
  {
    slug: 'luke-more3-12-4',
    title: 'Fear not, little flock',
    aim: 'Learn the imperative of prohibition with noli and the ablative of comparison.',
    practices: ['Say \'Nolite timere\' aloud, noting the plural imperative.', 'Compare \'multis passeribus pluris\' to see the ablative of comparison.'],
    passage: { reference: 'Luke 12:4–7', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Prohibition and comparison', body: 'Prohibition is expressed by noli (singular) or nolite (plural) with the infinitive: \'Nolite timere\' means \'Do not fear\'. The ablative after \'pluris\' marks comparison: \'multis passeribus pluris\' means \'of more value than many sparrows\'.' },
    ],
    steps: [
      {
        title: 'Do not fear',
        body: 'Jesus commands his friends not to fear.',
        lines: [
          { form: 'Dico autem vobis amicis meis', sound: 'DEE-koh OW-tehm VOH-bees ah-MEE-chees mees', gloss: 'I say to you, my friends, however' },
          { form: 'Nolite ergo timere', sound: 'NOH-lee-teh EHR-goh tee-MEH-reh', gloss: 'Therefore do not fear' },
        ],
      },
      {
        title: 'More value',
        body: 'The ablative of comparison shows what is surpassed.',
        lines: [
          { form: 'multis passeribus pluris estis vos', sound: 'MOOL-tees pahs-seh-REE-boos PLOO-rees EHS-tees wohs', gloss: 'you are of more value than many sparrows' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is prohibition expressed in \'Nolite timere\'?', answer: 'With the imperative nolite and the infinitive timere.' },
      { prompt: 'What case is \'multis passeribus\' and why?', answer: 'Ablative of comparison after \'pluris\'.' },
    ],
  },
  {
    slug: 'luke-more3-12-8',
    title: 'Confessing and denying',
    aim: 'Learn the future passive and the dative of advantage with remittetur.',
    practices: ['Say \'confitebitur\' and \'negabitur\' aloud, noting the future passive endings.', 'Identify the dative \'illi\' and its function.'],
    passage: { reference: 'Luke 12:8–10', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future passive and dative', body: 'The future passive is formed with the endings -bor, -beris, -bitur, etc. \'Confitebitur\' means \'he will confess\' (deponent) and \'negabitur\' means \'he will be denied\'. The dative \'illi\' marks the person for whom something is done: \'remittetur illi\' means \'it will be forgiven him\'.' },
    ],
    steps: [
      {
        title: 'Confession and denial',
        body: 'The future passive shows the consequence.',
        lines: [
          { form: 'Dico autem vobis', sound: 'DEE-koh OW-tehm VOH-bees', gloss: 'I say to you, however' },
          { form: 'confitebitur illum', sound: 'kon-fee-TEH-bee-toor EEL-loom', gloss: 'he will confess him' },
          { form: 'negabitur', sound: 'neh-GAH-bee-toor', gloss: 'he will be denied' },
        ],
      },
      {
        title: 'Forgiveness',
        body: 'The dative indicates the person receiving forgiveness.',
        lines: [
          { form: 'remittetur illi', sound: 'reh-meet-TEH-toor EEL-lee', gloss: 'it will be forgiven him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is \'negabitur\'?', answer: 'Future passive.' },
      { prompt: 'What is the function of \'illi\' in \'remittetur illi\'?', answer: 'Dative of advantage: \'for him\'.' },
    ],
  },
  {
    slug: 'luke-more3-12-11',
    title: 'Do not worry',
    aim: 'Learn the imperative with nolite and solliciti esse, and the deliberative subjunctive.',
    practices: ['Say \'nolite solliciti esse\' aloud, noting the plural imperative.', 'Identify the subjunctive \'respondeatis\' and \'dicatis\' in indirect questions.'],
    passage: { reference: 'Luke 12:11–12', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Prohibition and indirect questions', body: 'Prohibition is expressed by nolite with the infinitive: \'nolite solliciti esse\' means \'do not be anxious\'. The subjunctive in \'quid respondeatis\' and \'quid dicatis\' is used in indirect questions: \'what you should answer\' and \'what you should say\'.' },
    ],
    steps: [
      {
        title: 'Do not be anxious',
        body: 'Jesus tells the disciples not to worry about their defense.',
        lines: [
          { form: 'Cum autem inducent vos', sound: 'koom OW-tehm EEN-doo-chent wohs', gloss: 'when, however, they bring you in' },
          { form: 'nolite solliciti esse', sound: 'NOH-lee-teh sohl-LEE-chee-tee EHS-seh', gloss: 'do not be anxious' },
        ],
      },
      {
        title: 'What to say',
        body: 'The subjunctive appears in indirect questions.',
        lines: [
          { form: 'quid respondeatis', sound: 'kweed reh-spon-deh-AH-tees', gloss: 'what you should answer' },
          { form: 'quid dicatis', sound: 'kweed dee-KAH-tees', gloss: 'what you should say' },
          { form: 'Spiritus enim Sanctus', sound: 'SPEE-ree-toos EH-neem SAHNK-toos', gloss: 'the Holy Spirit, for' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is prohibition expressed in \'nolite solliciti esse\'?', answer: 'With the imperative nolite and the infinitive esse.' },
      { prompt: 'Why are \'respondeatis\' and \'dicatis\' subjunctive?', answer: 'They are subjunctive because they are in indirect questions.' },
    ],
  },
  {
    slug: 'luke-more3-12-13',
    title: 'Asking someone to divide an inheritance',
    aim: 'Read a request introduced by ut and recognize the imperative forms that carry it.',
    practices: ['Say dic and dividat aloud with the stress marked.', 'Point to the word that introduces the requested action.'],
    passage: { reference: 'Luke 12:13–15', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A request with ut', body: 'In dic fratri meo ut dividat, the word ut introduces what the speaker wants done, and the verb that follows names the action requested. The imperative dic gives the command to speak; ut dividat gives the content of the speech. Latin often marks a reported request this way, where English may use an infinitive.' },
    ],
    steps: [
      {
        title: 'The command to speak',
        body: 'The speaker addresses a teacher and asks for a word to be said to his brother.',
        lines: [
          { form: 'dic', sound: 'deek', gloss: 'say (imperative)', note: 'A direct command, singular.' },
          { form: 'fratri meo', sound: 'FRAH-tree MEH-oh', gloss: 'to my brother', note: 'The person addressed by the command.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however', note: 'Marks a slight contrast or transition.' },
        ],
      },
      {
        title: 'The requested action',
        body: 'The word ut opens the content of the request, and the verb inside it names what should happen.',
        lines: [
          { form: 'ut dividat', sound: 'oot DEE-vee-daht', gloss: 'that he divide', note: 'ut introduces the requested action.' },
          { form: 'mecum', sound: 'MEH-koom', gloss: 'with me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut introduce in dic fratri meo ut dividat?', answer: 'It introduces the action the speaker wants his brother to perform.' },
      { prompt: 'Is dic a command or a statement?', answer: 'It is a command, telling the teacher to speak.' },
    ],
  },
  {
    slug: 'luke-more3-12-16',
    title: 'A story about a rich man\'s plans',
    aim: 'Notice how future forms and present forms sit side by side in a reported plan.',
    practices: ['Read destruam and faciam aloud and mark the stress.', 'Find the word that turns the sentence into a question.'],
    passage: { reference: 'Luke 12:16–21', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Plans spoken aloud', body: 'The rich man talks to himself. He uses faciam and destruam for what he will do, and dicam for what he will then say. Present forms like habeo and congregem sit in the same speech. The mix shows a plan being worked out in the speaker\'s own words, not a report by the narrator.' },
    ],
    steps: [
      {
        title: 'The question he asks himself',
        body: 'Before deciding, he asks what he should do, since he has nowhere to gather his crops.',
        lines: [
          { form: 'Quid faciam', sound: 'kweed FAH-chee-ahm', gloss: 'What shall I do?' },
          { form: 'non habeo', sound: 'nohn HAH-beh-oh', gloss: 'I do not have' },
          { form: 'quo congregem', sound: 'kwoh KOHN-greh-jem', gloss: 'where I may gather' },
        ],
      },
      {
        title: 'The decision',
        body: 'He settles on a plan and states it with future forms.',
        lines: [
          { form: 'Hoc faciam', sound: 'hohk FAH-chee-ahm', gloss: 'This I will do' },
          { form: 'destruam horrea mea', sound: 'DEHS-troo-ahm', gloss: 'I will tear down my barns' },
          { form: 'congregabo', sound: 'kohn-greh-GAH-boh', gloss: 'I will gather' },
          { form: 'Dixit autem similitudinem ad illos', sound: 'DEEK-seet OW-tehm see-mee-lee-TOO-dee-nem ahd EEL-lohs', gloss: 'But he told them a parable', note: 'autem opens the new scene.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Hoc faciam, is faciam present or future?', answer: 'It is future, naming what the speaker will do.' },
      { prompt: 'What does Quid faciam ask?', answer: 'It asks what the speaker should do.' },
    ],
  },
  {
    slug: 'luke-more3-12-22',
    title: 'Do not be anxious',
    aim: 'Recognize the negative command with nolite and the infinitive that follows it.',
    practices: ['Say nolite solliciti esse as one phrase.', 'Name the verb form that follows nolite.'],
    passage: { reference: 'Luke 12:22–28', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Nolite with an infinitive', body: 'Nolite is a plural command meaning do not. It is followed by an infinitive, here esse, and by an adjective that agrees with the people addressed. So nolite solliciti esse means do not be anxious. The same pattern appears again in nolite timere later in the chapter.' },
    ],
    steps: [
      {
        title: 'The negative command',
        body: 'Jesus addresses his disciples in the plural and forbids anxiety.',
        lines: [
          { form: 'nolite solliciti esse', sound: 'NOH-lee-teh sohl-LEE-chee-tee EHS-seh', gloss: 'do not be anxious', note: 'nolite plus the infinitive esse.' },
          { form: 'animæ vestræ', sound: 'AH-nee-meh VEHS-treh', gloss: 'for your life', note: 'The dative names what the anxiety would concern.' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however', note: 'Marks a slight contrast or transition.' },
        ],
      },
      {
        title: 'A second prohibition',
        body: 'The same pattern returns with a different infinitive.',
        lines: [
          { form: 'pusillæ fidei', sound: 'poo-SEEL-leh FEE-deh-ee', gloss: 'of little faith' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form follows nolite in nolite solliciti esse?', answer: 'An infinitive, esse.' },
      { prompt: 'Is nolite singular or plural?', answer: 'It is plural, addressed to a group.' },
    ],
  },
  {
    slug: 'luke-more3-12-29',
    title: 'Seek first the kingdom',
    aim: 'Read a command with a relative clause and a prohibition with nolite in the same passage.',
    practices: ['Find the relative pronoun in facite vobis sacculos, qui non veterascunt.', 'Say quærite primum aloud and mark the stress.'],
    passage: { reference: 'Luke 12:29–34', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands and prohibition side by side', body: 'The passage gives positive commands such as quærite and vendite, and negative ones with nolite. It also joins a direct command to a relative clause: facite vobis sacculos, qui non veterascunt. The relative qui describes the purses; the command itself is the main verb. Read each command as addressed to the plural hearers.' },
    ],
    steps: [
      {
        title: 'The positive command',
        body: 'The disciples are told to seek the kingdom first, and the promise follows.',
        lines: [
          { form: 'quærite primum', sound: 'kweh-REE-teh PREE-moom', gloss: 'seek first', note: 'Plural imperative.' },
          { form: 'regnum Dei', sound: 'REH-nyoom DEH-ee', gloss: 'the kingdom of God' },
          { form: 'adjicientur vobis', sound: 'ahd-yee-chee-EHN-toor VOH-bees', gloss: 'will be added to you' },
        ],
      },
      {
        title: 'The negative command',
        body: 'A prohibition with nolite is followed by an infinitive.',
        lines: [
          { form: 'Nolite timere', sound: 'NOH-lee-teh tee-MEH-reh', gloss: 'do not fear' },
          { form: 'complacuit Patri vestro', sound: 'kohm-PLAH-kweet PAH-tree VEHS-troh', gloss: 'it pleased your Father' },
          { form: 'autem', sound: 'OW-tehm', gloss: 'but, however', note: 'Marks a slight contrast or transition.' },
          { form: 'hæc enim omnia gentes mundi quærunt', sound: 'hek EH-neem OHM-nee-ah JEN-tess MOON-dee KWEH-roont', gloss: 'for all these things the nations of the world seek', note: 'enim gives the reason for the command.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is vobis in adjicientur vobis?', answer: 'It is dative, naming those to whom things are added.' },
      { prompt: 'What follows nolite in Nolite timere?', answer: 'An infinitive, timere.' },
    ],
  },
  {
    slug: 'luke-more3-12-35',
    title: 'Girded loins and burning lamps',
    aim: 'Read a short jussive command and two agreeing participles in a verse about readiness.',
    practices: ['Say Sint lumbi vestri præcincti aloud, keeping the short i of Sint.', 'Match each participle to the noun it describes.'],
    passage: { reference: 'Luke 12:35–40', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A command and its description', body: 'Sint is a command form of the verb \'to be\', so the verse opens with an order: let your loins be. The two participles præcincti and ardentes describe the loins and the lamps. Latin participles carry gender and number, so they tell you which noun they belong to. Allen and Greenough treats participle agreement briefly.' },
    ],
    steps: [
      {
        title: 'The opening command',
        body: 'Sint is a present command form, plural. It sets the tone of the whole sentence.',
        lines: [
          { form: 'Sint', sound: 'SINT', gloss: 'let them be', note: 'command form of the verb \'to be\', plural' },
          { form: 'lumbi vestri', sound: 'LOOM-bee VES-tree', gloss: 'your loins', note: 'lumbi is plural; vestri is \'your\', plural' },
        ],
      },
      {
        title: 'Two participles',
        body: 'Each participle agrees with its noun in gender, number, and case.',
        lines: [
          { form: 'præcincti', sound: 'preh-CHINK-tee', gloss: 'girded, having been girded', note: 'describes lumbi, masculine plural' },
          { form: 'ardentes', sound: 'ar-DEN-tes', gloss: 'burning', note: 'describes lucernæ, feminine plural' },
        ],
      },
      {
        title: 'A contrast marked by autem',
        body: 'Autem is a small connector that marks a turn or contrast; give it a gloss each time.',
        lines: [
          { form: 'Hoc autem scitote', sound: 'hok OW-tehm shee-TOH-teh', gloss: 'but know this', note: 'autem marks a turn in the address; sc before e sounds sh' },
          { form: 'quoniam si sciret paterfamilias', sound: 'KWOH-nee-ahm see SHEE-ret pah-ter-fah-MEE-lee-ahs', gloss: 'that if the householder knew', note: 'sc before i sounds sh' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Sint tell you about the sentence?', answer: 'It is a plural command: let your loins be.' },
      { prompt: 'Which noun does ardentes describe?', answer: 'Lucernæ, the lamps, since both are feminine plural.' },
    ],
  },
  {
    slug: 'luke-more3-12-41',
    title: 'A faithful steward and a delaying servant',
    aim: 'Notice how a relative clause with quem picks out the servant being described.',
    practices: ['Read the clause quem constituit dominus supra familiam suam aloud.', 'Find the two relative clauses that begin with quem.'],
    passage: { reference: 'Luke 12:41–46', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The relative pronoun quem', body: 'Quem introduces a clause that describes a noun already named. Here it points back to dispensator. The same form appears again in verse 43 pointing back to servus. Latin relative pronouns show case, so quem marks the one acted upon. Bennett covers the relative pronoun in a short clause.' },
    ],
    steps: [
      {
        title: 'Picking out the steward',
        body: 'Quem links the description back to the steward just named.',
        lines: [
          { form: 'fidelis dispensator', sound: 'fee-DEH-lis dis-pen-SAH-tor', gloss: 'faithful steward' },
          { form: 'quem constituit dominus', sound: 'kwem kon-STEE-too-it DOH-mee-noos', gloss: 'whom the lord appointed', note: 'quem is the one appointed' },
        ],
      },
      {
        title: 'The same pattern again',
        body: 'Verse 43 repeats the construction with a different noun.',
        lines: [
          { form: 'servus quem', sound: 'SER-voos kwem', gloss: 'the servant whom' },
          { form: 'invenerit ita facientem', sound: 'in-VEH-neh-rit EE-tah fah-chee-EN-tem', gloss: 'finds doing so', note: 'facientem agrees with the servant' },
        ],
      },
      {
        title: 'A question opened by autem',
        body: 'Autem here carries the narrative forward; gloss it rather than skipping it.',
        lines: [
          { form: 'Ait autem et Petrus', sound: 'ah-eet OW-tehm et PEH-troos', gloss: 'but Peter also said', note: 'autem marks the shift to Peter\'s question' },
          { form: 'ad nos dicis hanc parabolam', sound: 'ad nohs DEE-chis hahnk pah-RAH-boh-lahm', gloss: 'do you say this parable to us' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quem refer back to in verse 42?', answer: 'It refers back to dispensator, the steward.' },
      { prompt: 'In verse 43, whom does quem describe?', answer: 'It describes servus, the servant whom the lord finds ready.' },
    ],
  },
  {
    slug: 'luke-more3-12-47',
    title: 'Knowing the master\'s will',
    aim: 'See how a relative clause with qui names the servant and how the verb follows.',
    practices: ['Read qui cognovit voluntatem domini sui aloud.', 'Compare the two servants introduced by ille autem servus qui and qui autem.'],
    passage: { reference: 'Luke 12:47–50', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Qui naming the servant', body: 'Qui opens a clause that identifies which servant is meant. In verse 47 it follows ille autem servus; in verse 48 it stands at the head of the sentence. The verb cognovit is perfect, so it reports a completed act of knowing. Lewis and Short is useful for the range of cognosco.' },
    ],
    steps: [
      {
        title: 'The servant who knew',
        body: 'Qui ties the description to the servant already named.',
        lines: [
          { form: 'servus qui cognovit', sound: 'SER-voos kwee KOH-nyoh-vit', gloss: 'the servant who knew', note: 'cognovit is perfect; gn sounds ny' },
          { form: 'voluntatem domini sui', sound: 'vo-loon-TAH-tem DOH-mee-nee SOO-ee', gloss: 'the will of his master' },
        ],
      },
      {
        title: 'The servant who did not know',
        body: 'The same pattern introduces the second servant.',
        lines: [
          { form: 'qui autem non cognovit', sound: 'kwee OW-tehm non KOH-nyoh-vit', gloss: 'but the one who did not know', note: 'autem marks a contrast; gn sounds ny' },
          { form: 'fecit digna plagis', sound: 'FEH-chit DEEN-yah PLAH-gees', gloss: 'did things worthy of blows' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does qui do in verse 47?', answer: 'It introduces a clause identifying the servant: the one who knew his master\'s will.' },
      { prompt: 'What tense is cognovit, and what does that show?', answer: 'It is perfect, showing a completed act of knowing.' },
    ],
  },
  {
    slug: 'luke-more3-12-51',
    title: 'Division in one house',
    aim: 'Read a purpose clause with veni dare and count the paired phrases that follow.',
    practices: ['Say pacem veni dare in terram aloud.', 'List the pairs of relatives named in verse 53.'],
    passage: { reference: 'Luke 12:51–53', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Coming to give', body: 'Veni dare pairs a perfect verb with an infinitive: I came to give. The infinitive dare states the purpose of the coming. The verse then answers its own question with sed separationem, setting peace against division. Allen and Greenough treats purpose with the infinitive in a short clause.' },
    ],
    steps: [
      {
        title: 'The purpose stated',
        body: 'The infinitive after veni tells why the speaker came.',
        lines: [
          { form: 'pacem veni dare', sound: 'PAH-chem VEH-nee DAH-reh', gloss: 'I came to give peace', note: 'dare is an infinitive of purpose' },
          { form: 'in terram', sound: 'in TEHR-ram', gloss: 'on the earth' },
        ],
      },
      {
        title: 'The answer given',
        body: 'The sentence turns from peace to its opposite.',
        lines: [
          { form: 'non, dico vobis', sound: 'non DEE-koh VOH-bees', gloss: 'no, I tell you' },
          { form: 'sed separationem', sound: 'sed seh-pah-rah-tsee-OH-nem', gloss: 'but division', note: 'ti before a vowel sounds ts here, unstressed' },
        ],
      },
      {
        title: 'Pairs in the house',
        body: 'Verse 53 lists relatives set against one another, and verse 52 opens with enim.',
        lines: [
          { form: 'erunt enim ex hoc quinque', sound: 'EH-roont EH-neem eks hok KWEEN-kweh', gloss: 'for there will be from now on five', note: 'enim gives the reason and is glossed \'for\'' },
          { form: 'pater in filium', sound: 'PAH-ter in FEE-lee-oom', gloss: 'father against son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive dare express after veni?', answer: 'It expresses purpose: I came in order to give.' },
      { prompt: 'How does the verse contrast with peace?', answer: 'It answers with sed separationem, division rather than peace.' },
    ],
  },
  {
    slug: 'luke-more3-12-54',
    title: 'Reading the sky and the time',
    aim: 'Recognize a cum clause with a perfect verb and read the weather sayings of the crowd.',
    practices: ['Find the cum clause in verse 54 and name its verb.', 'Say what the crowd does when they see the south wind.'],
    passage: { reference: 'Luke 12:54–59', href: '/word/read?book=Luke&chapter=12&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with the perfect', body: 'Cum here means when. With videritis and flantem the clause sets the time for the main verb dicitis. The form videritis is perfect in shape but looks forward, so English renders it as a present or future condition. Latin is a bridge here, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The cloud clause',
        body: 'Cum introduces the situation; the main clause gives the verdict.',
        lines: [
          { form: 'Dicebat autem', sound: 'dee-CHEH-bat OW-tehm', gloss: 'he was saying, however', note: 'autem is a mild however' },
          { form: 'Cum videritis nubem', sound: 'vee-DEH-ree-tees NOO-bem', gloss: 'when you see a cloud', note: 'cum plus a perfect form marks the time' },
          { form: 'orientem ab occasu', sound: 'o-ree-EHN-tem ab ok-KAH-soo', gloss: 'rising from the west', note: 'occasus is the setting of the sun, hence the west' },
        ],
      },
      {
        title: 'The south wind',
        body: 'The same pattern repeats with a different sign.',
        lines: [
          { form: 'Et cum austrum flantem', sound: 'et koom OWS-troom FLAHN-tem', gloss: 'and when the south wind blows', note: 'austrum names the south wind' },
          { form: 'æstus erit', sound: 'EHS-toos EH-reet', gloss: 'there will be heat', note: 'æ is eh' },
          { form: 'et fit', sound: 'et feet', gloss: 'and it happens' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum videritis introduce?', answer: 'A time clause, rendered when you see.' },
      { prompt: 'What weather does austrum flantem announce?', answer: 'Heat, because the south wind brings it.' },
    ],
  },
  {
    slug: 'luke-more3-13-1',
    title: 'A report about the Galileans',
    aim: 'Read a reported event and a conditional warning with nisi.',
    practices: ['Identify the main verb of verse 1.', 'Find the nisi clause in verse 3 and give its sense.'],
    passage: { reference: 'Luke 13:1–5', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Nisi with a perfect subjunctive', body: 'Nisi means unless. In verse 3 it is followed by habueritis, a perfect form used for a future condition: unless you have repented. The apodosis peribitis is future. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The report',
        body: 'A participle introduces the speakers and their news.',
        lines: [
          { form: 'Aderant autem quidam', sound: 'ah-DEH-rant OW-tehm KWEE-dam', gloss: 'some were present, however', note: 'autem is a mild however' },
          { form: 'nuntiantes illi', sound: 'noon-tee-AHN-tees EEL-lee', gloss: 'reporting to him' },
          { form: 'sanguinem Pilatus miscuit', sound: 'SAHN-gwee-nem PEE-lah-toos MEES-kweet', gloss: 'Pilate mixed blood' },
        ],
      },
      {
        title: 'The warning',
        body: 'Nisi sets the condition; the future verb states the outcome.',
        lines: [
          { form: 'nisi pœnitentiam habueritis', sound: 'NEE-see peh-nee-TEHN-tsee-am ah-boo-EH-ree-tees', gloss: 'unless you have repentance', note: 'pœ is peh' },
          { form: 'omnes similiter peribitis', sound: 'OM-nes see-MEE-lee-ter peh-REE-bee-tees', gloss: 'you will all perish alike' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi introduce in verse 3?', answer: 'A condition, unless you have repentance.' },
      { prompt: 'What tense is peribitis?', answer: 'Future, you will perish.' },
    ],
  },
  {
    slug: 'luke-more3-13-6',
    title: 'The fig tree in the vineyard',
    aim: 'Follow a short parable and read the purpose clause with ut quid.',
    practices: ['Name the two speakers in the parable.', 'Explain what ut quid asks in verse 7.'],
    passage: { reference: 'Luke 13:6–9', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut quid', body: 'Ut quid is a set phrase meaning why or to what purpose. It is not a purpose clause here but a question. The owner asks why the barren tree should keep the ground. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The owner speaks',
        body: 'The owner states the problem and gives an order.',
        lines: [
          { form: 'Dicebat autem', sound: 'dee-CHEH-bat OW-tehm', gloss: 'he was saying, however', note: 'autem is a mild however' },
          { form: 'Arborem fici habebat quidam', sound: 'ar-BOH-rem FEE-chee ah-BEH-bat KWEE-dam', gloss: 'a certain man had a fig tree', note: 'fici is the genitive of ficus' },
          { form: 'succide ergo illam', sound: 'soot-CHEE-deh EHR-goh EEL-lam', gloss: 'cut it down, therefore', note: 'cc before i is t-ch' },
        ],
      },
      {
        title: 'The gardener answers',
        body: 'The servant asks for one more year.',
        lines: [
          { form: 'Domine dimitte illam', sound: 'DOH-mee-neh dee-MEET-teh EEL-lam', gloss: 'Lord, leave it alone' },
          { form: 'usque dum fodiam circa illam', sound: 'OOS-kweh doom FOH-dee-am CHEER-kah EEL-lam', gloss: 'until I dig around it' },
          { form: 'et mittam stercora', sound: 'et MEET-tam STEHR-ko-rah', gloss: 'and put manure' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut quid express in verse 7?', answer: 'A question, why or to what purpose.' },
      { prompt: 'Who asks for more time for the tree?', answer: 'The keeper of the vineyard, who addresses the owner as Domine.' },
    ],
  },
  {
    slug: 'luke-more3-13-10',
    title: 'A woman bent over',
    aim: 'Read a healing scene and notice the passive form dimissa es.',
    practices: ['Find the passive verb spoken to the woman.', 'Say what gesture follows the words of Jesus.'],
    passage: { reference: 'Luke 13:10–13', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive with ab', body: 'Dimissa es is passive: you have been released. The agent is marked with ab: ab infirmitate tua, from your sickness. The same verb, active, appears as dimitte in the previous parable. Latin is a bridge, not the original of Luke.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'A relative clause describes the woman.',
        lines: [
          { form: 'Erat autem docens', sound: 'EH-rat OW-tehm DOH-chens', gloss: 'he was teaching, however', note: 'autem is a mild however' },
          { form: 'mulier, quæ habebat spiritum infirmitatis', sound: 'MOO-lee-er kweh ah-BEH-bat SPEE-ree-toom een-feer-mee-TAH-tees', gloss: 'a woman who had a spirit of sickness' },
          { form: 'et erat inclinata', sound: 'et EH-rat een-klee-NAH-tah', gloss: 'and she was bent over', note: 'inclinata agrees with mulier' },
        ],
      },
      {
        title: 'The word and the gesture',
        body: 'Jesus calls her, speaks, and touches her.',
        lines: [
          { form: 'vocavit eam ad se', sound: 'vo-KAH-veet EH-am ad seh', gloss: 'he called her to himself' },
          { form: 'dimissa es ab infirmitate tua', sound: 'dee-MEES-sah es ab een-feer-mee-TAH-teh TOO-ah', gloss: 'you are released from your sickness', note: 'passive with ab marking the source' },
          { form: 'et confestim erecta est', sound: 'et kon-FEHS-teem eh-REHK-tah est', gloss: 'and at once she was raised up' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice is dimissa es?', answer: 'Passive, you have been released.' },
      { prompt: 'How is the source of her release marked?', answer: 'With ab before infirmitate.' },
    ],
  },
  {
    slug: 'luke-more3-13-14',
    title: 'The ruler of the synagogue speaks',
    aim: 'Recognize the imperfect tense in -bat and the ablative of time within which.',
    practices: ['Find the imperfect verb in the ruler\'s speech.', 'Identify the time phrase that uses the ablative.'],
    passage: { reference: 'Luke 13:14–17', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect and time within which', body: 'The imperfect dicebat describes ongoing past speech. The phrase sabbato is an ablative of time within which: \'on the sabbath.\' Allen and Greenough treats this use of the ablative.' },
    ],
    steps: [
      {
        title: 'Hear the imperfect',
        body: 'The ending -bat marks an ongoing past action.',
        lines: [
          { form: 'dicebat', sound: 'dee-CHEH-baht', gloss: 'he was saying', note: 'imperfect of dico' },
        ],
      },
      {
        title: 'Name the time',
        body: 'The ablative without a preposition can name the time within which something happens.',
        lines: [
          { form: 'sabbato', sound: 'SAHB-bah-toh', gloss: 'on the sabbath', note: 'ablative of time within which' },
        ],
      },
      {
        title: 'Hear the connecting word',
        body: 'Autem is a common connecting word and should not be skipped.',
        lines: [
          { form: 'Respondens autem', sound: 'reh-SPOHN-dehns', gloss: 'answering, however', note: 'autem links this sentence to what came before' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is dicebat?', answer: 'It is imperfect, showing ongoing past speech.' },
      { prompt: 'What does sabbato mean in this sentence?', answer: 'It means \'on the sabbath,\' an ablative of time within which.' },
    ],
  },
  {
    slug: 'luke-more3-13-18',
    title: 'Two parables of growth',
    aim: 'Use the dative with simile est to say what something is like.',
    practices: ['Find the dative noun after simile est.', 'Match the two things compared in the parable.'],
    passage: { reference: 'Luke 13:18–21', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Dative with simile', body: 'Simile est takes a dative to name the thing compared: \'it is like [to] a grain of mustard.\' Bennett notes this dative use.' },
    ],
    steps: [
      {
        title: 'See the dative',
        body: 'The noun after simile est is in the dative case.',
        lines: [
          { form: 'grano sinapis', sound: 'SEE-nah-pees', gloss: 'to a grain of mustard', note: 'dative with simile est' },
        ],
      },
      {
        title: 'See the second comparison',
        body: 'The same pattern appears again with fermento.',
        lines: [
          { form: 'fermento', sound: 'fehr-MEHN-toh', gloss: 'to leaven', note: 'dative with simile est' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is grano in the dative?', answer: 'Because simile est takes a dative to name what is compared.' },
      { prompt: 'What case is fermento?', answer: 'It is dative, parallel to grano.' },
    ],
  },
  {
    slug: 'luke-more3-13-22',
    title: 'The narrow door',
    aim: 'Recognize the imperative and the future tense in Jesus\' warning.',
    practices: ['Find the plural imperative.', 'Find the future verb that follows.'],
    passage: { reference: 'Luke 13:22–25', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperative and future', body: 'Contendite is a plural imperative: \'strive.\' Poterunt is future: \'they will be able.\' Allen and Greenough covers both forms.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'The imperative tells the crowd what to do.',
        lines: [
          { form: 'Contendite', sound: 'kohn-TEHN-dee-teh', gloss: 'strive', note: 'plural imperative' },
        ],
      },
      {
        title: 'Hear the future',
        body: 'The future tense states what will happen.',
        lines: [
          { form: 'non poterunt', sound: 'nohn poh-TEH-roont', gloss: 'they will not be able', note: 'future of possum' },
        ],
      },
      {
        title: 'Hear the connecting word',
        body: 'Autem is a common connecting word and should not be skipped.',
        lines: [
          { form: 'Ait autem', sound: 'AHEET', gloss: 'but he said, however', note: 'autem marks a shift in the narrative' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is Contendite?', answer: 'It is imperative, a command to strive.' },
      { prompt: 'What tense is poterunt?', answer: 'It is future, \'they will be able.\'' },
    ],
  },
  {
    slug: 'luke-more3-13-26',
    title: 'The last and the first',
    aim: 'Notice the future perfect and the reversal of first and last.',
    practices: ['Find the future perfect verb.', 'See how primi and novissimi are reversed.'],
    passage: { reference: 'Luke 13:26–30', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future perfect', body: 'The form erunt is future of sum; with a perfect participle it can make a future perfect idea. Here it simply states \'will be.\' Bennett describes the future of sum.' },
    ],
    steps: [
      {
        title: 'Hear the future of sum',
        body: 'Erunt is the future of sum and links the two groups.',
        lines: [
          { form: 'erunt', sound: 'EH-roont', gloss: 'they will be', note: 'future of sum' },
        ],
      },
      {
        title: 'See the reversal',
        body: 'The same two words are swapped to make the point.',
        lines: [
          { form: 'novissimi qui erunt primi', sound: 'noh-VEES-see-mee kwee EH-roont PREE-mee', gloss: 'the last who will be first', note: 'novissimi and primi are reversed' },
        ],
      },
      {
        title: 'Hear the connecting word',
        body: 'Autem is a common connecting word and should not be skipped.',
        lines: [
          { form: 'vos autem', sound: 'vohs OW-tehm', gloss: 'but you, however', note: 'autem sets you in contrast with the others' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does erunt mean?', answer: 'It means \'they will be,\' future of sum.' },
      { prompt: 'What is the point of the swapped words?', answer: 'The last will be first and the first last.' },
    ],
  },
  {
    slug: 'luke-more3-13-31',
    title: 'The fox and the third day',
    aim: 'Read the report to Jesus and his answer, and notice how a purpose clause with vult takes an infinitive.',
    practices: ['Say vult te occidere aloud and give the sense.', 'Find the two infinitives in the reply and gloss each.'],
    passage: { reference: 'Luke 13:31–33', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Infinitive after vult', body: 'Latin often completes a verb of wishing with a plain infinitive: vult te occidere is literally wants you to kill, that is, wants to kill you. The accusative te is the object of the infinitive, not of vult. English turns this into a that-clause; Latin keeps the infinitive. The same pattern appears in oportet me ... ambulare, where oportet is completed by an accusative and infinitive.' },
    ],
    steps: [
      {
        title: 'Hear the report',
        body: 'The Pharisees come with a warning. Read the clause slowly and note the infinitive at the end.',
        lines: [
          { form: 'accesserunt', sound: 'ahk-tchess-SEH-roont', gloss: 'they came near', note: 'cc before e is t-ch' },
          { form: 'dicentes illi', sound: 'dee-CHEN-tess EEL-lee', gloss: 'saying to him' },
          { form: 'vult te occidere', sound: 'voolt teh oht-TCHEE-deh-reh', gloss: 'he wants to kill you', note: 'vult takes a plain infinitive' },
        ],
      },
      {
        title: 'Hear the answer',
        body: 'Jesus replies with an imperative and a command to speak. The infinitives carry the sense.',
        lines: [
          { form: 'Ite, et dicite', sound: 'EE-teh et DEE-chee-teh', gloss: 'go, and say' },
          { form: 'ejicio dæmonia', sound: 'eh-YEE-chee-oh DEH-moh-nee-ah', gloss: 'I cast out demons' },
          { form: 'sanitates perficio', sound: 'sah-nee-TAH-tess per-FEE-chee-oh', gloss: 'I complete healings' },
        ],
      },
    ],
    checks: [
      { prompt: 'In vult te occidere, which word is the infinitive?', answer: 'Occidere is the infinitive, and te is its object.' },
      { prompt: 'What does oportet me ... ambulare mean?', answer: 'It means it is necessary for me to walk, with me as the accusative subject of the infinitive.' },
    ],
  },
  {
    slug: 'luke-more3-13-34',
    title: 'How often I wished to gather you',
    aim: 'Read the lament over Jerusalem and notice quoties with a perfect verb expressing repeated past wishing.',
    practices: ['Say quoties volui congregare aloud and give the sense.', 'Gloss the two participles in the verse.'],
    passage: { reference: 'Luke 13:34–35', href: '/word/read?book=Luke&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quoties with the perfect', body: 'Quoties means how often. With a perfect like volui it counts repeated past acts: how often I wished. English often says how often I have wished, but Latin keeps the simple perfect. The infinitive congregare completes volui, and filios tuos is its object. The question ends with noluisti, you were unwilling, which answers the wish.' },
    ],
    steps: [
      {
        title: 'The lament',
        body: 'Jerusalem is addressed twice, then accused. Read the relative clause and the participle that follows.',
        lines: [
          { form: 'quæ occidis prophetas', sound: 'kweh oht-TCHEE-deess proh-FEH-tahs', gloss: 'who kill the prophets' },
          { form: 'lapidas eos qui mittuntur', sound: 'LAH-pee-dahs EH-ohs kwee meet-TOON-toor', gloss: 'you stone those who are sent' },
          { form: 'quoties volui congregare', sound: 'KWOH-tee-ess VOH-loo-ee kon-greh-GAH-reh', gloss: 'how often I wished to gather', note: 'perfect for repeated past wishing' },
        ],
      },
      {
        title: 'The sentence and the blessing',
        body: 'The house is left, and a quotation closes the passage. Note the future passive and the participle in the quotation.',
        lines: [
          { form: 'relinquetur vobis domus vestra deserta', sound: 'reh-leen-KWEH-toor VOH-bees DOH-moos VESS-trah dess-EHR-tah', gloss: 'your house is left to you deserted' },
          { form: 'Dico autem vobis', sound: 'DEE-koh OW-tehm VOH-bees', gloss: 'but I say to you', note: 'autem is a contrasting particle' },
          { form: 'non videbitis me donec veniat', sound: 'non vee-deh-BEE-teess meh DOH-nek VEH-nee-aht', gloss: 'you will not see me until he comes' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quoties volui congregare mean?', answer: 'It means how often I wished to gather, with the perfect counting repeated past wishes.' },
      { prompt: 'What does the infinitive congregare complete?', answer: 'It completes volui, and filios tuos is its object.' },
    ],
  },
]
