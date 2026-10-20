import type { CourseLesson } from './types'

const john4 = '/word/read?book=John&chapter=4&translation=VUL'
const john5 = '/word/read?book=John&chapter=5&translation=VUL'

function leftHerJar(): CourseLesson {
  return {
    slug: 'left-her-jar',
    title: 'She left her jar',
    aim: 'Hear loquebatur as he was speaking, a past that was going on.',
    practices: ['loquebatur, he was speaking', 'Venite et videte, come and see'],
    passage: { reference: 'John 4:27–30', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'He was speaking',
        body: 'loquebatur is he was speaking. The talk was going on when the disciples returned. They were amazed that he was speaking with a woman. The sense is active.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The disciples came and were amazed that he was speaking with a woman. No one said, What are you seeking? or, Why are you speaking with her? Say the line.',
        lines: [
          { form: 'mirabantur quia cum muliere loquebatur', sound: 'mee-rah-BAHN-toor KWEE-ah koom moo-LEE-eh-reh loh-kweh-BAH-toor', gloss: 'they were amazed that he was speaking with a woman' },
        ],
      },
      {
        title: 'The words',
        body: 'She left her jar and went into the city. Come and see a man who told me everything I have done. hydriam is the jar, the object.',
        lines: [
          { form: 'Quid quæris?', sound: 'kweed KWEH-rees', gloss: 'What are you seeking?', note: 'æ is eh.' },
          { form: 'Quid loqueris cum ea?', sound: 'kweed LOH-kweh-rees koom EH-ah', gloss: 'Why are you speaking with her?' },
          { form: 'hydriam suam', sound: 'HEE-dree-ahm SOO-ahm', gloss: 'her jar' },
          { form: 'Venite, et videte hominem', sound: 'veh-NEE-teh, et vee-DEH-teh HOH-mee-nem', gloss: 'Come and see a man', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'Was speaking',
        body: 'loquor, which you have met, is I am speaking. loquebatur is he was speaking. The past was going on. cum muliere is with a woman.',
        lines: [
          { form: 'loquebatur', sound: 'loh-kweh-BAH-toor', gloss: 'he was speaking' },
          { form: 'cum muliere', sound: 'koom moo-LEE-eh-reh', gloss: 'with a woman' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They went out of the city and were coming to him. Say her invitation, then their coming.',
        lines: [
          { form: 'Venite, et videte hominem qui dixit mihi omnia quæcumque feci', sound: 'veh-NEE-teh, et vee-DEH-teh HOH-mee-nem kwee DEEK-seet MEE-hee OM-nee-ah kweh-KOOM-kweh FEH-chee', gloss: 'Come and see a man who told me everything I have done', note: 'c before i is ch.' },
          { form: 'numquid ipse est Christus?', sound: 'NOOM-kweed EEP-seh est KREE-stoos', gloss: 'can he be the Christ?', note: 'ch is k.', href: '/lexicon/L0021' },
          { form: 'Exierunt ergo de civitate et veniebant ad eum', sound: 'eks-ee-EH-roont ER-goh deh chee-vee-TAH-teh et veh-nee-EH-bahnt ahd EH-oom', gloss: 'They went out of the city and were coming to him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does loquebatur mean?', answer: 'He was speaking. The past was going on, and the sense is active.' },
      { prompt: 'What were the disciples amazed at?', answer: 'That he was speaking with a woman. cum muliere loquebatur.' },
      { prompt: 'What does Venite, et videte hominem mean?', answer: 'Come and see a man. A command to more than one.' },
    ],
  }
}

function myFood(): CourseLesson {
  return {
    slug: 'my-food',
    title: 'My food',
    aim: 'Hear est ut faciam as my food is that I do the will.',
    practices: ['Meus cibus est ut faciam, my food is that I do', 'est is the main verb'],
    passage: { reference: 'John 4:31–34', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'That I do the will',
        body: 'est is the main verb: is. ut faciam tells what the food is. My food is that I do the will of the one who sent me. faciam is inside that clause.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The disciples were asking him, Rabbi, eat. He says, I have food to eat which you do not know. Say his answer.',
        lines: [
          { form: 'Rabbi, manduca', sound: 'RAHB-bee, MAHN-doo-kah', gloss: 'Rabbi, eat' },
          { form: 'Ego cibum habeo manducare, quem vos nescitis', sound: 'EH-goh CHEE-boom HAH-beh-oh mahn-doo-KAH-reh, kwem vohs NEH-shee-tees', gloss: 'I have food to eat, which you do not know', note: 'c before i is ch. sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They ask one another whether someone has brought him something to eat. cibus is food.',
        lines: [
          { form: 'cibum', sound: 'CHEE-boom', gloss: 'food', note: 'The object.' },
          { form: 'manducare', sound: 'mahn-doo-KAH-reh', gloss: 'to eat' },
          { form: 'Numquid aliquis attulit ei manducare?', sound: 'NOOM-kweed AH-lee-kwees AHT-too-leet EH-ee mahn-doo-KAH-reh', gloss: 'Has someone brought him something to eat?' },
        ],
      },
      {
        title: 'That I do',
        body: 'Meus cibus est is my food is. ut faciam voluntatem tells what it is: that I do the will. est is the main verb. The second ut, ut perficiam, is that I may finish his work.',
        lines: [
          { form: 'Meus cibus est ut faciam voluntatem ejus qui misit me', sound: 'MEH-oos CHEE-boos est oot FAH-chee-ahm voh-loon-TAH-tem EH-yoos kwee MEE-seet meh', gloss: 'My food is that I do the will of him who sent me', note: 'c before i is ch.' },
          { form: 'ut perficiam opus ejus', sound: 'oot per-FEE-chee-ahm OH-poos EH-yoos', gloss: 'that I may finish his work' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line about the food. est carries the sentence. faciam tells what the food is.',
        lines: [
          { form: 'Meus cibus est ut faciam voluntatem ejus qui misit me', sound: 'MEH-oos CHEE-boos est oot FAH-chee-ahm voh-loon-TAH-tem EH-yoos kwee MEE-seet meh', gloss: 'My food is that I do the will of him who sent me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in Meus cibus est ut faciam?', answer: 'est. My food is. faciam tells what it is.' },
      { prompt: 'What does ut faciam voluntatem ejus qui misit me mean?', answer: 'That I do the will of him who sent me.' },
      { prompt: 'How do you say nescitis?', answer: 'NEH-shee-tees. sc before i is sh. You do not know.' },
    ],
  }
}

function theFieldsAreWhite(): CourseLesson {
  return {
    slug: 'the-fields-are-white',
    title: 'The fields are white',
    aim: 'Hear albæ as white, matching regiones.',
    practices: ['albæ sunt, they are white', 'albæ matches regiones'],
    passage: { reference: 'John 4:35–38', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'White already',
        body: 'regiones is regions, feminine plural. albæ is white, the same feminine plural. They are white already for harvest. In this is the true word: one sows, and another reaps. verbum here is that saying.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Lift up your eyes and see the regions, because they are white already for harvest. Say the command and the reason.',
        lines: [
          { form: 'levate oculos vestros, et videte regiones', sound: 'leh-VAH-teh OH-koo-lohs VEH-strohs, et vee-DEH-teh reh-jee-OH-nehs', gloss: 'lift up your eyes, and see the regions', note: 'g before i is j.' },
          { form: 'quia albæ sunt jam ad messem', sound: 'KWEE-ah AHL-beh soont yahm ahd MEHS-sem', gloss: 'because they are white already for harvest', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He who reaps receives a wage and gathers fruit for eternal life. The true word is that one sows and another reaps.',
        lines: [
          { form: 'qui metit, mercedem accipit', sound: 'kwee MEH-teet, MER-cheh-dem AHT-chee-peet', gloss: 'he who reaps receives a wage', note: 'c before e is ch. cc before i is t-ch. The stress of accipit is on the first syllable.' },
          { form: 'verbum verum', sound: 'VER-boom VEH-room', gloss: 'the true word', href: '/lexicon/L0001' },
          { form: 'alius est qui seminat, et alius est qui metit', sound: 'AH-lee-oos est kwee SEH-mee-naht, et AH-lee-oos est kwee MEH-teet', gloss: 'one is he who sows, and another is he who reaps' },
        ],
      },
      {
        title: 'They are white',
        body: 'albæ matches regiones. Both are feminine plural. sunt is they are. The regions are white.',
        lines: [
          { form: 'regiones', sound: 'reh-jee-OH-nehs', gloss: 'regions', note: 'Feminine plural.' },
          { form: 'albæ sunt', sound: 'AHL-beh soont', gloss: 'they are white', note: 'albæ matches regiones.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I sent you to reap what you have not worked for. Others have worked, and you have entered into their labor.',
        lines: [
          { form: 'quia albæ sunt jam ad messem', sound: 'KWEE-ah AHL-beh soont yahm ahd MEHS-sem', gloss: 'because they are white already for harvest' },
          { form: 'Ego misi vos metere quod vos non laborastis', sound: 'EH-goh MEE-see vohs MEH-teh-reh kwod vohs non lah-boh-RAHS-tees', gloss: 'I sent you to reap what you have not worked for' },
          { form: 'alii laboraverunt, et vos in labores eorum introistis', sound: 'AH-lee-ee lah-boh-RAH-veh-roont, et vohs in lah-BOH-rehs eh-OH-room in-troh-EE-stees', gloss: 'others have worked, and you have entered into their labor' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the word albæ, and not a masculine form?', answer: 'It matches regiones, regions, which is feminine plural.' },
      { prompt: 'What does albæ sunt jam ad messem mean?', answer: 'They are white already for harvest.' },
      { prompt: 'What is the verbum verum in this passage?', answer: 'One sows, and another reaps. alius est qui seminat, et alius est qui metit.' },
    ],
  }
}

function saviorOfTheWorld(): CourseLesson {
  return {
    slug: 'savior-of-the-world',
    title: 'The Savior of the world',
    aim: 'Hear maneret as that he might stay, and mansit as he stayed.',
    practices: ['ut ibi maneret, that he might stay', 'mansit ibi, he stayed there'],
    passage: { reference: 'John 4:39–42', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Might stay, and stayed',
        body: 'maneret is that he might stay, after they asked. mansit is he stayed, the stay that happened. Verse 39 says verbum, the woman’s word. Verse 41 says sermonem, his spoken word. John 1:1 used Verbum.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Many of the Samaritans believed in him because of the word of the woman bearing witness. Say that line.',
        lines: [
          { form: 'multi crediderunt in eum Samaritanorum', sound: 'MOOL-tee kreh-dee-DEH-roont in EH-oom sah-mah-ree-tah-NOH-room', gloss: 'many of the Samaritans believed in him' },
          { form: 'propter verbum mulieris testimonium perhibentis', sound: 'PROP-ter VER-boom moo-LEE-eh-rees teh-stee-MOH-nee-oom per-hee-BEN-tees', gloss: 'because of the word of the woman bearing witness', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'The words',
        body: 'They asked him to stay. He stayed two days. Many more believed because of his word. sermo is a word spoken.',
        lines: [
          { form: 'verbum mulieris', sound: 'VER-boom moo-LEE-eh-rees', gloss: 'the woman’s word', href: '/lexicon/L0001' },
          { form: 'propter sermonem ejus', sound: 'PROP-ter ser-MOH-nem EH-yoos', gloss: 'because of his word', note: 'A word spoken. John 1:1 said Verbum.', href: '/lexicon/L0039' },
          { form: 'duos dies', sound: 'DOO-ohs dee-ehs', gloss: 'two days' },
        ],
      },
      {
        title: 'That he might stay',
        body: 'rogaverunt ut maneret is they asked that he might stay. maneret is the stay they asked for. mansit is the stay that happened: he stayed.',
        lines: [
          { form: 'rogaverunt eum ut ibi maneret', sound: 'roh-GAH-veh-roont EH-oom oot EE-bee mah-NEH-ret', gloss: 'they asked him to stay there' },
          { form: 'Et mansit ibi duos dies', sound: 'et MAHN-seet EE-bee DOO-ohs dee-ehs', gloss: 'And he stayed there two days' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They say to the woman that they no longer believe because of her talk. They themselves have heard, and they know that this is truly the Savior of the world.',
        lines: [
          { form: 'jam non propter tuam loquelam credimus', sound: 'yahm non PROP-ter TOO-ahm loh-KWEH-lahm KREH-dee-moos', gloss: 'we no longer believe because of your talk' },
          { form: 'ipsi enim audivimus, et scimus quia hic est vere Salvator mundi', sound: 'EEP-see EH-neem ow-dee-VEE-moos, et SHEE-moos KWEE-ah eek est VEH-reh sahl-VAH-tor MOON-dee', gloss: 'for we ourselves have heard, and we know that this is truly the Savior of the world', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between maneret and mansit?', answer: 'maneret is that he might stay, the stay they asked for. mansit is he stayed.' },
      { prompt: 'What does rogaverunt eum ut ibi maneret mean?', answer: 'They asked him to stay there.' },
      { prompt: 'Which verse says verbum, and which says sermonem?', answer: 'Verse 39 says verbum, the woman’s word. Verse 41 says sermonem, his spoken word.' },
    ],
  }
}

function hisOwnCountry(): CourseLesson {
  return {
    slug: 'his-own-country',
    title: 'In his own country',
    aim: 'Hear cum venisset as when he had come.',
    practices: ['cum venisset, when he had come', 'vidissent, they had seen'],
    passage: { reference: 'John 4:43–45', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'When he had come',
        body: 'venisset is he had come. After cum in this past story, the form is subjunctive. When he had come into Galilee, the Galileans received him. vidissent is they had seen.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After two days he left and went into Galilee. He himself bore witness that a prophet has no honor in his own country. Say that witness.',
        lines: [
          { form: 'Post duos autem dies exiit inde', sound: 'post DOO-ohs OW-tem dee-ehs eks-EE-eet IN-deh', gloss: 'After two days he left from there' },
          { form: 'propheta in sua patria honorem non habet', sound: 'proh-FEH-tah in SOO-ah PAH-tree-ah hoh-NOH-rem non HAH-bet', gloss: 'a prophet has no honor in his own country' },
        ],
      },
      {
        title: 'The words',
        body: 'The Galileans received him, because they had seen all that he had done in Jerusalem at the feast. They too had come to the feast.',
        lines: [
          { form: 'exceperunt eum Galilæi', sound: 'eks-cheh-PEH-roont EH-oom gah-lee-LEH-ee', gloss: 'the Galileans received him', note: 'c before e is ch. æ is eh.' },
          { form: 'omnia vidissent', sound: 'OM-nee-ah vee-DEES-sent', gloss: 'they had seen all things' },
          { form: 'quæ fecerat Jerosolymis', sound: 'kweh feh-CHEH-raht yeh-roh-SOH-lee-mees', gloss: 'which he had done in Jerusalem', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'When he had come',
        body: 'cum venisset is when he had come. The coming is already done before they receive him. venisset is subjunctive after cum.',
        lines: [
          { form: 'Cum ergo venisset in Galilæam', sound: 'koom ER-goh veh-NEES-set in gah-lee-LEH-ahm', gloss: 'When therefore he had come into Galilee' },
          { form: 'exceperunt eum Galilæi', sound: 'eks-cheh-PEH-roont EH-oom gah-lee-LEH-ee', gloss: 'the Galileans received him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the when-line, then the reason they received him.',
        lines: [
          { form: 'Cum ergo venisset in Galilæam, exceperunt eum Galilæi', sound: 'koom ER-goh veh-NEES-set in gah-lee-LEH-ahm, eks-cheh-PEH-roont EH-oom gah-lee-LEH-ee', gloss: 'When he had come into Galilee, the Galileans received him' },
          { form: 'cum omnia vidissent quæ fecerat', sound: 'koom OM-nee-ah vee-DEES-sent kweh feh-CHEH-raht', gloss: 'when they had seen all that he had done' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum venisset mean?', answer: 'When he had come.' },
      { prompt: 'What mood is venisset after cum in this story?', answer: 'Subjunctive. When he had come into Galilee.' },
      { prompt: 'What does propheta in sua patria honorem non habet mean?', answer: 'A prophet has no honor in his own country.' },
    ],
  }
}

function yourSonLives(): CourseLesson {
  return {
    slug: 'your-son-lives',
    title: 'Your son lives',
    aim: 'Hear vivit as lives. The Latin is present.',
    practices: ['filius tuus vivit, your son lives', 'Credidit sermoni, he believed the word'],
    passage: { reference: 'John 4:46–50', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Lives',
        body: 'vivit is lives, present. The English of this saying is often your son will live. The Latin says your son lives. sermoni is the word, the form credo takes: he believed the word.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He came again to Cana of Galilee, where he had made the water wine. A royal official, whose son was sick at Capernaum, asked him to come down and heal his son. Say the sickness.',
        lines: [
          { form: 'ubi fecit aquam vinum', sound: 'OO-bee FEH-cheet AH-kwahm VEE-noom', gloss: 'where he made the water wine', note: 'c before i is ch.' },
          { form: 'cujus filius infirmabatur Capharnaum', sound: 'KOO-yoos FEE-lee-oos in-feer-mah-BAH-toor kah-FAR-nah-oom', gloss: 'whose son was sick at Capernaum', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'Unless you see signs and wonders, you do not believe. The official says, Sir, come down before my son dies. prodigia has a soft g.',
        lines: [
          { form: 'Nisi signa et prodigia videritis', sound: 'NEE-see SEE-nyah et proh-DEE-jee-ah vee-DEH-ree-tees', gloss: 'Unless you see signs and wonders', note: 'gn is ny. g before i is j.' },
          { form: 'non creditis', sound: 'non KREH-dee-tees', gloss: 'you do not believe' },
          { form: 'descende priusquam moriatur filius meus', sound: 'deh-SHEN-deh pree-OOS-kwahm moh-REE-ah-toor FEE-lee-oos MEH-oos', gloss: 'come down before my son dies', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'Your son lives',
        body: 'vivit is lives, now. Go, your son lives. The man believed the word Jesus spoke to him, and went.',
        lines: [
          { form: 'Vade, filius tuus vivit', sound: 'VAH-deh, FEE-lee-oos TOO-oos VEE-veet', gloss: 'Go, your son lives', href: '/lexicon/L0032' },
          { form: 'Credidit homo sermoni', sound: 'KREH-dee-deet HOH-moh SER-moh-nee', gloss: 'The man believed the word', note: 'sermoni is the form credo takes.', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the word he believed. The English of vivit is often will live. Keep the Latin present: lives.',
        lines: [
          { form: 'Vade, filius tuus vivit', sound: 'VAH-deh, FEE-lee-oos TOO-oos VEE-veet', gloss: 'Go, your son lives' },
          { form: 'Credidit homo sermoni quem dixit ei Jesus, et ibat', sound: 'KREH-dee-deet HOH-moh SER-moh-nee kwem DEEK-seet EH-ee YEH-soos, et EE-baht', gloss: 'The man believed the word which Jesus spoke to him, and went', href: '/lexicon/L0037' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is vivit in filius tuus vivit?', answer: 'Present. Your son lives. The English of the line is often will live.' },
      { prompt: 'What does Credidit homo sermoni mean?', answer: 'The man believed the word. sermoni is the form credo takes.' },
      { prompt: 'How do you say prodigia?', answer: 'proh-DEE-jee-ah. g before i is j. Wonders.' },
    ],
  }
}

function theFeverLeft(): CourseLesson {
  return {
    slug: 'the-fever-left',
    title: 'The fever left him',
    aim: 'Hear eo descendente as while he was going down.',
    practices: ['eo descendente, while he was going down', 'reliquit eum febris, the fever left him'],
    passage: { reference: 'John 4:51–54', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'While he was going down',
        body: 'eo descendente sets the time: while he was going down. Both words are in the by-form, a person and a participle, beside the main verb. The servants met him and said that his son was alive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'While he was going down, his servants met him and reported that his son was alive. Say the time phrase and the meeting.',
        lines: [
          { form: 'eo descendente, servi occurrerunt ei', sound: 'EH-oh deh-shen-DEN-teh, SER-vee ok-KOOR-reh-roont EH-ee', gloss: 'while he was going down, his servants met him', note: 'sc before e is sh.' },
          { form: 'filius ejus viveret', sound: 'FEE-lee-oos EH-yoos VEE-veh-ret', gloss: 'his son was alive', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'He asked the hour at which he had gotten better. Yesterday at the seventh hour the fever left him.',
        lines: [
          { form: 'horam ab eis', sound: 'HOH-rahm ahb EH-ees', gloss: 'the hour from them' },
          { form: 'melius habuerit', sound: 'MEH-lee-oos hah-BOO-eh-reet', gloss: 'he had gotten better' },
          { form: 'heri hora septima', sound: 'HEH-ree HOH-rah SEP-tee-mah', gloss: 'yesterday at the seventh hour' },
          { form: 'reliquit eum febris', sound: 'reh-LEE-kweet EH-oom FEH-brees', gloss: 'the fever left him' },
        ],
      },
      {
        title: 'While he was going down',
        body: 'eo is he, in the by-form. descendente is going down, the same form. Together they set the time of occurrerunt, they met. The meeting is the main verb.',
        lines: [
          { form: 'eo descendente', sound: 'EH-oh deh-shen-DEN-teh', gloss: 'while he was going down' },
          { form: 'servi occurrerunt ei', sound: 'SER-vee ok-KOOR-reh-roont EH-ee', gloss: 'his servants met him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The father knew that it was the hour when Jesus said, Your son lives. He believed, and his whole household. This was the second sign.',
        lines: [
          { form: 'quia illa hora erat in qua dixit ei Jesus: Filius tuus vivit', sound: 'KWEE-ah EEL-lah HOH-rah EH-rat in kwah DEEK-seet EH-ee YEH-soos: FEE-lee-oos TOO-oos VEE-veet', gloss: 'that it was the hour when Jesus said to him: Your son lives' },
          { form: 'credidit ipse et domus ejus tota', sound: 'KREH-dee-deet EEP-seh et DOH-moos EH-yoos TOH-tah', gloss: 'he himself believed, and his whole household' },
          { form: 'Hoc iterum secundum signum fecit Jesus', sound: 'ohk EE-teh-room seh-KOON-doom SEE-nyoom FEH-cheet YEH-soos', gloss: 'This second sign again Jesus did', note: 'gn is ny. c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does eo descendente mean?', answer: 'While he was going down. The phrase sets the time.' },
      { prompt: 'Which verb is the main verb beside eo descendente?', answer: 'occurrerunt. His servants met him.' },
      { prompt: 'What does reliquit eum febris mean?', answer: 'The fever left him.' },
    ],
  }
}

function thirtyEightYears(): CourseLesson {
  return {
    slug: 'thirty-eight-years',
    title: 'Thirty-eight years',
    aim: 'Hear languentium as of the sick, after multitudo.',
    practices: ['multitudo languentium, a multitude of the sick', 'the -ium ending is of those people'],
    passage: { reference: 'John 5:1–5', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'Of the sick',
        body: 'multitudo is a multitude. languentium is of the sick. The -ium ending is of those people. This edition includes the angel of the Lord who went down into the pool, and it calls the pool Bethsaida.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'There was a feast of the Jews, and Jesus went up to Jerusalem. At the sheep pool, called Bethsaida in Hebrew, a great multitude of the sick was lying. Say the multitude.',
        lines: [
          { form: 'probatica piscina, quæ cognominatur hebraice Bethsaida', sound: 'proh-BAH-tee-kah pee-SHEE-nah, kweh koh-nyoh-mee-NAH-toor heh-BRAH-ee-cheh bet-SAH-ee-dah', gloss: 'the sheep pool, which is called Bethsaida in Hebrew', note: 'sc before i is sh. gn is ny. c before e is ch.' },
          { form: 'multitudo magna languentium', sound: 'mool-tee-TOO-doh MAH-nyah lahn-GWEN-tsee-oom', gloss: 'a great multitude of the sick', note: 'gn is ny. ti before a vowel is ts.' },
        ],
      },
      {
        title: 'The words',
        body: 'The angel of the Lord went down at a certain time into the pool, and the water was moved. Whoever went down first was made well.',
        lines: [
          { form: 'Angelus autem Domini', sound: 'AHN-jeh-loos OW-tem DOH-mee-nee', gloss: 'the angel of the Lord', note: 'g before e is j.', href: '/lexicon/L0036' },
          { form: 'descendebat secundum tempus in piscinam', sound: 'deh-shen-DEH-baht seh-KOON-doom TEM-poos in pee-SHEE-nahm', gloss: 'went down at a certain time into the pool', note: 'sc before e is sh.' },
          { form: 'movebatur aqua', sound: 'moh-veh-BAH-toor AH-kwah', gloss: 'the water was moved' },
          { form: 'sanus fiebat', sound: 'SAH-noos fee-EH-baht', gloss: 'was made well' },
        ],
      },
      {
        title: 'Of the sick',
        body: 'languentium is of the sick. cæcorum is of the blind. claudorum is of the lame. aridorum is of the withered. All four are of-forms after the multitude. exspectantium is of those waiting for the moving of the water.',
        lines: [
          { form: 'languentium', sound: 'lahn-GWEN-tsee-oom', gloss: 'of the sick', note: 'ti before a vowel is ts.' },
          { form: 'cæcorum, claudorum, aridorum', sound: 'CHEH-koh-room, klow-DOH-room, ah-ree-DOH-room', gloss: 'of the blind, the lame, the withered', note: 'c before æ is ch.' },
          { form: 'exspectantium aquæ motum', sound: 'eks-pek-TAHN-tsee-oom AH-kweh MOH-toom', gloss: 'of those waiting for the moving of the water' },
        ],
      },
      {
        title: 'Say it again',
        body: 'A certain man was there who had been in his sickness thirty-eight years. Say that.',
        lines: [
          { form: 'In his jacebat multitudo magna languentium', sound: 'in hees YAH-cheh-baht mool-tee-TOO-doh MAH-nyah lahn-GWEN-tsee-oom', gloss: 'In these lay a great multitude of the sick', note: 'c before e is ch. gn is ny.' },
          { form: 'triginta et octo annos habens in infirmitate sua', sound: 'tree-JEEN-tah et OK-toh AHN-nohs HAH-behs in in-feer-MEE-tah-teh SOO-ah', gloss: 'having thirty-eight years in his sickness', note: 'g before i is j.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does multitudo magna languentium mean?', answer: 'A great multitude of the sick. languentium is of the sick.' },
      { prompt: 'What ending marks of the sick, of the blind, and of those waiting?', answer: 'The of-form: languentium, cæcorum, exspectantium.' },
      { prompt: 'What name does this edition give the pool?', answer: 'Bethsaida. quæ cognominatur hebraice Bethsaida.' },
    ],
  }
}

function riseAndWalk(): CourseLesson {
  return {
    slug: 'rise-and-walk',
    title: 'Rise and walk',
    aim: 'Hear sanus factus est as was made well, with sanus matching homo.',
    practices: ['sanus factus est homo, the man was made well', 'Surge, tolle, ambula, commands to one'],
    passage: { reference: 'John 5:6–9', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'Made well',
        body: 'sanus matches homo. factus est is was made. The man was made well. Surge, tolle, and ambula are commands to him alone: rise, take up, walk.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus sees him lying there and knows he has already been there a long time. He says, Do you want to be made well? Say the question.',
        lines: [
          { form: 'Vis sanus fieri?', sound: 'vees SAH-noos FEE-eh-ree', gloss: 'Do you want to be made well?' },
        ],
      },
      {
        title: 'The words',
        body: 'The sick man has no one to put him into the pool when the water is stirred. While he is coming, another goes down before him.',
        lines: [
          { form: 'hominem non habeo', sound: 'HOH-mee-nem non HAH-beh-oh', gloss: 'I have no one', href: '/lexicon/L0037' },
          { form: 'cum turbata fuerit aqua', sound: 'koom toor-BAH-tah FOO-eh-reet AH-kwah', gloss: 'when the water has been stirred' },
          { form: 'mittat me in piscinam', sound: 'MEET-taht meh in pee-SHEE-nahm', gloss: 'to put me into the pool', note: 'sc before i is sh.' },
          { form: 'alius ante me descendit', sound: 'AH-lee-oos AHN-teh meh deh-SHEN-deet', gloss: 'another goes down before me', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'Was made well',
        body: 'The commands are to him alone. Then the man was made well. sanus matches homo ille. factus est is the finished making.',
        lines: [
          { form: 'Surge, tolle grabatum tuum et ambula', sound: 'SOOR-jeh, TOL-leh GRAH-bah-toom TOO-oom et AHM-boo-lah', gloss: 'Rise, take up your mat and walk', note: 'g before e is j.' },
          { form: 'sanus factus est homo ille', sound: 'SAH-noos FAHK-toos est HOH-moh EEL-leh', gloss: 'that man was made well', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'Say it again',
        body: 'At once the man was made well, and he took up his mat and was walking. That day was a sabbath.',
        lines: [
          { form: 'Et statim sanus factus est homo ille', sound: 'et STAH-teem SAH-noos FAHK-toos est HOH-moh EEL-leh', gloss: 'And at once that man was made well' },
          { form: 'sustulit grabatum suum, et ambulabat', sound: 'SOOS-too-leet GRAH-bah-toom SOO-oom, et ahm-boo-LAH-baht', gloss: 'he took up his mat, and was walking' },
          { form: 'Erat autem sabbatum in die illo', sound: 'EH-rat OW-tem SAHB-bah-toom in dee-eh EEL-loh', gloss: 'That day was a sabbath' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word does sanus match?', answer: 'homo. The man was made well. sanus factus est homo ille.' },
      { prompt: 'What do Surge, tolle, and ambula mean?', answer: 'Rise, take up, and walk. Commands to one person.' },
      { prompt: 'How do you say Surge?', answer: 'SOOR-jeh. g before e is j.' },
    ],
  }
}

function doNotSin(): CourseLesson {
  return {
    slug: 'do-not-sin',
    title: 'Do not sin',
    aim: 'Hear noli peccare as do not sin, the singular.',
    practices: ['noli peccare, do not sin', 'non licet tibi tollere, it is not lawful for you to carry'],
    passage: { reference: 'John 5:10–14', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'Do not',
        body: 'noli with peccare is do not sin, said to one person. You have met nolite for more than one. non licet tibi tollere is it is not lawful for you to carry. tibi is for you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews say to the man who had been healed, It is the sabbath. It is not lawful for you to carry your mat. Say that.',
        lines: [
          { form: 'Sabbatum est, non licet tibi tollere grabatum tuum', sound: 'SAHB-bah-toom est, non LEE-chet TEE-bee TOL-leh-reh GRAH-bah-toom TOO-oom', gloss: 'It is the sabbath. It is not lawful for you to carry your mat', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'The man answers that the one who made him well told him, Take up your mat and walk. Jesus had slipped away, and the man did not know who he was.',
        lines: [
          { form: 'Qui me sanum fecit', sound: 'kwee meh SAH-noom FEH-cheet', gloss: 'He who made me well', note: 'c before i is ch.' },
          { form: 'Tolle grabatum tuum et ambula', sound: 'TOL-leh GRAH-bah-toom TOO-oom et AHM-boo-lah', gloss: 'Take up your mat and walk' },
          { form: 'nesciebat quis esset', sound: 'neh-shee-EH-baht kwees EHS-set', gloss: 'he did not know who he was', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Do not sin',
        body: 'Jesus finds him in the temple. See, you have been made well. Do not sin, lest something worse happen to you. noli peccare is the singular do not.',
        lines: [
          { form: 'Ecce sanus factus es', sound: 'EHT-cheh SAH-noos FAHK-toos ehs', gloss: 'See, you have been made well', note: 'cc before e is t-ch.' },
          { form: 'jam noli peccare', sound: 'yahm NOH-lee pehk-KAH-reh', gloss: 'do not sin any longer' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the warning. ne deterius tibi aliquid contingat is lest something worse happen to you.',
        lines: [
          { form: 'jam noli peccare', sound: 'yahm NOH-lee pehk-KAH-reh', gloss: 'do not sin any longer' },
          { form: 'ne deterius tibi aliquid contingat', sound: 'neh deh-TEH-ree-oos TEE-bee AH-lee-kweed kon-TEEN-gaht', gloss: 'lest something worse happen to you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does noli peccare mean?', answer: 'Do not sin. Said to one person.' },
      { prompt: 'How is noli different from nolite?', answer: 'noli is to one person. nolite is to more than one.' },
      { prompt: 'What does non licet tibi tollere grabatum tuum mean?', answer: 'It is not lawful for you to carry your mat.' },
    ],
  }
}

function myFatherWorks(): CourseLesson {
  return {
    slug: 'my-father-works',
    title: 'My Father is working',
    aim: 'Hear operatur as he is working, and operor as I am working.',
    practices: ['Pater operatur, the Father is working', 'ego operor, I am working'],
    passage: { reference: 'John 5:15–18', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'He works, I work',
        body: 'operatur is he is working. operor is I am working. The endings look passive, and the sense is active. He also was calling his own Father God, making himself equal with God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The man went and told the Jews that it was Jesus who had made him well. They were persecuting Jesus because he was doing these things on the sabbath. Say his answer.',
        lines: [
          { form: 'Pater meus usque modo operatur', sound: 'PAH-ter MEH-oos OOS-kweh MOH-doh oh-peh-RAH-toor', gloss: 'My Father is working until now', href: '/lexicon/L0031' },
          { form: 'et ego operor', sound: 'et EH-goh OH-peh-ror', gloss: 'and I am working' },
        ],
      },
      {
        title: 'The words',
        body: 'Because of this they sought all the more to kill him. He was not only breaking the sabbath. He was calling his own Father God.',
        lines: [
          { form: 'persequebantur Judæi Jesum', sound: 'per-seh-kweh-BAHN-toor yoo-DEH-ee YEH-soom', gloss: 'the Jews were persecuting Jesus', note: 'æ is eh.' },
          { form: 'hæc faciebat in sabbato', sound: 'ek fah-chee-EH-baht in SAHB-bah-toh', gloss: 'he was doing these things on the sabbath', note: 'c before i is ch.' },
          { form: 'patrem suum dicebat Deum', sound: 'PAH-trem SOO-oom dee-CHEH-baht DEH-oom', gloss: 'he was calling his own Father God', note: 'c before e is ch.', href: '/lexicon/L0020' },
          { form: 'æqualem se faciens Deo', sound: 'eh-KWAH-lem seh FAH-chee-ens DEH-oh', gloss: 'making himself equal with God', note: 'æ is eh. c before i is ch.' },
        ],
      },
      {
        title: 'I am working',
        body: 'operatur is he is working. The ending -tur is he. operor is I am working. The ending -or is I. Both are present, and both mean work.',
        lines: [
          { form: 'operatur', sound: 'oh-peh-RAH-toor', gloss: 'he is working' },
          { form: 'operor', sound: 'OH-peh-ror', gloss: 'I am working' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the Father’s work and his own. Then the charge that he made himself equal with God.',
        lines: [
          { form: 'Pater meus usque modo operatur, et ego operor', sound: 'PAH-ter MEH-oos OOS-kweh MOH-doh oh-peh-RAH-toor, et EH-goh OH-peh-ror', gloss: 'My Father is working until now, and I am working' },
          { form: 'æqualem se faciens Deo', sound: 'eh-KWAH-lem seh FAH-chee-ens DEH-oh', gloss: 'making himself equal with God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does operatur mean, and what does operor mean?', answer: 'He is working, and I am working. The sense is active.' },
      { prompt: 'Which ending is he, and which is I?', answer: '-tur is he, operatur. -or is I, operor.' },
      { prompt: 'What does æqualem se faciens Deo mean?', answer: 'Making himself equal with God.' },
    ],
  }
}

export const poolLessons: CourseLesson[] = [
  leftHerJar(),
  myFood(),
  theFieldsAreWhite(),
  saviorOfTheWorld(),
  hisOwnCountry(),
  yourSonLives(),
  theFeverLeft(),
  thirtyEightYears(),
  riseAndWalk(),
  doNotSin(),
  myFatherWorks(),
]
