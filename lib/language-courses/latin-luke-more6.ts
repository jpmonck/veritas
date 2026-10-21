import type { CourseLesson } from './types'

export const latinLukeMore6Lessons: CourseLesson[] = [
  {
    slug: 'luke-more6-22-1',
    title: 'The leaders look for a way to kill Jesus',
    aim: 'Read the opening scene of the passion and meet the imperfect tense in -bant, which describes what was going on.',
    practices: ['Say quærebant aloud and name the tense.', 'Find the two verbs in verse 2 that share the same ending.'],
    passage: { reference: 'Luke 22:1–6', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ongoing action in the past', body: 'Latin marks an action that was in progress with a special set of endings. In quærebant, timebant, and cognominabatur the scene is painted as it was happening: they were looking, they were afraid, he was being called. Bennett describes this as the imperfect, the tense of a continuing or repeated act.' },
    ],
    steps: [
      {
        title: 'The imperfect endings',
        body: 'Add -bam, -bas, -bat, -bamus, -batis, -bant to the present stem. Here the third person plural -bant appears twice in verse 2.',
        lines: [
          { form: 'quærebant', sound: 'kweh-REH-bahnt', gloss: 'they were seeking', note: 'from quæro, to seek' },
          { form: 'timebant', sound: 'tee-MEH-bahnt', gloss: 'they were fearing', note: 'from timeo, to fear' },
        ],
      },
      {
        title: 'A passive-looking form',
        body: 'Cognominabatur has the same -ba- marker but with a passive ending: he was being named.',
        lines: [
          { form: 'cognominabatur', sound: 'koh-nyoh-mee-NAH-bah-toor', gloss: 'he was being called', note: 'gn is pronounced ny' },
          { form: 'Intravit autem Satanas', sound: 'een-TRAH-veet OW-tehm SAH-tah-nahs', gloss: 'but Satan entered', note: 'autem marks a contrast: but, however' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -bant tell you about quærebant?', answer: 'It shows an action in progress in past time: they were seeking.' },
      { prompt: 'Is cognominabatur active or passive in form?', answer: 'It is passive in form: he was being called.' },
    ],
  },
  {
    slug: 'luke-more6-22-7',
    title: 'Preparing the Passover',
    aim: 'Follow the instructions for preparing the meal and learn the future endings -et and -mini.',
    practices: ['Say occurret and sequimini aloud.', 'Point out the two commands in verse 10.'],
    passage: { reference: 'Luke 22:7–13', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future and command', body: 'Occurret and ostendet look ahead: a man will meet you, he will show you. Sequimini and dicetis direct the disciples. The ending -mini is a plural command; -etis and -et point to what will happen. Allen and Greenough treats these as future and imperative forms.' },
    ],
    steps: [
      {
        title: 'Looking ahead',
        body: 'The endings -et and -etis sit on the future stem and announce what is coming.',
        lines: [
          { form: 'occurret', sound: 'oh-KOOR-reht', gloss: 'he will meet', note: 'from occurro' },
          { form: 'ostendet', sound: 'ohs-TEHN-deht', gloss: 'he will show' },
          { form: 'dicetis', sound: 'dee-CHEH-tees', gloss: 'you will say', note: 'soft c before e is ch' },
        ],
      },
      {
        title: 'A plural command',
        body: 'Sequimini tells the whole group to follow. The ending -mini marks a command to more than one person.',
        lines: [
          { form: 'sequimini', sound: 'seh-KWEE-mee-nee', gloss: 'follow', note: 'a command to several' },
          { form: 'Euntes autem invenerunt', sound: 'eh-OON-tehs OW-tehm een-VEH-neh-roont', gloss: 'but going they found', note: 'autem marks a contrast: but, however' },
        ],
      },
    ],
    checks: [
      { prompt: 'What time does occurret point to?', answer: 'Future time: he will meet.' },
      { prompt: 'How many people does sequimini address?', answer: 'More than one; it is a plural command.' },
    ],
  },
  {
    slug: 'luke-more6-22-14',
    title: 'Jesus sits at table with the twelve',
    aim: 'Hear the words at the table and notice the emphatic repetition Desiderio desideravi.',
    practices: ['Say Desiderio desideravi aloud.', 'Find the two verbs of eating and drinking in verses 16 and 18.'],
    passage: { reference: 'Luke 22:14–18', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Emphasis by repetition', body: 'Desiderio desideravi places a noun and its verb side by side: with desire I have desired. Latin uses this doubling for emphasis, not for two separate actions. The gloss is simply I have greatly desired.' },
    ],
    steps: [
      {
        title: 'The doubled phrase',
        body: 'Read the two words as one strong statement.',
        lines: [
          { form: 'Desiderio desideravi', sound: 'deh-see-DEH-ree-oh deh-see-deh-RAH-vee', gloss: 'I have greatly desired', note: 'noun and verb together for emphasis' },
        ],
      },
      {
        title: 'Eating and drinking',
        body: 'Manducare and bibere name the actions of the meal.',
        lines: [
          { form: 'manducare', sound: 'mahn-doo-KAH-reh', gloss: 'to eat' },
          { form: 'bibam', sound: 'BEE-bahm', gloss: 'I shall drink' },
          { form: 'Dico enim vobis', sound: 'DEE-koh EH-neem VOH-bees', gloss: 'for I say to you', note: 'enim gives the reason: for' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does Latin say Desiderio desideravi?', answer: 'The doubling adds emphasis: I have greatly desired.' },
      { prompt: 'What does bibam mean?', answer: 'I shall drink.' },
    ],
  },
  {
    slug: 'luke-more6-22-19',
    title: 'The bread and the cup',
    aim: 'Read the words over the bread and cup and meet the passive form datur and fundetur.',
    practices: ['Say datur and fundetur aloud.', 'Note the command facite.'],
    passage: { reference: 'Luke 22:19–20', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive endings -tur', body: 'Datur and fundetur carry the ending -tur, which marks a passive: it is given, it will be poured out. The Latin here is the Vulgate\'s own wording, a translation rather than the original text. Lewis and Short lists fundo with the sense of pouring out.' },
    ],
    steps: [
      {
        title: 'What is done to the bread and cup',
        body: 'The -tur ending shows the subject receiving the action.',
        lines: [
          { form: 'datur', sound: 'DAH-toor', gloss: 'it is given' },
          { form: 'fundetur', sound: 'foon-DEH-toor', gloss: 'it will be poured out' },
        ],
      },
      {
        title: 'A command to the group',
        body: 'Facite tells those present to do this.',
        lines: [
          { form: 'facite', sound: 'FAH-chee-teh', gloss: 'do', note: 'soft c before i is ch' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -tur show in datur?', answer: 'That the subject receives the action: it is given.' },
      { prompt: 'Is facite a statement or a command?', answer: 'It is a command to more than one person: do.' },
    ],
  },
  {
    slug: 'luke-more6-22-21',
    title: 'The hand at the table',
    aim: 'Read the clause about the betrayer\'s hand and notice how Latin links a participle to its noun.',
    practices: ['Say the phrase for the betraying hand aloud.', 'Point out the word that names the table.'],
    passage: { reference: 'Luke 22:21–23', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A participle that names the doer', body: 'In manus tradentis me the form tradentis is a participle used as a noun: it names the person who hands over. Latin often lets such a form stand where English needs a clause. The Vulgate here is a Latin rendering, not the original wording of Luke.' },
    ],
    steps: [
      {
        title: 'The betraying hand',
        body: 'The noun manus is joined to the participle form tradentis, which describes whose hand it is.',
        lines: [
          { form: 'manus tradentis me', sound: 'MAH-noos trah-DEN-tees meh', gloss: 'the hand of the one handing me over', note: 'tradentis is a participle form used here as a noun.' },
        ],
      },
      {
        title: 'At the table',
        body: 'The last words place the speaker and the betrayer together.',
        lines: [
          { form: 'mecum est in mensa', sound: 'MEH-koom est in MEN-sah', gloss: 'is with me at the table', note: 'mecum is me plus cum, written as one word.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tradentis name in this phrase?', answer: 'It names the person who hands over, used as a noun.' },
      { prompt: 'What does mecum mean?', answer: 'With me.' },
    ],
  },
  {
    slug: 'luke-more6-22-24',
    title: 'Greatness turned around',
    aim: 'See how Latin compares ranks with major and minor and how a wish is expressed with fiat.',
    practices: ['Say the phrase about the greater and the lesser.', 'Find the form fiat and give its gloss.'],
    passage: { reference: 'Luke 22:24–27', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Comparing rank', body: 'The forms major and minor state greater and lesser rank. In this scene they are set against each other: the one who is greater is told to become like the lesser. The Latin is Luke\'s account in the Vulgate, not a combined telling.' },
    ],
    steps: [
      {
        title: 'Greater and lesser',
        body: 'Two compared forms are placed side by side to make the reversal clear.',
        lines: [
          { form: 'qui major est in vobis, fiat sicut minor', sound: 'kwee MAH-yor est in VOH-bees FEE-aht see-koot MEE-nor', gloss: 'the one who is greater among you, let him become like the lesser', note: 'fiat expresses a wish or command: let him become.' },
        ],
      },
      {
        title: 'The one who serves',
        body: 'The second half repeats the pattern with a word for the servant.',
        lines: [
          { form: 'Vos autem non sic: sed qui major est in vobis, fiat sicut minor', sound: 'vohs OW-tem non seek sed kwee MAH-yor est in VOH-bees FEE-aht see-koot MEE-nor', gloss: 'but you are not so: rather the one who is greater among you, let him become like the lesser', note: 'autem is a mild contrast word: but, however.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do major and minor express here?', answer: 'Greater and lesser rank.' },
      { prompt: 'What kind of statement is fiat?', answer: 'A wish or command: let him become.' },
    ],
  },
  {
    slug: 'luke-more6-22-28',
    title: 'Remaining with me',
    aim: 'Notice a perfect form that describes continued loyalty and a purpose clause with ut.',
    practices: ['Say the phrase about remaining with me.', 'Point out the word ut and its verb.'],
    passage: { reference: 'Luke 22:28–30', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A completed past that still stands', body: 'The form permansistis is a perfect, naming what the disciples have done and still hold to. Latin uses this tense for a past action viewed as settled. The wording is the Vulgate\'s Latin for this scene.' },
    ],
    steps: [
      {
        title: 'You who remained',
        body: 'The relative clause identifies the disciples by what they have done.',
        lines: [
          { form: 'vos autem estis, qui permansistis mecum', sound: 'vohs OW-tem EHS-tees kwee per-mahn-SEES-tees MEH-koom', gloss: 'but you are the ones who have remained with me', note: 'autem is a mild contrast word: but, however.' },
        ],
      },
      {
        title: 'A purpose with ut',
        body: 'The purpose of the kingdom is given with ut and a verb.',
        lines: [
          { form: 'ut edatis et bibatis', sound: 'oot eh-DAH-tees et bee-BAH-tees', gloss: 'so that you may eat and drink', note: 'ut introduces the purpose.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is permansistis and what does it stress?', answer: 'It is a perfect, stressing a settled past loyalty.' },
      { prompt: 'What does ut introduce in ut edatis?', answer: 'A purpose: so that you may eat.' },
    ],
  },
  {
    slug: 'luke-more6-22-31',
    title: 'Asked for you',
    aim: 'Read the prayer for one disciple and the command that follows.',
    practices: ['Say the phrase about praying for you.', 'Find the command confirma and give its gloss.'],
    passage: { reference: 'Luke 22:31–34', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Praying on behalf of another', body: 'The form rogavi is a past tense of asking or praying, and pro te names the one on whose behalf it is done. Latin uses pro with a pronoun to mark the person benefited. This is the Vulgate\'s Latin for Luke\'s own account.' },
    ],
    steps: [
      {
        title: 'I have asked for you',
        body: 'The verb of asking is joined to pro te, naming the one prayed for.',
        lines: [
          { form: 'ego autem rogavi pro te', sound: 'EH-goh OW-tem roh-GAH-vee proh teh', gloss: 'but I have asked on your behalf', note: 'pro with a pronoun marks the person benefited.' },
        ],
      },
      {
        title: 'Strengthen the brothers',
        body: 'A command follows the prayer, addressed to the same disciple.',
        lines: [
          { form: 'confirma fratres tuos', sound: 'kon-FEER-mah FRAH-tres TOO-ohs', gloss: 'strengthen your brothers', note: 'confirma is a command form.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does pro te mark in this sentence?', answer: 'The person on whose behalf the asking is done.' },
      { prompt: 'What kind of form is confirma?', answer: 'A command: strengthen.' },
    ],
  },
  {
    slug: 'luke-more6-22-35',
    title: 'Asking a question with numquid',
    aim: 'Recognise numquid as a way of asking a question that expects the answer no.',
    practices: ['Read the question in 22:35 aloud and note where numquid stands.', 'Find the short answer the disciples give in 22:36.'],
    passage: { reference: 'Luke 22:35–38', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A question that leans toward no', body: 'In 22:35 the question opens with numquid. This little word signals that the speaker expects a negative answer, so the sense is close to \'surely nothing was lacking, was it?\' The disciples answer Nihil, \'nothing\', which fits that expectation. Bennett treats numquid among the particles that introduce such questions.' },
    ],
    steps: [
      {
        title: 'The opening word',
        body: 'Numquid comes first in the sentence and colours the whole question.',
        lines: [
          { form: 'numquid aliquid defuit vobis', sound: 'NOOM-kweed AH-lee-kwid DEH-foo-it VOH-bees', gloss: 'was anything lacking to you?', note: 'numquid expects the answer no; defuit is \'was lacking\'.' },
        ],
      },
      {
        title: 'The answer given',
        body: 'The reply in the next verse confirms the negative leaning.',
        lines: [
          { form: 'Nihil', sound: 'NEE-heel', gloss: 'nothing' },
          { form: 'At illi dixerunt', sound: 'at EEL-lee DEEK-seh-roont', gloss: 'but they said', note: 'at marks a turn in the exchange.' },
        ],
      },
      {
        title: 'The reason given',
        body: 'In 22:37 Jesus gives the reason for his words with enim.',
        lines: [
          { form: 'Dico enim vobis', sound: 'DEE-koh EH-neem VOH-bees', gloss: 'for I say to you', note: 'enim is \'for\' and gives the reason.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What answer does a question with numquid expect?', answer: 'It expects the answer no.' },
      { prompt: 'How do the disciples answer the question about lacking anything?', answer: 'They say Nihil, \'nothing\'.' },
    ],
  },
  {
    slug: 'luke-more6-22-39',
    title: 'Purpose with ne and a verb',
    aim: 'See how ne plus a verb states what is to be avoided.',
    practices: ['Read the command in 22:40 and locate ne.', 'Note the verb that follows ne and its ending.'],
    passage: { reference: 'Luke 22:39–42', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne marking what should not happen', body: 'In 22:40 the instruction is Orate ne intretis in tentationem. The word ne introduces the outcome the disciples are to pray against. The verb intretis is second person plural, so the sense is \'pray that you do not enter\'. Allen and Greenough describe ne as the particle used to express a negative wish or purpose.' },
    ],
    steps: [
      {
        title: 'The command and its limit',
        body: 'Orate is the command; ne marks what is to be avoided.',
        lines: [
          { form: 'Orate ne intretis in tentationem', sound: 'oh-RAH-teh neh in-TREH-tees een ten-tah-tsee-OH-nem', gloss: 'pray that you do not enter into temptation', note: 'intretis is second person plural.' },
        ],
      },
      {
        title: 'The disciples follow',
        body: 'In 22:39 the text notes that the disciples followed him, using autem.',
        lines: [
          { form: 'Secuti sunt autem illum et discipuli', sound: 'seh-KOO-tee soont OW-tem EEL-loom et dee-SHEE-poo-lee', gloss: 'and the disciples also followed him', note: 'autem is \'also\' or \'moreover\' here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ne introduce in this command?', answer: 'It introduces the outcome to be prayed against, \'that you do not enter\'.' },
      { prompt: 'What person is the verb intretis?', answer: 'It is second person plural.' },
    ],
  },
  {
    slug: 'luke-more6-22-43',
    title: 'Describing a continuing action',
    aim: 'Notice a present participle used to describe what was going on.',
    practices: ['Read 22:43 and find the word ending in -ans.', 'Compare it with the main verb orabat.'],
    passage: { reference: 'Luke 22:43–46', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An action running alongside', body: 'In 22:43 the text says apparuit autem illi angelus de cælo, confortans eum. The word confortans is a participle describing the angel as he appears; it names an action going on at the same time as the main verb. Bennett explains that such a participle often answers the question \'doing what?\' about the main clause.' },
    ],
    steps: [
      {
        title: 'The angel and his action',
        body: 'The main verb tells what happened; the participle tells what the angel was doing.',
        lines: [
          { form: 'angelus de cælo, confortans eum', sound: 'AHN-jeh-loos deh CHEH-loh kon-for-TAHNS EH-oom', gloss: 'an angel from heaven, strengthening him', note: 'confortans is a participle, not a finite verb.' },
        ],
      },
      {
        title: 'A second participle',
        body: 'The next verse uses another participle in the same way.',
        lines: [
          { form: 'sicut guttæ sanguinis decurrentis in terram', sound: 'SEE-koot GOOT-teh SAHN-gwee-nees deh-koor-REN-tees een TEHR-rahm', gloss: 'like drops of blood running down onto the earth', note: 'decurrentis describes the blood.' },
        ],
      },
      {
        title: 'The angel appears',
        body: 'The main clause includes autem, which marks a new development.',
        lines: [
          { form: 'Apparuit autem illi angelus de cælo', sound: 'AHP-pah-roo-eet OW-tem EEL-lee AHN-jeh-loos deh CHEH-loh', gloss: 'but an angel from heaven appeared to him', note: 'autem is \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle confortans tell us?', answer: 'It tells what the angel was doing, strengthening him.' },
      { prompt: 'Is confortans the main verb of the sentence?', answer: 'No, the main verb is apparuit; confortans is a participle.' },
    ],
  },
  {
    slug: 'luke-more6-22-47',
    title: 'Asking with a purpose clause',
    aim: 'See a subjunctive used after ut to express purpose.',
    practices: ['Read 22:47 and find ut with the verb after it.', 'Note who is coming and what he intends to do.'],
    passage: { reference: 'Luke 22:47–53', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the subjunctive of purpose', body: 'In 22:47 the text reads appropinquavit Jesu ut oscularetur eum. Here ut introduces the purpose of drawing near, and the verb oscularetur is a form of the imperfect subjunctive. The sense is \'he came near to Jesus in order to kiss him\'. Lewis and Short list this use of ut with the subjunctive to express purpose.' },
    ],
    steps: [
      {
        title: 'Drawing near for a reason',
        body: 'The main verb states the approach; ut gives the aim.',
        lines: [
          { form: 'appropinquavit Jesu ut oscularetur eum', sound: 'ah-pro-PEEN-kwah-veet YEH-soo oot os-koo-LAH-reh-toor EH-oom', gloss: 'he came near to Jesus in order to kiss him', note: 'ut oscularetur expresses purpose.' },
        ],
      },
      {
        title: 'The question that follows',
        body: 'The next verse names the act directly.',
        lines: [
          { form: 'osculo Filium hominis tradis', sound: 'OS-koo-loh FEE-lee-oom HOH-mee-nees TRAH-dees', gloss: 'do you betray the Son of man with a kiss?' },
        ],
      },
      {
        title: 'Jesus answers',
        body: 'In 22:48 the subject is marked with autem.',
        lines: [
          { form: 'Jesus autem dixit illi', sound: 'YEH-soos OW-tem DEE-keet EEL-lee', gloss: 'but Jesus said to him', note: 'autem is \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut oscularetur express in 22:47?', answer: 'It expresses the purpose, \'in order to kiss him\'.' },
      { prompt: 'What action does the main verb appropinquavit name?', answer: 'It names his drawing near to Jesus.' },
    ],
  },
  {
    slug: 'luke-more6-22-54',
    title: 'Peter follows from a distance',
    aim: 'Learn to read the scene of Peter\'s denial by noticing the Latin forms for \'with him\' and \'from a distance\'.',
    practices: ['Say the phrase \'a longe\' aloud and note its meaning.', 'Find the phrase \'cum illo\' and say what it means.'],
    passage: { reference: 'Luke 22:54–62', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two small phrases', body: 'The phrase \'a longe\' means \'from a distance\'. The phrase \'cum illo\' means \'with him\'. These are common in narrative.' },
    ],
    steps: [
      {
        title: 'Distance and company',
        body: 'Read the phrases in context.',
        lines: [
          { form: 'a longe', sound: 'ah LON-jeh', gloss: 'from a distance' },
          { form: 'cum illo', sound: 'koom EEL-loh', gloss: 'with him' },
        ],
      },
      {
        title: 'Peter\'s location',
        body: 'See where Peter is.',
        lines: [
          { form: 'erat Petrus in medio eorum', sound: 'EH-rat PEH-troos in MEH-dee-oh EH-oh-room', gloss: 'Peter was in the middle of them' },
        ],
      },
      {
        title: 'The arrest',
        body: 'The scene opens with \'autem\', a common connector meaning \'but\' or \'now\'.',
        lines: [
          { form: 'Comprehendentes autem eum', sound: 'kom-preh-hen-DEN-tehs OW-tem EH-oom', gloss: 'but having seized him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does \'a longe\' mean?', answer: 'It means \'from a distance\'.' },
      { prompt: 'What does \'cum illo\' mean?', answer: 'It means \'with him\'.' },
    ],
  },
  {
    slug: 'luke-more6-22-63',
    title: 'Mockery and a question',
    aim: 'Notice how the Latin uses present and future forms in the mocking and the trial.',
    practices: ['Say \'prophetiza\' and give its meaning.', 'Find \'non credetis\' and say what it means.'],
    passage: { reference: 'Luke 22:63–71', href: '/word/read?book=Luke&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present and future', body: 'The form \'prophetiza\' is a present imperative, \'prophesy\'. The form \'credetis\' is future, \'you will believe\'. The difference in ending shows the change in time.' },
    ],
    steps: [
      {
        title: 'Commands and predictions',
        body: 'See the forms in the text.',
        lines: [
          { form: 'prophetiza', sound: 'pro-feh-TEE-dzah', gloss: 'prophesy' },
          { form: 'non credetis', sound: 'non kreh-DEH-tees', gloss: 'you will not believe' },
        ],
      },
      {
        title: 'The question',
        body: 'The leaders ask a direct question.',
        lines: [
          { form: 'tu es Christus', sound: 'too es KREE-stoos', gloss: 'are you the Christ' },
        ],
      },
      {
        title: 'Connectors',
        body: 'The passage uses \'autem\' and \'enim\' to connect clauses.',
        lines: [
          { form: 'si autem et interrogavero', sound: 'see OW-tem et in-ter-roh-GAH-veh-roh', gloss: 'but if I also question' },
          { form: 'ipsi enim audivimus', sound: 'EEP-see EH-neem ow-DEE-vee-moos', gloss: 'for we ourselves have heard' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does \'prophetiza\' mean?', answer: 'It means \'prophesy\'.' },
      { prompt: 'What does \'non credetis\' mean?', answer: 'It means \'you will not believe\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-1',
    title: 'Accusations before Pilate',
    aim: 'Learn to recognize the present participle in the accusations.',
    practices: ['Say \'subvertentem\' and give its meaning.', 'Find \'dicentem\' and say what it means.'],
    passage: { reference: 'Luke 23:1–5', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The -ns, -nt- forms', body: 'Forms like \'subvertentem\' and \'dicentem\' are present participles. They describe an ongoing action. Here they are used in accusations.' },
    ],
    steps: [
      {
        title: 'Participle in action',
        body: 'See the participles in the text.',
        lines: [
          { form: 'subvertentem', sound: 'soob-ver-TEN-tem', gloss: 'subverting' },
          { form: 'dicentem', sound: 'dee-CHEN-tem', gloss: 'saying' },
        ],
      },
      {
        title: 'Pilate\'s question',
        body: 'Pilate asks a direct question.',
        lines: [
          { form: 'tu es rex Judæorum', sound: 'too es reks yoo-DEH-oh-room', gloss: 'are you the king of the Jews' },
        ],
      },
      {
        title: 'The accusation begins',
        body: 'The narrator introduces the accusation with \'autem\'.',
        lines: [
          { form: 'Cœperunt autem illum accusare', sound: 'CHEH-peh-roont OW-tem EEL-loom ah-koo-SAH-reh', gloss: 'but they began to accuse him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does \'subvertentem\' mean?', answer: 'It means \'subverting\'.' },
      { prompt: 'What does \'dicentem\' mean?', answer: 'It means \'saying\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-6',
    title: 'Herod questions Jesus',
    aim: 'Notice how the Latin uses the imperfect tense to describe ongoing actions.',
    practices: ['Say \'interrogabat\' and give its meaning.', 'Find \'respondebat\' and say what it means.'],
    passage: { reference: 'Luke 23:6–12', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect tense', body: 'The form \'interrogabat\' means \'he was questioning\'. The form \'respondebat\' means \'he was answering\'. The imperfect tense shows ongoing or repeated action in the past.' },
    ],
    steps: [
      {
        title: 'Ongoing actions',
        body: 'See the imperfect forms in the text.',
        lines: [
          { form: 'interrogabat', sound: 'in-ter-roh-GAH-bat', gloss: 'he was questioning' },
          { form: 'respondebat', sound: 'res-pon-DEH-bat', gloss: 'he was answering' },
        ],
      },
      {
        title: 'Connectors',
        body: 'The passage uses \'autem\' and \'enim\' to connect clauses.',
        lines: [
          { form: 'Pilatus autem audiens Galilæam', sound: 'pee-LAH-toos OW-tem OW-dee-ens gah-lee-LEH-ahm', gloss: 'but Pilate, hearing Galilee' },
          { form: 'Erat enim cupiens', sound: 'EH-rat EH-neem koo-PEE-ens', gloss: 'for he was desiring' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does \'interrogabat\' mean?', answer: 'It means \'he was questioning\'.' },
      { prompt: 'What does \'respondebat\' mean?', answer: 'It means \'he was answering\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-13',
    title: 'Pilate speaks to the leaders and the people',
    aim: 'Read Pilate\'s address and learn how the Latin joins a participle to its noun.',
    practices: ['Say convocatis principibus aloud and name the two words it links.', 'Find the phrase ecce ego coram vobis and give its plain sense.'],
    passage: { reference: 'Luke 23:13–17', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A participle attached to a noun', body: 'In convocatis principibus sacerdotum the form convocatis agrees with principibus, so the leaders are the ones summoned. Latin often packs a whole clause into a participle plus its noun; Bennett calls this the ablative absolute when the pair stands apart from the main verb. Here the main verb is dixit, and the summoned leaders are the audience.' },
    ],
    steps: [
      {
        title: 'The summons',
        body: 'Pilate gathers the leaders before he speaks. The participle carries the action of gathering.',
        lines: [
          { form: 'convocatis principibus sacerdotum', sound: 'kon-vo-KAH-tees preen-CHEE-pees sah-ter-DOH-toom', gloss: 'the chief priests having been summoned', note: 'convocatis agrees with principibus.' },
          { form: 'Pilatus autem', sound: 'PEE-lah-toos OW-tem', gloss: 'but Pilate', note: 'autem marks a turn in the account.' },
        ],
      },
      {
        title: 'The charge',
        body: 'Pilate states what they brought and what he found.',
        lines: [
          { form: 'Obtulistis mihi hunc hominem', sound: 'ob-too-LEES-tees MEE-hee hook HOH-mee-nem', gloss: 'you brought this man to me' },
          { form: 'nullam causam inveni', sound: 'NOOL-lahm KOW-sahm in-VEH-nee', gloss: 'I found no cause' },
          { form: 'in homine isto', sound: 'in HOH-mee-neh EES-toh', gloss: 'in this man' },
        ],
      },
    ],
    checks: [
      { prompt: 'In convocatis principibus, which word does convocatis describe?', answer: 'It describes principibus, the leaders who were summoned.' },
      { prompt: 'What does Pilate say he found in the man?', answer: 'He says he found no cause, nullam causam.' },
    ],
  },
  {
    slug: 'luke-more6-23-18',
    title: 'The crowd demands release of Barabbas',
    aim: 'Read the crowd\'s shout and notice a command formed with tolle.',
    practices: ['Say Tolle hunc and give its force as a command.', 'Point to the reason Barabbas was in prison.'],
    passage: { reference: 'Luke 23:18–25', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A command in the singular', body: 'Tolle is a singular command form of the verb meaning to take away. The crowd addresses it as one voice, dicens, and follows it with dimitte, a second command. Latin imperatives like these carry no pronoun; the ending alone shows a command. Allen and Greenough treats such forms under the imperative mood.' },
    ],
    steps: [
      {
        title: 'The shout',
        body: 'The whole crowd cries out together and gives two commands.',
        lines: [
          { form: 'Exclamavit autem simul universa turba', sound: 'eks-klah-MAH-veet OW-tem SEE-mool oo-nee-VER-sah TOOR-bah', gloss: 'but the whole crowd cried out together' },
          { form: 'Tolle hunc', sound: 'TOHL-leh hook', gloss: 'take this man away', note: 'a singular command.' },
          { form: 'dimitte nobis Barabbam', sound: 'dee-MEET-teh NOH-bees bah-RAB-bahm', gloss: 'release Barabbas to us' },
        ],
      },
      {
        title: 'The prisoner',
        body: 'Luke names the reason this man was held.',
        lines: [
          { form: 'propter seditionem quamdam', sound: 'PROP-ter se-dee-tsee-OH-nem KVAHM-dahm', gloss: 'because of a certain riot' },
          { form: 'missus in carcerem', sound: 'MEES-soos in KAR-cheh-rem', gloss: 'sent into prison' },
          { form: 'Quid enim mali fecit iste', sound: 'kveed EH-neem MAH-lee FEH-cheet EES-teh', gloss: 'for what evil did this man do', note: 'enim gives the reason.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two commands does the crowd give?', answer: 'Tolle hunc, take this man away, and dimitte nobis Barabbam, release Barabbas to us.' },
      { prompt: 'Why was Barabbas in prison?', answer: 'Because of a riot in the city and a killing.' },
    ],
  },
  {
    slug: 'luke-more6-23-26',
    title: 'Women weep as Jesus is led out',
    aim: 'Read the scene on the way and learn the negative command nolite flere.',
    practices: ['Say nolite flere and give its sense.', 'Find the two groups Jesus names in his words.'],
    passage: { reference: 'Luke 23:26–31', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A command to stop', body: 'Nolite is a plural command form, and flere is an infinitive. Together they tell a group not to do something. Latin forms a negative command for a group with nolite plus the infinitive; Bennett sets this out among the imperative forms. Jesus turns and addresses the women with it.' },
    ],
    steps: [
      {
        title: 'On the way',
        body: 'A crowd follows, and the women mourn aloud.',
        lines: [
          { form: 'Sequebatur autem illum multa turba', sound: 'se-KVEH-bah-toor OW-tem EEL-loom MOOL-tah TOOR-bah', gloss: 'but a large crowd was following him' },
          { form: 'quæ plangebant et lamentabantur eum', sound: 'kveh plan-JEH-bahnt et lah-men-tah-BAHN-toor EH-oom', gloss: 'who were beating their breasts and mourning him' },
        ],
      },
      {
        title: 'The words to the women',
        body: 'Jesus turns and gives a negative command, then redirects their weeping.',
        lines: [
          { form: 'Conversus autem ad illas Jesus', sound: 'kon-VER-soos OW-tem ad EEL-lahs YEH-soos', gloss: 'but Jesus, turning to them' },
          { form: 'nolite flere super me', sound: 'NOH-lee-teh FLEH-reh SOO-per meh', gloss: 'do not weep over me', note: 'nolite with the infinitive forbids the action.' },
          { form: 'super vos ipsas flete', sound: 'SOO-per vohs EEP-sahs FLEH-teh', gloss: 'weep over yourselves' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nolite flere mean?', answer: 'It is a plural command meaning do not weep.' },
      { prompt: 'Over whom does Jesus tell the women to weep instead?', answer: 'Over themselves and over their children.' },
    ],
  },
  {
    slug: 'luke-more6-23-32',
    title: 'Two others led out and the prayer from the cross',
    aim: 'Read the crucifixion scene and notice the imperfect dicebat.',
    practices: ['Say dicebat and contrast it with dixit from earlier scenes.', 'Find the word that names the place.'],
    passage: { reference: 'Luke 23:32–34', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An action going on', body: 'Dicebat is an imperfect form, describing an action in progress rather than a single act. Where dixit reports one statement, dicebat presents Jesus speaking repeatedly or continuously. Allen and Greenough describes the imperfect as showing an action as ongoing in past time.' },
    ],
    steps: [
      {
        title: 'Led out',
        body: 'Two others are brought along with him.',
        lines: [
          { form: 'Ducebantur autem et alii duo nequam cum eo', sound: 'doo-cheh-BAHN-toor OW-tem et AH-lee-ee DOO-oh NEH-kvahm koom EH-oh', gloss: 'but two others, evildoers, were being led out with him' },
          { form: 'ut interficerentur', sound: 'oot in-ter-fee-cheh-REN-toor', gloss: 'so that they might be put to death' },
        ],
      },
      {
        title: 'At the place',
        body: 'They come to the place and crucify him there.',
        lines: [
          { form: 'in locum qui vocatur Calvariæ', sound: 'in LOH-koom kvee vo-KAH-toor kal-VAH-ree-eh', gloss: 'to the place that is called Calvary' },
          { form: 'unum a dextris, et alterum a sinistris', sound: 'OO-noom ah DEKS-trees, et AL-teh-room ah see-NEES-trees', gloss: 'one on the right, and the other on the left' },
        ],
      },
      {
        title: 'The prayer',
        body: 'Jesus speaks, and the imperfect shows speech that went on.',
        lines: [
          { form: 'Jesus autem dicebat', sound: 'YEH-soos OW-tem dee-CHEH-baht', gloss: 'but Jesus was saying', note: 'imperfect, an ongoing action.' },
          { form: 'Pater, dimitte illis', sound: 'PAH-ter, dee-MEET-teh EEL-lees', gloss: 'Father, forgive them' },
          { form: 'non enim sciunt quid faciunt', sound: 'nohn EH-neem SHEE-oont kveed FAH-chee-oont', gloss: 'for they do not know what they are doing', note: 'enim gives the reason.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperfect dicebat suggest about Jesus speaking?', answer: 'It presents his speaking as ongoing rather than as one finished statement.' },
      { prompt: 'What does Jesus ask the Father to do?', answer: 'He asks him to forgive them, since they do not know what they are doing.' },
    ],
  },
  {
    slug: 'luke-more6-23-35',
    title: 'The rulers mock and the title is written',
    aim: 'Read the mocking words at the cross and notice how a present command is formed with faciat and fac.',
    practices: ['Say the soft c of faciat and the hard c of dicentes aloud.', 'Match each form of facio to its person and number.'],
    passage: { reference: 'Luke 23:35–38', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Commands and wishes with facio', body: 'The crowd\'s taunt uses se salvum faciat, a present subjunctive: let him save himself. The soldiers use the imperative salvum te fac: save yourself. Latin marks a wish or an indirect command with the subjunctive, and a direct order with the imperative. The same verb, facio, appears in both shapes here.' },
    ],
    steps: [
      {
        title: 'The taunt of the rulers',
        body: 'Principes speak, and their words are reported with dicentes. The subjunctive faciat expresses what they urge him to do.',
        lines: [
          { form: 'et deridebant eum principes cum eis', sound: 'eht deh-ree-DEH-bahnt EH-oom preen-CHEE-pehs koom EH-ees', gloss: 'and the rulers with them were mocking him', note: 'deridebant is imperfect, an ongoing action.' },
          { form: 'se salvum faciat', sound: 'seh SAHL-woom FAH-chee-aht', gloss: 'let him save himself', note: 'faciat is present subjunctive; c before i sounds ch.' },
          { form: 'si hic est Christus Dei electus', sound: 'see eek ehst KREE-stoos DEH-ee eh-LEHK-toos', gloss: 'if this is the Christ, the chosen one of God' },
        ],
      },
      {
        title: 'The soldiers\' challenge',
        body: 'The soldiers offer sour wine and repeat the challenge, this time with a direct imperative.',
        lines: [
          { form: 'Illudebant autem ei et milites', sound: 'eel-loo-DEH-bahnt OW-tehm EH-ee eht MEE-lee-tehs', gloss: 'but the soldiers also were jeering at him', note: 'autem marks a contrast: but, moreover.' },
          { form: 'acetum offerentes ei', sound: 'ah-CHEH-toom ohf-feh-REHN-tehs EH-ee', gloss: 'offering him vinegar', note: 'acetum has soft c: ah-CHEH-toom.' },
          { form: 'salvum te fac', sound: 'SAHL-woom teh fahk', gloss: 'save yourself', note: 'fac is the singular imperative of facio.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference in form between faciat and fac?', answer: 'Faciat is present subjunctive, while fac is the singular imperative.' },
      { prompt: 'How is the c of dicentes pronounced?', answer: 'Soft, as ch, so dicentes begins DEE-chen-tehs.' },
    ],
  },
  {
    slug: 'luke-more6-23-39',
    title: 'One thief rebukes the other',
    aim: 'Read the exchange between the two criminals and learn the imperative memento with its object.',
    practices: ['Say memento mei and note the genitive object.', 'Distinguish quidem from vero in the same sentence.'],
    passage: { reference: 'Luke 23:39–43', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Memento and its object', body: 'The dying man says memento mei: remember me. Memento is an imperative in form, and it takes a genitive of the person remembered. Latin often uses this memory verb with the genitive rather than an accusative.' },
    ],
    steps: [
      {
        title: 'The rebuke',
        body: 'One criminal speaks against the other and asks whether he fears God.',
        lines: [
          { form: 'Unus autem de his, qui pendebant, latronibus', sound: 'OO-noos OW-tehm deh ees kwee PEHN-deh-bahnt lah-TROH-nee-boos', gloss: 'but one of the criminals who were hanging there' },
          { form: 'Neque tu times Deum', sound: 'NEH-kweh too TEE-mehs DEH-oom', gloss: 'do you not even fear God', note: 'times is second person singular present.' },
          { form: 'in eadem damnatione es', sound: 'een eh-EH-dehm dahm-nah-tsee-OH-neh ehs', gloss: 'you are in the same condemnation' },
        ],
      },
      {
        title: 'The request and the answer',
        body: 'The good criminal asks to be remembered; Jesus answers with a promise.',
        lines: [
          { form: 'Domine, memento mei', sound: 'DOH-mee-neh meh-MEHN-toh MEH-ee', gloss: 'Lord, remember me', note: 'mei is genitive after memento.' },
          { form: 'cum veneris in regnum tuum', sound: 'koom weh-NEH-rees een REH-nyoom TOO-oom', gloss: 'when you come into your kingdom', note: 'veneris is future perfect in form here.' },
          { form: 'hodie mecum eris in paradiso', sound: 'HOH-dee-eh MEH-koom EH-rees een pah-rah-DEE-soh', gloss: 'today you will be with me in paradise' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does mei have after memento?', answer: 'It is genitive, the person remembered.' },
      { prompt: 'What does quidem signal in Et nos quidem juste?', answer: 'It marks the first half of a contrast, here rendered indeed or on our part.' },
    ],
  },
  {
    slug: 'luke-more6-23-44',
    title: 'Darkness, the veil, and the centurion',
    aim: 'Read the signs at the death and learn how a passive verb is formed with est and a participle.',
    practices: ['Say scissum est and obscuratus est aloud.', 'Find the two passive forms built with est.'],
    passage: { reference: 'Luke 23:44–49', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive with est and a participle', body: 'Latin can report what happened to a thing by joining a participle to a form of sum. Tenebræ factæ sunt: darkness came about. Velum scissum est: the veil was torn. The participle agrees with its noun in gender and number, and est carries the tense.' },
    ],
    steps: [
      {
        title: 'The darkness and the torn veil',
        body: 'The scene names the hour and reports two events with participles and forms of sum.',
        lines: [
          { form: 'tenebræ factæ sunt', sound: 'teh-NEH-breh FAHK-teh soont', gloss: 'darkness came about', note: 'factæ agrees with tenebræ, feminine plural.' },
          { form: 'obscuratus est sol', sound: 'ohb-skoo-RAH-toos ehst sohl', gloss: 'the sun was darkened' },
          { form: 'velum templi scissum est medium', sound: 'WEH-loom TEHM-plee SHEES-soom ehst MEH-dee-oom', gloss: 'the veil of the temple was torn in the middle', note: 'sc before i sounds sh.' },
        ],
      },
      {
        title: 'The centurion\'s words',
        body: 'The centurion sees what happened and gives glory to God.',
        lines: [
          { form: 'Videns autem centurio quod factum fuerat', sound: 'WEE-dehns OW-tehm chen-TOO-ree-oh kwod FAHK-toom FWEH-raht', gloss: 'but the centurion, seeing what had happened', note: 'centurio has soft c: chen-TOO-ree-oh.' },
          { form: 'glorificavit Deum', sound: 'gloh-ree-fee-KAH-weet DEH-oom', gloss: 'he glorified God' },
          { form: 'Vere hic homo justus erat', sound: 'WEH-reh eek HOH-moh YOOS-toos EH-raht', gloss: 'truly this man was just' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is scissum est built?', answer: 'A participle scissum joined to est, giving a passive report of what was done to the veil.' },
      { prompt: 'What does factæ agree with in tenebræ factæ sunt?', answer: 'It agrees with tenebræ, feminine plural.' },
    ],
  },
  {
    slug: 'luke-more6-23-50',
    title: 'Joseph asks for the body',
    aim: 'Read the burial account and learn the perfect tense forms that report completed actions.',
    practices: ['Say petiit and posuit and note the double i sound.', 'List the perfect forms in the passage.'],
    passage: { reference: 'Luke 23:50–56', href: '/word/read?book=Luke&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect forms in the burial account', body: 'The account moves by completed actions: petiit, involvit, posuit, viderunt, paraverunt. These are perfect forms, reporting what was done. Some add -vi- or -u- before the ending, and petiit contracts the stem. Read each as a finished act in the story.' },
    ],
    steps: [
      {
        title: 'The request and the burial',
        body: 'Joseph approaches Pilate, asks for the body, and lays it in a tomb.',
        lines: [
          { form: 'hic accessit ad Pilatum et petiit corpus Jesu', sound: 'eek ahk-TCHEH-sseet ahd pee-LAH-toom eht PEH-tsee-eet KOHR-poos YEH-soo', gloss: 'he went to Pilate and asked for the body of Jesus', note: 'petiit is perfect; the two i sounds are separate.' },
          { form: 'depositum involvit sindone', sound: 'deh-POH-see-toom een-WOHL-weet SEEN-doh-neh', gloss: 'he wrapped the body in a linen cloth' },
          { form: 'posuit eum in monumento exciso', sound: 'POH-soo-eet EH-oom een moh-noo-MEHN-toh ehk-CHEE-soh', gloss: 'he placed him in a tomb cut in rock' },
        ],
      },
      {
        title: 'The women and the sabbath',
        body: 'The women who had come from Galilee see the tomb and then rest on the sabbath.',
        lines: [
          { form: 'Subsecutæ autem mulieres', sound: 'soob-seh-KOO-teh OW-tehm moo-LEEH-eh-rehs', gloss: 'but the women who had followed' },
          { form: 'viderunt monumentum', sound: 'wee-DEH-roont moh-noo-MEHN-toom', gloss: 'they saw the tomb', note: 'viderunt is perfect.' },
          { form: 'sabbato quidem siluerunt secundum mandatum', sound: 'SAHB-bah-toh KWEE-dehm see-loo-EH-roont seh-KOON-doom mahn-DAH-toom', gloss: 'on the sabbath indeed they rested, according to the commandment' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are petiit and posuit?', answer: 'They are perfect, reporting completed actions.' },
      { prompt: 'Why are the two i sounds of petiit pronounced separately?', answer: 'The form is pe-ti-it, three syllables, with each i sounded.' },
    ],
  },
  {
    slug: 'luke-more6-24-1',
    title: 'Women at the tomb',
    aim: 'Recognize the perfect passive participle and its use in a phrase.',
    practices: ['Find the participle in the verse and say what it describes.', 'Explain how the participle is formed.'],
    passage: { reference: 'Luke 24:1–8', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive participle', body: 'The perfect passive participle is formed from the supine stem plus -us, -a, -um. It is declined like an adjective and agrees with its noun in gender, number, and case. In the verse, revolutum modifies lapidem and means \'rolled away\'.' },
    ],
    steps: [
      {
        title: 'Identify the participle',
        body: 'In the phrase lapidem revolutum, the participle revolutum agrees with lapidem.',
        lines: [
          { form: 'lapidem revolutum', sound: 'LAH-pee-dem reh-woh-LOO-toom', gloss: 'the stone rolled away', note: 'revolutum is a perfect passive participle.' },
        ],
      },
      {
        title: 'Form of the participle',
        body: 'The participle revolutum is accusative singular masculine, matching lapidem.',
        lines: [
          { form: 'revolutum', sound: 'reh-woh-LOO-toom', gloss: 'rolled away', note: 'From revolvo, supine stem revolut-.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The verse begins with Una autem sabbati. The word autem is a common connective.',
        lines: [
          { form: 'Una autem sabbati', sound: 'OO-nah OW-tehm SAHB-bah-tee', gloss: 'but on the first day of the week', note: 'autem here is best rendered \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle revolutum modify?', answer: 'It modifies lapidem, meaning \'the stone rolled away\'.' },
      { prompt: 'How is the perfect passive participle formed?', answer: 'From the supine stem plus -us, -a, -um, as in revolutum.' },
    ],
  },
  {
    slug: 'luke-more6-24-9',
    title: 'Report to the eleven',
    aim: 'Notice the passive infinitive and its use with a verb of perception.',
    practices: ['Find the passive infinitive in the verse.', 'Explain how the passive infinitive is formed.'],
    passage: { reference: 'Luke 24:9–12', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive infinitive', body: 'The passive infinitive is formed from the passive stem plus -i, as in videri. It is used with verbs of perception, as in visa sunt ... verba ista, meaning \'these words seemed\'.' },
    ],
    steps: [
      {
        title: 'Identify the passive infinitive',
        body: 'In the clause visa sunt ... verba ista, the infinitive is omitted but implied; the passive form visa sunt means \'seemed\'.',
        lines: [
          { form: 'visa sunt', sound: 'WEE-sah soont', gloss: 'seemed', note: 'Passive of video, used impersonally with verba ista.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The verse begins Erat autem Maria Magdalene. The word autem is a common connective.',
        lines: [
          { form: 'Erat autem Maria Magdalene', sound: 'EH-raht OW-tehm mah-REE-ah mahg-dah-LEH-neh', gloss: 'but there was Mary Magdalene', note: 'autem here is best rendered \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does visa sunt mean in this context?', answer: 'It means \'seemed\' or \'appeared\'.' },
      { prompt: 'How is the passive infinitive formed?', answer: 'From the passive stem plus -i, as in videri.' },
    ],
  },
  {
    slug: 'luke-more6-24-13',
    title: 'On the road to Emmaus',
    aim: 'Recognize the imperfect passive and its use in a narrative.',
    practices: ['Find the imperfect passive verb in the verse.', 'Explain how the imperfect passive is formed.'],
    passage: { reference: 'Luke 24:13–18', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect passive', body: 'The imperfect passive is formed from the present stem plus -ba- and the passive endings. In the verse, tenebantur means \'were being held\' or \'were kept\'.' },
    ],
    steps: [
      {
        title: 'Identify the imperfect passive',
        body: 'In oculi autem illorum tenebantur, the verb tenebantur is imperfect passive.',
        lines: [
          { form: 'tenebantur', sound: 'teh-neh-BAHN-toor', gloss: 'were being held', note: 'Imperfect passive of teneo.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The verse begins oculi autem illorum tenebantur. The word autem is a common connective.',
        lines: [
          { form: 'oculi autem illorum', sound: 'OH-koo-lee OW-tehm EEL-loh-room', gloss: 'but their eyes', note: 'autem here is best rendered \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tenebantur mean?', answer: 'It means \'were being held\' or \'were kept\'.' },
      { prompt: 'How is the imperfect passive formed?', answer: 'From the present stem plus -ba- and the passive endings.' },
    ],
  },
  {
    slug: 'luke-more6-24-19',
    title: 'Jesus the prophet',
    aim: 'Notice the future active participle and its use in a clause.',
    practices: ['Find the future active participle in the verse.', 'Explain how the future active participle is formed.'],
    passage: { reference: 'Luke 24:19–24', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future active participle', body: 'The future active participle is formed from the supine stem plus -urus, -a, -um. It is declined like an adjective and agrees with its noun in gender, number, and case. In the verse, redempturus modifies ipse and means \'about to redeem\'.' },
    ],
    steps: [
      {
        title: 'Identify the future active participle',
        body: 'In sperabamus quia ipse esset redempturus, the participle redempturus agrees with ipse.',
        lines: [
          { form: 'redempturus', sound: 'reh-dehm-TOO-roos', gloss: 'about to redeem', note: 'Future active participle of redimo.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The verse contains nos autem sperabamus. The word autem is a common connective.',
        lines: [
          { form: 'nos autem sperabamus', sound: 'nohs OW-tehm speh-rah-BAH-moos', gloss: 'but we were hoping', note: 'autem here is best rendered \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does redempturus mean?', answer: 'It means \'about to redeem\'.' },
      { prompt: 'How is the future active participle formed?', answer: 'From the supine stem plus -urus, -a, -um.' },
    ],
  },
  {
    slug: 'luke-more6-24-25',
    title: 'Christ opens the scriptures',
    aim: 'Learn to read the accusative with an infinitive after a verb of speaking or thinking.',
    practices: ['Say the phrase \'oportuit pati Christum\' aloud, stressing the first syllable of \'oportuit\'.', 'Find the accusative \'Christum\' and its infinitive \'pati\' in verse 26.'],
    passage: { reference: 'Luke 24:25–29', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Accusative with infinitive', body: 'After verbs of saying, thinking, or perceiving, Latin often uses an accusative noun plus an infinitive to express what is said or thought. Here \'oportuit pati Christum\' means \'it was necessary that Christ suffer\'. The accusative \'Christum\' is the subject of the infinitive \'pati\'. Allen and Greenough describes this construction.' },
    ],
    steps: [
      {
        title: 'Identify the pair',
        body: 'In verse 26, \'oportuit pati Christum\' has the infinitive \'pati\' and the accusative \'Christum\' as its subject.',
        lines: [
          { form: 'oportuit pati Christum', sound: 'oh-POR-too-it PAH-tee KREE-stoom', gloss: 'it was necessary that Christ suffer' },
        ],
      },
      {
        title: 'See the same pattern',
        body: 'In verse 25, \'tardi corde ad credendum\' uses a gerund, not an infinitive, but the idea of being slow to believe is similar.',
        lines: [
          { form: 'tardi corde ad credendum', sound: 'TAR-dee KOR-deh ahd kreh-DEN-doom', gloss: 'slow of heart to believe' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is \'Christum\' in the phrase \'oportuit pati Christum\'?', answer: 'It is accusative, the subject of the infinitive \'pati\'.' },
      { prompt: 'Which word is the infinitive in \'oportuit pati Christum\'?', answer: 'The infinitive is \'pati\'.' },
    ],
  },
  {
    slug: 'luke-more6-24-30',
    title: 'The eyes of the disciples are opened',
    aim: 'Notice how a passive verb is formed and used in the account of the opened eyes.',
    practices: ['Say \'aperti sunt oculi eorum\' aloud, keeping the stress on \'PER\' in \'aperti\'.', 'Find the passive verb \'aperti sunt\' and its subject \'oculi\'.'],
    passage: { reference: 'Luke 24:30–32', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive voice', body: 'The passive voice shows the subject receiving the action. In \'aperti sunt oculi eorum\', the verb \'aperti sunt\' is passive: \'were opened\'. The subject \'oculi\' is plural, so the participle \'aperti\' is masculine plural. Bennett explains passive forms like this.' },
    ],
    steps: [
      {
        title: 'The passive verb',
        body: 'In verse 31, \'aperti sunt\' is a passive verb meaning \'were opened\'. Its subject is \'oculi\'.',
        lines: [
          { form: 'aperti sunt oculi eorum', sound: 'ah-PER-tee soont OH-koo-lee eh-OH-room', gloss: 'their eyes were opened' },
        ],
      },
      {
        title: 'Another passive',
        body: 'In verse 30, \'factum est\' is also passive: \'it happened\' or \'it was done\'.',
        lines: [
          { form: 'factum est', sound: 'FAHK-toom est', gloss: 'it happened' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of \'aperti sunt\' in verse 31?', answer: 'The subject is \'oculi\' (eyes).' },
      { prompt: 'Is \'factum est\' active or passive?', answer: 'It is passive in form.' },
    ],
  },
  {
    slug: 'luke-more6-24-33',
    title: 'The report from the tomb',
    aim: 'Learn to recognize a present participle used as a substantive.',
    practices: ['Say \'surgentes\' and \'dicentes\' aloud, noting the \'-es\' ending.', 'Find the participle \'surgentes\' and its main verb \'regressi sunt\'.'],
    passage: { reference: 'Luke 24:33–35', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle as a noun', body: 'A present participle can stand alone as a noun. In \'surgentes\' (rising) and \'dicentes\' (saying), the participles describe people doing the action. They are nominative plural, agreeing with the implied subject. Allen and Greenough treats participles used substantively.' },
    ],
    steps: [
      {
        title: 'Participles in action',
        body: 'In verse 33, \'surgentes\' and \'regressi sunt\' work together: \'rising, they returned\'.',
        lines: [
          { form: 'surgentes eadem hora regressi sunt', sound: 'soor-GEN-tes eh-AH-dem OH-rah reh-GRES-see soont', gloss: 'rising in the same hour they returned' },
        ],
      },
      {
        title: 'A participle with a verb',
        body: 'In verse 34, \'dicentes\' introduces what they were saying.',
        lines: [
          { form: 'dicentes', sound: 'dee-CHEN-tes', gloss: 'saying' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle \'surgentes\' describe?', answer: 'It describes the people who rose and returned.' },
      { prompt: 'What is the main verb in the clause with \'surgentes\'?', answer: 'The main verb is \'regressi sunt\'.' },
    ],
  },
  {
    slug: 'luke-more6-24-36',
    title: 'Jesus appears in the midst',
    aim: 'See how dum with a present verb sets the scene for a past main verb.',
    practices: ['Say \'dum autem hæc loquuntur\' aloud, giving \'autem\' its gloss \'however\'.', 'Name the verb of the dum clause and the main verb.'],
    passage: { reference: 'Luke 24:36–43', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'dum with the present', body: 'In \'dum autem hæc loquuntur, stetit Jesus\', loquuntur is a present indicative, third plural, \'they are saying\'. It is the finite verb of the dum clause, not a participle. dum with the present can set an action beside a past main verb; here the main verb is stetit, \'he stood\'. Bennett treats dum clauses of this kind.' },
    ],
    steps: [
      {
        title: 'The verb of the dum clause',
        body: '\'loquuntur\' is the finite verb of the dum clause, present indicative while \'stetit\' is perfect. The scene is set in the present and the main action follows in the past.',
        lines: [
          { form: 'dum autem hæc loquuntur, stetit Jesus', sound: 'doom OW-tem hehk loh-KWOON-toor STEH-teet YEH-soos', gloss: 'while however they are saying these things, Jesus stood' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The dum clause depends on the main clause, whose verb is \'stetit\', he stood.',
        lines: [
          { form: 'stetit Jesus', sound: 'STEH-teet YEH-soos', gloss: 'Jesus stood' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is \'loquuntur\' in verse 36?', answer: 'It is present indicative, third plural, the verb of the dum clause, not a participle.' },
      { prompt: 'Which word is the main verb in verse 36?', answer: 'The main verb is \'stetit\'.' },
    ],
  },
  {
    slug: 'luke-more6-24-44',
    title: 'The subject of the infinitive',
    aim: 'Tell an accusative subject after oportebat from a nominative subject with a passive infinitive.',
    practices: ['Find the infinitive and its subject in each phrase.', 'Say which case the subject takes and why.'],
    passage: { reference: 'Luke 24:44–49', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Subject of the infinitive', body: 'After oportebat, Latin puts the subject of the infinitive in the accusative: Christum pati, \'that Christ should suffer\'. With a passive infinitive, as in necesse est impleri omnia, the subject is nominative: omnia, \'all things\'. The infinitive carries the verbal idea, and the noun names who acts or is acted upon. Allen and Greenough treats this construction under infinitives.' },
    ],
    steps: [
      {
        title: 'The accusative subject',
        body: 'The subject of the infinitive stands in the accusative after oportebat.',
        lines: [
          { form: 'oportebat Christum pati', sound: 'oh-pohr-TEH-baht KREE-stoom PAH-tee', gloss: 'it was necessary that Christ suffer', note: 'Christum is the accusative subject of pati.' },
          { form: 'resurgere a mortuis tertia die', sound: 'reh-SOOR-jeh-reh ah MOHR-too-ees TEHR-tsee-ah DEE-eh', gloss: 'to rise from the dead on the third day', note: 'No subject is expressed with this infinitive.' },
        ],
      },
      {
        title: 'The nominative with a passive infinitive',
        body: 'With a passive infinitive the subject is nominative. The passage also turns with autem, which is glossed here.',
        lines: [
          { form: 'necesse est impleri omnia', sound: 'neh-CHEH-seh est eem-PLEH-ree OHM-nee-ah', gloss: 'it is necessary that all things be fulfilled', note: 'omnia is the nominative subject of the passive infinitive impleri.' },
          { form: 'Vos autem testes estis horum', sound: 'vohs OW-tehm TEHS-tees EHS-tees HOH-room', gloss: 'but you are witnesses of these things', note: 'autem is a mild contrast, rendered but or now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In necesse est impleri omnia, what case is omnia and why?', answer: 'It is nominative, the subject of the passive infinitive impleri.' },
      { prompt: 'In oportebat Christum pati, what case is Christum and why?', answer: 'Christum is accusative because it is the subject of the infinitive pati.' },
    ],
  },
  {
    slug: 'luke-more6-24-50',
    title: 'Hands raised in blessing',
    aim: 'Recognize a perfect passive participle and name the main verb it accompanies.',
    practices: ['Identify elevatis and the noun it agrees with.', 'Name the main verb of its sentence.'],
    passage: { reference: 'Luke 24:50–53', href: '/word/read?book=Luke&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive participle', body: 'elevatis is a perfect passive participle, ablative plural, agreeing with manibus: \'with his hands raised\'. It names a completed action that stands with the main verb, benedixit, \'he blessed\'. The participle phrase gives the circumstance; it is not the main verb. Bennett covers participle agreement.' },
    ],
    steps: [
      {
        title: 'The participle and its noun',
        body: 'The participle agrees with manibus in case, number, and gender, and the main verb of the sentence is benedixit.',
        lines: [
          { form: 'elevatis manibus suis benedixit eis', sound: 'EH-leh-vah-tees MAH-nee-boos SOO-ees beh-neh-DEEK-seet EH-ees', gloss: 'with his hands raised he blessed them', note: 'elevatis is a perfect passive participle, ablative plural, agreeing with manibus.' },
        ],
      },
      {
        title: 'The opening sentence',
        body: 'The scene opens with a separate sentence, and autem turns from what precedes.',
        lines: [
          { form: 'Eduxit autem eos foras in Bethaniam', sound: 'eh-DOOK-seet OW-tehm EH-ohs FOH-rahs een beh-TAH-nee-ahm', gloss: 'but he led them out as far as Bethany', note: 'autem is a mild contrast, rendered but or now.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is elevatis, and with what noun does it agree?', answer: 'It is a perfect passive participle, ablative plural, agreeing with manibus.' },
      { prompt: 'Which verb is the main verb of the sentence that contains elevatis?', answer: 'benedixit, he blessed.' },
    ],
  },
]
