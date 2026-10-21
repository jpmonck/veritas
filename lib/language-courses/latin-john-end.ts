import type { CourseLesson } from './types'

const john6 = '/word/read?book=John&chapter=6&translation=VUL'
const john7 = '/word/read?book=John&chapter=7&translation=VUL'
const john8 = '/word/read?book=John&chapter=8&translation=VUL'
const john9 = '/word/read?book=John&chapter=9&translation=VUL'

function acrossTheSea(): CourseLesson {
  return {
    slug: 'across-the-sea',
    title: 'Across the sea',
    aim: 'Hear trans mare as across the sea.',
    practices: ['trans mare, across the sea', 'multitudo magna, a great crowd'],
    passage: { reference: 'John 6:1–4', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Across',
        body: 'trans takes the object form. trans mare is across the sea. Galilææ is of Galilee. The Passover, the feast of the Jews, was near.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After these things Jesus went away across the sea of Galilee, which is of Tiberias. Say the line.',
        lines: [
          { form: 'Post hæc abiit Jesus trans mare Galilææ', sound: 'post hek AH-bee-eet YEH-soos trahns MAH-reh gah-lee-LEH-eh', gloss: 'After these things Jesus went away across the sea of Galilee', note: 'æ is eh. trans takes mare, the object form.' },
          { form: 'quod est Tiberiadis', sound: 'kwod est tee-beh-REE-ah-dees', gloss: 'which is of Tiberias' },
        ],
      },
      {
        title: 'The words',
        body: 'A great crowd was following him, because they saw the signs he was doing over those who were sick. gn in magna and in signa is ny.',
        lines: [
          { form: 'sequebatur eum multitudo magna', sound: 'seh-kweh-BAH-toor EH-oom mool-tee-TOO-doh MAH-nyah', gloss: 'a great crowd was following him', note: 'gn is ny.' },
          { form: 'quia videbant signa quæ faciebat', sound: 'KWEE-ah vee-DEH-bahnt SEE-nyah kweh fah-chee-EH-baht', gloss: 'because they saw the signs which he was doing', note: 'gn is ny. c before i is ch.' },
          { form: 'super his qui infirmabantur', sound: 'SOO-per hees kwee een-feer-mah-BAHN-toor', gloss: 'over those who were sick' },
        ],
      },
      {
        title: 'Across the sea',
        body: 'He went up onto the mountain and was sitting there with his disciples. The feast day was near. trans mare is the crossing.',
        lines: [
          { form: 'trans mare Galilææ', sound: 'trahns MAH-reh gah-lee-LEH-eh', gloss: 'across the sea of Galilee', note: 'æ is eh.' },
          { form: 'Subiit ergo in montem Jesus', sound: 'SOO-bee-eet ER-goh in MON-tem YEH-soos', gloss: 'Jesus therefore went up onto the mountain' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the crossing, then the feast. Pascha keeps ch as k.',
        lines: [
          { form: 'Post hæc abiit Jesus trans mare Galilææ', sound: 'post hek AH-bee-eet YEH-soos trahns MAH-reh gah-lee-LEH-eh', gloss: 'After these things Jesus went away across the sea of Galilee' },
          { form: 'Erat autem proximum Pascha dies festus Judæorum', sound: 'EH-rat OW-tem PROK-see-moom PAHS-kah DEE-ehs FEHS-toos yoo-deh-OH-room', gloss: 'Now the Passover, the feast of the Jews, was near', note: 'ch in Pascha is k. æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does trans mare mean?', answer: 'Across the sea. trans takes the object form, mare.' },
      { prompt: 'Why was the crowd following?', answer: 'Because they saw the signs he was doing. quia videbant signa quæ faciebat.' },
      { prompt: 'How do you say the gn in magna and signa, and the æ in Galilææ?', answer: 'magna is MAH-nyah. signa is SEE-nyah. Galilææ is gah-lee-LEH-eh.' },
    ],
  }
}

function whereShallWeBuy(): CourseLesson {
  return {
    slug: 'where-shall-we-buy',
    title: 'Where shall we buy bread?',
    aim: 'Hear cum sublevasset as when he had lifted up his eyes.',
    practices: ['sublevasset, he had lifted', 'sciebat quid esset facturus, he knew what he was going to do'],
    passage: { reference: 'John 6:5–6', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'When he had lifted',
        body: 'cum with sublevasset and vidisset is when he had lifted his eyes and had seen. The had-form after cum looks back at the action as finished. He said this to test him, for he himself knew what he was going to do.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When Jesus had lifted his eyes and had seen that a very great crowd was coming to him, he said to Philip, Where shall we buy bread, that these may eat? Say that.',
        lines: [
          { form: 'Cum sublevasset ergo oculos Jesus', sound: 'koom soob-leh-VAHS-set ER-goh OH-koo-lohs YEH-soos', gloss: 'When Jesus therefore had lifted his eyes' },
          { form: 'Unde ememus panes, ut manducent hi?', sound: 'OON-deh eh-MEH-moos PAH-nehs, oot MAHN-doo-chent hee', gloss: 'Where shall we buy bread, that these may eat?' },
        ],
      },
      {
        title: 'The words',
        body: 'vidisset is he had seen. multitudo maxima is a very great crowd. ut manducent is so that these may eat.',
        lines: [
          { form: 'vidisset quia multitudo maxima venit ad eum', sound: 'vee-DEES-set KWEE-ah mool-tee-TOO-doh MAHK-see-mah VEH-neet ahd EH-oom', gloss: 'he had seen that a very great crowd comes to him' },
          { form: 'dixit ad Philippum', sound: 'DEEK-seet ahd fee-LEEP-poom', gloss: 'he said to Philip', note: 'ph is f.' },
          { form: 'ut manducent hi', sound: 'oot MAHN-doo-chent hee', gloss: 'that these may eat' },
        ],
      },
      {
        title: 'When he had lifted',
        body: 'sublevasset is the had-form. He had already lifted his eyes when he spoke. The question is for Philip. Jesus already knew.',
        lines: [
          { form: 'Cum sublevasset ergo oculos Jesus', sound: 'koom soob-leh-VAHS-set ER-goh OH-koo-lohs YEH-soos', gloss: 'When Jesus therefore had lifted his eyes' },
          { form: 'et vidisset quia multitudo maxima venit ad eum', sound: 'et vee-DEES-set KWEE-ah mool-tee-TOO-doh MAHK-see-mah VEH-neet ahd EH-oom', gloss: 'and had seen that a very great crowd comes to him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He said this to test him. ipse enim sciebat is for he himself knew. sc before i is sh. facturus is going to do.',
        lines: [
          { form: 'Hoc autem dicebat tentans eum', sound: 'hok OW-tem DEE-cheh-baht TEN-tahns EH-oom', gloss: 'Now he said this to test him', note: 'c before e is ch.' },
          { form: 'ipse enim sciebat quid esset facturus', sound: 'EEP-seh EH-neem shee-EH-baht kweed EHS-set fahk-TOO-roos', gloss: 'for he himself knew what he was going to do', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum sublevasset oculos mean?', answer: 'When he had lifted his eyes. The had-form after cum looks back at a finished act.' },
      { prompt: 'What does ipse enim sciebat quid esset facturus mean?', answer: 'For he himself knew what he was going to do.' },
      { prompt: 'How do you say sciebat?', answer: 'shee-EH-baht. sc before i is sh.' },
    ],
  }
}

function fiveBarleyLoaves(): CourseLesson {
  return {
    slug: 'five-barley-loaves',
    title: 'Five barley loaves',
    aim: 'Hear ducentorum denariorum as of two hundred denarii.',
    practices: ['ducentorum denariorum panes, loaves of two hundred denarii', 'quinque panes hordeaceos, five barley loaves'],
    passage: { reference: 'John 6:7–9', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Of two hundred denarii',
        body: 'ducentorum denariorum is of two hundred denarii. The of-form names what the loaves are worth. Allen and Greenough treat a noun with this of-form as a genitive of quality. The loaves are not enough for each one to take a little.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Philip answers him. Loaves of two hundred denarii are not enough for them, that each one may take a little. Say that.',
        lines: [
          { form: 'Ducentorum denariorum panes non sufficiunt eis', sound: 'doo-chen-TOH-room deh-nah-ree-OH-room PAH-nehs non soof-FEE-chee-oont EH-ees', gloss: 'Loaves of two hundred denarii are not enough for them', note: 'c before e is ch. c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'unusquisque is each one. modicum quid is a little something. accipiat is may take. cc before i is t-ch.',
        lines: [
          { form: 'ut unusquisque modicum quid accipiat', sound: 'oot oo-noos-KWEES-kweh MOH-dee-koom kweed aht-CHEE-pee-aht', gloss: 'that each one may take a little', note: 'cc before i is t-ch.' },
          { form: 'Andreas, frater Simonis Petri', sound: 'ahn-DREH-ahs, FRAH-ter see-MOH-nees PEH-tree', gloss: 'Andrew, the brother of Simon Peter' },
          { form: 'Est puer unus hic', sound: 'est POO-er OO-noos heek', gloss: 'There is one boy here' },
        ],
      },
      {
        title: 'Of two hundred denarii',
        body: 'The genitive names the price. Two hundred denarii of bread would still not be enough. Andrew then names what they do have.',
        lines: [
          { form: 'Ducentorum denariorum panes', sound: 'doo-chen-TOH-room deh-nah-ree-OH-room PAH-nehs', gloss: 'loaves of two hundred denarii', note: 'c before e is ch.' },
          { form: 'non sufficiunt eis', sound: 'non soof-FEE-chee-oont EH-ees', gloss: 'are not enough for them', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Five barley loaves and two fish. But what are these among so many? c before e is ch in hordeaceos and in pisces.',
        lines: [
          { form: 'quinque panes hordeaceos et duos pisces', sound: 'KWEEN-kweh PAH-nehs hor-deh-AH-cheh-ohs et DOO-ohs PEES-ches', gloss: 'five barley loaves and two fish', note: 'c before e is ch.' },
          { form: 'sed hæc quid sunt inter tantos?', sound: 'sed hek kweed soont IN-ter TAHN-tohs', gloss: 'but what are these among so many?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ducentorum denariorum panes mean?', answer: 'Loaves of two hundred denarii. The of-form names what the loaves are worth.' },
      { prompt: 'What does the boy have?', answer: 'Five barley loaves and two fish. quinque panes hordeaceos et duos pisces.' },
      { prompt: 'Why is sufficiunt soof-FEE-chee-oont, and pisces PEES-ches?', answer: 'c before i is ch in sufficiunt. c before e is ch in pisces.' },
    ],
  }
}

function giveThanks(): CourseLesson {
  return {
    slug: 'give-thanks',
    title: 'When he had given thanks',
    aim: 'Hear gratias egisset as he had given thanks.',
    practices: ['Facite homines discumbere, make the people sit down', 'gratias egisset, he had given thanks'],
    passage: { reference: 'John 6:10–11', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Given thanks',
        body: 'gratias agere is to give thanks. egisset is he had given. cum gratias egisset is when he had given thanks. ti before a vowel is ts, so gratias is GRAH-tsee-ahs.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus said, Make the people sit down. There was much grass in the place. The men therefore sat down, in number about five thousand. Say the command.',
        lines: [
          { form: 'Facite homines discumbere', sound: 'FAH-chee-teh HOH-mee-nehs dee-SKOOM-beh-reh', gloss: 'Make the people sit down', note: 'c before i is ch.', href: '/lexicon/L0037' },
          { form: 'Erat autem fœnum multum in loco', sound: 'EH-rat OW-tem FEH-noom MOOL-toom in LOH-koh', gloss: 'Now there was much grass in the place', note: 'œ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Discumberunt is they sat down. viri is men. numero quasi quinque millia is in number about five thousand.',
        lines: [
          { form: 'Discumberunt ergo viri', sound: 'dee-skoom-BEH-roont ER-goh VEE-ree', gloss: 'The men therefore sat down' },
          { form: 'numero quasi quinque millia', sound: 'NOO-meh-roh KWAH-see KWEEN-kweh MEEL-lee-ah', gloss: 'in number about five thousand' },
          { form: 'Accepit ergo Jesus panes', sound: 'aht-CHEH-peet ER-goh YEH-soos PAH-nehs', gloss: 'Jesus therefore took the loaves', note: 'cc before e is t-ch.' },
        ],
      },
      {
        title: 'When he had given thanks',
        body: 'gratias is thanks. The ti is ts. egisset is he had given. After he had given thanks, he distributed to those who were sitting down.',
        lines: [
          { form: 'cum gratias egisset', sound: 'koom GRAH-tsee-ahs eh-JEES-set', gloss: 'when he had given thanks', note: 'ti before a vowel is ts. g before i is j.', href: '/lexicon/L0003' },
          { form: 'distribuit discumbentibus', sound: 'dee-stree-BOO-eet dee-skoom-BEN-tsee-boos', gloss: 'he distributed to those who were sitting down', note: 'ti before a vowel is ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the thanks, then the fish. Likewise also of the fish, as much as they wanted.',
        lines: [
          { form: 'et cum gratias egisset, distribuit discumbentibus', sound: 'et koom GRAH-tsee-ahs eh-JEES-set, dee-stree-BOO-eet dee-skoom-BEN-tsee-boos', gloss: 'and when he had given thanks, he distributed to those sitting down' },
          { form: 'similiter et ex piscibus quantum volebant', sound: 'see-MEE-lee-ter et eks PEES-chee-boos KWAHN-toom voh-LEH-bahnt', gloss: 'likewise also of the fish, as much as they wanted', note: 'c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum gratias egisset mean?', answer: 'When he had given thanks.' },
      { prompt: 'Why is gratias GRAH-tsee-ahs, and discumbentibus dee-skoom-BEN-tsee-boos?', answer: 'ti before a vowel is ts in both.' },
      { prompt: 'What does Facite homines discumbere mean?', answer: 'Make the people sit down.' },
    ],
  }
}

function lestTheyPerish(): CourseLesson {
  return {
    slug: 'lest-they-perish',
    title: 'Lest they perish',
    aim: 'Hear ne pereant as lest they perish.',
    practices: ['ne pereant, lest they perish', 'Colligite fragmenta, gather the fragments'],
    passage: { reference: 'John 6:12–13', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Lest they perish',
        body: 'ne with pereant is lest they perish. Allen and Greenough treat ne with this form as a negative purpose. Gather the fragments that were left over, so that they may not be lost.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When they were filled, he said to his disciples, Gather the fragments that were left over, lest they perish. Say that.',
        lines: [
          { form: 'Colligite quæ superaverunt fragmenta, ne pereant', sound: 'kol-LEE-jee-teh kweh soo-peh-rah-VEH-roont frahg-MEN-tah, neh PEH-reh-ahnt', gloss: 'Gather the fragments that were left over, lest they perish', note: 'g before i is j.' },
        ],
      },
      {
        title: 'The words',
        body: 'impleti sunt is they were filled. fragmenta is fragments. duodecim cophinos is twelve baskets. c before i is ch in duodecim.',
        lines: [
          { form: 'Ut autem impleti sunt', sound: 'oot OW-tem eem-PLEH-tee soont', gloss: 'When they were filled' },
          { form: 'dixit discipulis suis', sound: 'DEEK-seet dee-SHEE-poo-lees SOO-ees', gloss: 'he said to his disciples', note: 'sc before i is sh.' },
          { form: 'duodecim cophinos fragmentorum', sound: 'doo-OH-deh-cheem KOH-fee-nohs frahg-men-TOH-room', gloss: 'twelve baskets of fragments', note: 'c before i is ch. ph is f.' },
        ],
      },
      {
        title: 'Lest they perish',
        body: 'ne pereant gives the purpose as a warning. The fragments are not to be lost. pereant is they may perish.',
        lines: [
          { form: 'ne pereant', sound: 'neh PEH-reh-ahnt', gloss: 'lest they perish' },
          { form: 'quæ superaverunt fragmenta', sound: 'kweh soo-peh-rah-VEH-roont frahg-MEN-tah', gloss: 'the fragments that were left over' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They filled twelve baskets from the five barley loaves, which were left over by those who had eaten.',
        lines: [
          { form: 'impleverunt duodecim cophinos fragmentorum', sound: 'eem-pleh-VEH-roont doo-OH-deh-cheem KOH-fee-nohs frahg-men-TOH-room', gloss: 'they filled twelve baskets of fragments' },
          { form: 'ex quinque panibus hordeaceis, quæ superfuerunt his qui manducaverant', sound: 'eks KWEEN-kweh PAH-nee-boos hor-deh-AH-cheh-ees, kweh soo-per-foo-EH-roont hees kwee mahn-doo-kah-VEH-rahnt', gloss: 'from the five barley loaves, which were left over by those who had eaten', note: 'c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ne pereant mean?', answer: 'Lest they perish. ne with this form is a negative purpose.' },
      { prompt: 'What were they to gather?', answer: 'The fragments that were left over. Colligite quæ superaverunt fragmenta.' },
      { prompt: 'How do you say Colligite and duodecim?', answer: 'kol-LEE-jee-teh. g before i is j. doo-OH-deh-cheem. c before i is ch.' },
    ],
  }
}

function makeHimKing(): CourseLesson {
  return {
    slug: 'make-him-king',
    title: 'Make him king',
    aim: 'Hear venturi essent as they were about to come.',
    practices: ['venturi essent, they were about to come', 'ut raperent eum, in order to seize him'],
    passage: { reference: 'John 6:14–15', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'About to come',
        body: 'venturi essent is they were about to come. venturi is about to come, and essent is they were. ut raperent eum is in order to seize him, and facerent eum regem is and make him king.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When the people had seen the sign Jesus had done, they said, This is truly the prophet who is to come into the world. Say that.',
        lines: [
          { form: 'cum vidissent quod Jesus fecerat signum', sound: 'koom vee-DEES-sent kwod YEH-soos FEH-cheh-raht SEE-nyoom', gloss: 'when they had seen the sign that Jesus had done', note: 'c before e is ch. gn is ny.' },
          { form: 'Quia hic est vere propheta, qui venturus est in mundum', sound: 'KWEE-ah heek est VEH-reh proh-FEH-tah, kwee ven-TOO-roos est in MOON-doom', gloss: 'This is truly the prophet who is to come into the world', note: 'ph is f.' },
        ],
      },
      {
        title: 'The words',
        body: 'cognovisset is he had known. gn is ny. raperent is they might seize. regem is king, and g before e is j.',
        lines: [
          { form: 'cum cognovisset', sound: 'koom koh-nyoh-VEES-set', gloss: 'when he had known', note: 'gn is ny.' },
          { form: 'ut raperent eum', sound: 'oot RAH-peh-rent EH-oom', gloss: 'in order to seize him' },
          { form: 'facerent eum regem', sound: 'FAH-cheh-rent EH-oom REH-jem', gloss: 'make him king', note: 'c before e is ch. g before e is j.' },
        ],
      },
      {
        title: 'They were about to come',
        body: 'venturi essent looks forward from the past. They were going to come and seize him. He knew it before they arrived.',
        lines: [
          { form: 'quia venturi essent ut raperent eum', sound: 'KWEE-ah ven-TOO-ree EHS-sent oot RAH-peh-rent EH-oom', gloss: 'that they were about to come to seize him' },
          { form: 'et facerent eum regem', sound: 'et FAH-cheh-rent EH-oom REH-jem', gloss: 'and make him king' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He fled again onto the mountain, himself alone.',
        lines: [
          { form: 'Jesus ergo cum cognovisset quia venturi essent', sound: 'YEH-soos ER-goh koom koh-nyoh-VEES-set KWEE-ah ven-TOO-ree EHS-sent', gloss: 'Jesus therefore, when he had known that they were about to come', note: 'gn is ny.' },
          { form: 'fugit iterum in montem ipse solus', sound: 'FOO-jeet EE-teh-room in MON-tem EEP-seh SOH-loos', gloss: 'fled again onto the mountain, himself alone', note: 'g before i is j.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does venturi essent mean?', answer: 'They were about to come. venturi is about to come. essent is they were.' },
      { prompt: 'What did they mean to do?', answer: 'Seize him and make him king. ut raperent eum, et facerent eum regem.' },
      { prompt: 'How do you say cognovisset and regem?', answer: 'koh-nyoh-VEES-set. gn is ny. REH-jem. g before e is j.' },
    ],
  }
}

function aGreatWind(): CourseLesson {
  return {
    slug: 'a-great-wind',
    title: 'A great wind blowing',
    aim: 'Hear vento magno flante as with a great wind blowing.',
    practices: ['vento magno flante, a great wind blowing', 'sero factum est, it had become evening'],
    passage: { reference: 'John 6:16–18', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'A wind blowing',
        body: 'vento magno flante is a great wind blowing. The phrase stands by itself beside the main line. Allen and Greenough call that an ablative absolute. The sea was rising.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When it had become evening, his disciples went down to the sea. Say that.',
        lines: [
          { form: 'Ut autem sero factum est', sound: 'oot OW-tem SEH-roh FAHK-toom est', gloss: 'When it had become evening' },
          { form: 'descenderunt discipuli ejus ad mare', sound: 'deh-shen-DEH-roont dee-SHEE-poo-lee EH-yoos ahd MAH-reh', gloss: 'his disciples went down to the sea', note: 'sc before e is sh. sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They got into the boat and came across the sea to Capernaum. Darkness had already fallen, and Jesus had not come to them.',
        lines: [
          { form: 'cum ascendissent navim', sound: 'koom ah-shen-DEES-sent NAH-veem', gloss: 'when they had gone up into the boat', note: 'sc before e is sh.' },
          { form: 'venerunt trans mare in Capharnaum', sound: 'veh-NEH-roont trahns MAH-reh in kah-far-NAH-oom', gloss: 'they came across the sea to Capernaum', note: 'ph is f.' },
          { form: 'tenebræ jam factæ erant', sound: 'TEH-neh-breh yahm FAHK-teh EH-rahnt', gloss: 'darkness had already fallen', note: 'æ is eh.' },
        ],
      },
      {
        title: 'A great wind blowing',
        body: 'vento is wind, magno is great, flante is blowing. The three words set the scene. The sea was rising.',
        lines: [
          { form: 'vento magno flante', sound: 'VEN-toh MAH-nyoh FLAHN-teh', gloss: 'a great wind blowing', note: 'gn is ny.' },
          { form: 'Mare autem, vento magno flante, exsurgebat', sound: 'MAH-reh OW-tem, VEN-toh MAH-nyoh FLAHN-teh, eks-soor-JEH-baht', gloss: 'And the sea, a great wind blowing, was rising', note: 'gn is ny. g before e is j.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the wind, then the darkness. Jesus had not yet come to them.',
        lines: [
          { form: 'Mare autem, vento magno flante, exsurgebat', sound: 'MAH-reh OW-tem, VEN-toh MAH-nyoh FLAHN-teh, eks-soor-JEH-baht', gloss: 'And the sea, with a great wind blowing, was rising' },
          { form: 'et non venerat ad eos Jesus', sound: 'et non VEH-neh-raht ahd EH-ohs YEH-soos', gloss: 'and Jesus had not come to them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does vento magno flante mean?', answer: 'With a great wind blowing. The phrase stands beside the main line.' },
      { prompt: 'What was the sea doing?', answer: 'It was rising. Mare autem exsurgebat.' },
      { prompt: 'How do you say the gn in magno, and the sc in descenderunt?', answer: 'magno is MAH-nyoh. descenderunt is deh-shen-DEH-roont. sc before e is sh.' },
    ],
  }
}

function itIsI(): CourseLesson {
  return {
    slug: 'it-is-i',
    title: 'It is I',
    aim: 'Hear supra mare as upon the sea.',
    practices: ['supra mare, upon the sea', 'Ego sum, nolite timere, It is I, do not be afraid'],
    passage: { reference: 'John 6:19–21', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Upon the sea',
        body: 'supra takes the object form. supra mare is upon the sea. They see Jesus walking upon the sea and drawing near the boat, and they were afraid.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When they had rowed about twenty-five or thirty stadia, they see Jesus walking upon the sea. Say that. g before i is j in viginti and triginta.',
        lines: [
          { form: 'Cum remigassent ergo quasi stadia viginti quinque aut triginta', sound: 'koom reh-mee-GAHS-sent ER-goh KWAH-see STAH-dee-ah vee-JEEN-tee KWEEN-kweh owt tree-JEEN-tah', gloss: 'When they had rowed therefore about twenty-five or thirty stadia', note: 'g before i is j.' },
          { form: 'vident Jesum ambulantem supra mare', sound: 'VEE-dent YEH-soom ahm-boo-LAHN-tem SOO-prah MAH-reh', gloss: 'they see Jesus walking upon the sea' },
        ],
      },
      {
        title: 'The words',
        body: 'proximum navi fieri is to be drawing near the boat. timuerunt is they were afraid.',
        lines: [
          { form: 'proximum navi fieri', sound: 'PROK-see-moom NAH-vee FEE-eh-ree', gloss: 'to be drawing near the boat' },
          { form: 'et timuerunt', sound: 'et tee-moo-EH-roont', gloss: 'and they were afraid' },
          { form: 'Ille autem dicit eis', sound: 'EEL-leh OW-tem DEE-cheet EH-ees', gloss: 'But he says to them', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Upon the sea',
        body: 'supra mare is upon the sea, not beside it. ambulantem matches Jesum, the one they see walking.',
        lines: [
          { form: 'supra mare', sound: 'SOO-prah MAH-reh', gloss: 'upon the sea' },
          { form: 'Jesum ambulantem supra mare', sound: 'YEH-soom ahm-boo-LAHN-tem SOO-prah MAH-reh', gloss: 'Jesus walking upon the sea' },
        ],
      },
      {
        title: 'Say it again',
        body: 'It is I. Do not be afraid. They wanted to take him into the boat, and at once the boat was at the land to which they were going.',
        lines: [
          { form: 'Ego sum, nolite timere', sound: 'EH-goh soom, noh-LEE-teh tee-MEH-reh', gloss: 'It is I, do not be afraid' },
          { form: 'statim navis fuit ad terram, in quam ibant', sound: 'STAH-teem NAH-vees FOO-eet ahd TER-rahm, in kwahm EE-bahnt', gloss: 'at once the boat was at the land to which they were going' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does supra mare mean?', answer: 'Upon the sea. supra takes the object form.' },
      { prompt: 'What does Ego sum, nolite timere mean?', answer: 'It is I, do not be afraid.' },
      { prompt: 'How do you say viginti and triginta?', answer: 'vee-JEEN-tee and tree-JEEN-tah. g before i is j.' },
    ],
  }
}

function theNextDay(): CourseLesson {
  return {
    slug: 'the-next-day',
    title: 'The next day',
    aim: 'Hear altera die as on the next day.',
    practices: ['altera die, on the next day', 'non introisset, he had not gone in'],
    passage: { reference: 'John 6:22–24', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'On the next day',
        body: 'altera die is on the next day. die is the time when. The crowd had seen that Jesus had not gone into the boat with his disciples, but that his disciples had gone away alone.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The next day the crowd that stood across the sea saw that no other small boat was there except one. Say the time.',
        lines: [
          { form: 'Altera die, turba, quæ stabat trans mare', sound: 'AHL-teh-rah DEE-eh, TOOR-bah, kweh STAH-baht trahns MAH-reh', gloss: 'The next day, the crowd that stood across the sea' },
          { form: 'navicula alia non erat ibi nisi una', sound: 'nah-VEE-koo-lah AH-lee-ah non EH-raht EE-bee NEE-see OO-nah', gloss: 'no other small boat was there except one' },
        ],
      },
      {
        title: 'The words',
        body: 'introisset is he had gone in. abiissent is they had gone away. Both are had-forms inside what the crowd saw. The Lord had given thanks.',
        lines: [
          { form: 'non introisset cum discipulis suis Jesus in navim', sound: 'non een-troh-EES-set koom dee-SHEE-poo-lees SOO-ees YEH-soos in NAH-veem', gloss: 'Jesus had not gone into the boat with his disciples', note: 'sc before i is sh.' },
          { form: 'sed soli discipuli ejus abiissent', sound: 'sed SOH-lee dee-SHEE-poo-lee EH-yoos ah-bee-EES-sent', gloss: 'but his disciples alone had gone away', note: 'sc before i is sh.' },
          { form: 'gratias agente Domino', sound: 'GRAH-tsee-ahs ah-JEN-teh DOH-mee-noh', gloss: 'the Lord giving thanks', note: 'ti before a vowel is ts. g before e is j.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'On the next day',
        body: 'altera die names the day. The crowd is still on the far side. They work out that Jesus did not leave in the boat.',
        lines: [
          { form: 'Altera die', sound: 'AHL-teh-rah DEE-eh', gloss: 'on the next day' },
          { form: 'quia non introisset cum discipulis suis Jesus in navim', sound: 'KWEE-ah non een-troh-EES-set koom dee-SHEE-poo-lees SOO-ees YEH-soos in NAH-veem', gloss: 'that Jesus had not gone into the boat with his disciples' },
        ],
      },
      {
        title: 'Say it again',
        body: 'When the crowd had seen that Jesus was not there, nor his disciples, they got into the small boats and came to Capernaum, seeking Jesus.',
        lines: [
          { form: 'Cum ergo vidisset turba quia Jesus non esset ibi, neque discipuli ejus', sound: 'koom ER-goh vee-DEES-set TOOR-bah KWEE-ah YEH-soos non EHS-set EE-bee, NEH-kweh dee-SHEE-poo-lee EH-yoos', gloss: 'When the crowd had seen that Jesus was not there, nor his disciples', note: 'sc before i is sh.' },
          { form: 'venerunt Capharnaum quærentes Jesum', sound: 'veh-NEH-roont kah-far-NAH-oom kweh-REN-tehs YEH-soom', gloss: 'they came to Capernaum, seeking Jesus', note: 'ph is f. æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does altera die mean?', answer: 'On the next day. die is the time when.' },
      { prompt: 'What had the crowd seen about the boat?', answer: 'That Jesus had not gone into the boat with his disciples, but that his disciples alone had gone away.' },
      { prompt: 'How do you say gratias agente?', answer: 'GRAH-tsee-ahs ah-JEN-teh. ti before a vowel is ts. g before e is j.' },
    ],
  }
}

function foodThatRemains(): CourseLesson {
  return {
    slug: 'food-that-remains',
    title: 'The food that remains',
    aim: 'Hear qui perit as which perishes, and qui permanet as which remains.',
    practices: ['qui perit, which perishes', 'qui permanet in vitam æternam, which remains unto eternal life'],
    passage: { reference: 'John 6:25–27', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Which perishes, which remains',
        body: 'qui perit is which perishes. qui permanet is which remains. Both point back to cibum, the food. Work for the food that remains unto eternal life, which the Son of Man will give you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They found him across the sea and said, Rabbi, when did you come here? He answers that they seek him because they ate and were filled. Say his answer.',
        lines: [
          { form: 'Rabbi, quando huc venisti?', sound: 'RAHB-bee, KWAHN-doh hook veh-NEES-tee', gloss: 'Rabbi, when did you come here?' },
          { form: 'quæritis me non quia vidistis signa, sed quia manducastis ex panibus et saturati estis', sound: 'KWEH-ree-tees meh non KWEE-ah vee-DEES-tees SEE-nyah, sed KWEE-ah mahn-doo-KAHS-tees eks PAH-nee-boos et sah-too-RAH-tee EHS-tees', gloss: 'you seek me not because you saw signs, but because you ate of the loaves and were filled', note: 'gn is ny.' },
        ],
      },
      {
        title: 'The words',
        body: 'Operamini is work, a command. cibum is food, and c before i is ch. Filius hominis is the Son of Man. Pater signavit Deus is God the Father has sealed.',
        lines: [
          { form: 'Operamini non cibum, qui perit', sound: 'oh-peh-RAH-mee-nee non CHEE-boom, kwee PEH-reet', gloss: 'Do not work for the food which perishes', note: 'c before i is ch.' },
          { form: 'quem Filius hominis dabit vobis', sound: 'kwem FEE-lee-oos HOH-mee-nees DAH-beet VOH-bees', gloss: 'which the Son of Man will give you', href: '/lexicon/L0032' },
          { form: 'Hunc enim Pater signavit Deus', sound: 'hoonk EH-neem PAH-ter see-NYAH-veet DEH-oos', gloss: 'For God the Father has sealed this one', note: 'gn is ny.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Which remains',
        body: 'qui perit describes the food that is lost. qui permanet describes the food that lasts. The second is the one to work for.',
        lines: [
          { form: 'qui perit', sound: 'kwee PEH-reet', gloss: 'which perishes' },
          { form: 'sed qui permanet in vitam æternam', sound: 'sed kwee per-MAH-net in VEE-tahm eh-TER-nahm', gloss: 'but which remains unto eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command. The Son of Man will give that food. The Father has sealed him.',
        lines: [
          { form: 'Operamini non cibum, qui perit, sed qui permanet in vitam æternam', sound: 'oh-peh-RAH-mee-nee non CHEE-boom, kwee PEH-reet, sed kwee per-MAH-net in VEE-tahm eh-TER-nahm', gloss: 'Work not for the food which perishes, but for that which remains unto eternal life' },
          { form: 'Hunc enim Pater signavit Deus', sound: 'hoonk EH-neem PAH-ter see-NYAH-veet DEH-oos', gloss: 'For God the Father has sealed this one', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between qui perit and qui permanet?', answer: 'qui perit is which perishes. qui permanet is which remains. Both describe the food.' },
      { prompt: 'What does Operamini non cibum, qui perit mean?', answer: 'Do not work for the food which perishes.' },
      { prompt: 'How do you say cibum and signavit?', answer: 'CHEE-boom. c before i is ch. see-NYAH-veet. gn is ny.' },
    ],
  }
}

function theWorkOfGod(): CourseLesson {
  return {
    slug: 'the-work-of-god',
    title: 'The work of God',
    aim: 'Hear ut credatis as that you believe.',
    practices: ['ut credatis in eum, that you believe in him', 'Panem de cælo, bread from heaven'],
    passage: { reference: 'John 6:28–31', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'That you believe',
        body: 'Hoc est opus Dei is this is the work of God. ut credatis spells that work out: that you believe in him whom he sent. The ut-clause tells what the work is.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They said, What shall we do, that we may work the works of God? Say the question, then his answer.',
        lines: [
          { form: 'Quid faciemus ut operemur opera Dei?', sound: 'kweed fah-chee-EH-moos oot oh-peh-REH-moor OH-peh-rah DEH-ee', gloss: 'What shall we do, that we may work the works of God?', note: 'c before i is ch.', href: '/lexicon/L0020' },
          { form: 'Hoc est opus Dei, ut credatis in eum quem misit ille', sound: 'hok est OH-poos DEH-ee, oot kreh-DAH-tees in EH-oom kwem MEE-seet EEL-leh', gloss: 'This is the work of God, that you believe in him whom he sent', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'They ask for a sign, that they may see and believe. Their fathers ate manna in the desert. It is written, He gave them bread from heaven to eat.',
        lines: [
          { form: 'Quod ergo tu facis signum ut videamus et credamus tibi?', sound: 'kwod ER-goh too FAH-chees SEE-nyoom oot vee-deh-AH-moos et kreh-DAH-moos TEE-bee', gloss: 'What sign then do you do, that we may see and believe you?', note: 'gn is ny. c before i is ch.' },
          { form: 'quid operaris?', sound: 'kweed oh-peh-RAH-rees', gloss: 'what do you work?' },
          { form: 'Patres nostri manducaverunt manna in deserto', sound: 'PAH-trehs NOH-stree mahn-doo-kah-VEH-roont MAHN-nah in deh-SER-toh', gloss: 'Our fathers ate manna in the desert', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'That you believe',
        body: 'The work is not a list. It is this: that you believe in the one he sent. ut credatis names the work.',
        lines: [
          { form: 'Hoc est opus Dei', sound: 'hok est OH-poos DEH-ee', gloss: 'This is the work of God', href: '/lexicon/L0020' },
          { form: 'ut credatis in eum quem misit ille', sound: 'oot kreh-DAH-tees in EH-oom kwem MEE-seet EEL-leh', gloss: 'that you believe in him whom he sent' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the written line. c before æ is ch. Bread from heaven, given them to eat.',
        lines: [
          { form: 'sicut scriptum est', sound: 'SEE-koot SKREEP-toom est', gloss: 'as it is written' },
          { form: 'Panem de cælo dedit eis manducare', sound: 'PAH-nem deh CHEH-loh DEH-deet EH-ees mahn-doo-KAH-reh', gloss: 'He gave them bread from heaven to eat', note: 'c before æ is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the work of God in this line?', answer: 'That you believe in him whom he sent. Hoc est opus Dei, ut credatis in eum quem misit ille.' },
      { prompt: 'What does Panem de cælo dedit eis manducare mean?', answer: 'He gave them bread from heaven to eat.' },
      { prompt: 'How do you say cælo?', answer: 'CHEH-loh. c before æ is ch, and æ is eh.' },
    ],
  }
}

function breadOfLife(): CourseLesson {
  return {
    slug: 'bread-of-life',
    title: 'The bread of life',
    aim: 'Hear panis vitæ as the bread of life.',
    practices: ['panis vitæ, the bread of life', 'non esuriet, he will not hunger'],
    passage: { reference: 'John 6:32–35', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Of life',
        body: 'vitæ is of life. panis vitæ is the bread of life. Ego sum panis vitæ is I am the bread of life. Moses did not give the true bread from heaven. My Father gives it.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Amen, amen, I say to you. Moses did not give you the bread from heaven, but my Father gives you the true bread from heaven. Say that.',
        lines: [
          { form: 'non Moyses dedit vobis panem de cælo', sound: 'non MOH-ee-sehs DEH-deet VOH-bees PAH-nem deh CHEH-loh', gloss: 'Moses did not give you the bread from heaven', note: 'c before æ is ch.' },
          { form: 'sed Pater meus dat vobis panem de cælo verum', sound: 'sed PAH-ter MEH-oos daht VOH-bees PAH-nem deh CHEH-loh VEH-room', gloss: 'but my Father gives you the true bread from heaven', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'The bread of God is the one who comes down from heaven and gives life to the world. They ask, Lord, always give us this bread.',
        lines: [
          { form: 'Panis enim Dei est, qui de cælo descendit', sound: 'PAH-nees EH-neem DEH-ee est, kwee deh CHEH-loh deh-SHEN-deet', gloss: 'For the bread of God is he who comes down from heaven', note: 'sc before e is sh.', href: '/lexicon/L0020' },
          { form: 'et dat vitam mundo', sound: 'et daht VEE-tahm MOON-doh', gloss: 'and gives life to the world' },
          { form: 'Domine, semper da nobis panem hunc', sound: 'DOH-mee-neh, SEM-per dah NOH-bees PAH-nem hoonk', gloss: 'Lord, always give us this bread', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The bread of life',
        body: 'vitæ is of life, the of-form. The bread belongs to life. I am that bread.',
        lines: [
          { form: 'Ego sum panis vitæ', sound: 'EH-goh soom PAH-nees VEE-teh', gloss: 'I am the bread of life', note: 'æ is eh.' },
          { form: 'qui venit ad me, non esuriet', sound: 'kwee VEH-neet ahd meh, non eh-soo-REE-et', gloss: 'he who comes to me will not hunger' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And he who believes in me will never thirst. In sitiet the i is the stressed vowel, so ti stays t.',
        lines: [
          { form: 'Ego sum panis vitæ', sound: 'EH-goh soom PAH-nees VEE-teh', gloss: 'I am the bread of life' },
          { form: 'et qui credit in me, non sitiet umquam', sound: 'et kwee KREH-deet in meh, non see-TEE-et OOM-kwahm', gloss: 'and he who believes in me will never thirst', note: 'The i is stressed, so ti stays t.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does panis vitæ mean?', answer: 'The bread of life. vitæ is of life.' },
      { prompt: 'Who gives the true bread from heaven?', answer: 'My Father. non Moyses dedit vobis panem de cælo, sed Pater meus dat vobis panem de cælo verum.' },
      { prompt: 'How do you say sitiet, and why is it not ts?', answer: 'see-TEE-et. The i is the stressed vowel, so ti stays t.' },
    ],
  }
}

function willNotCastOut(): CourseLesson {
  return {
    slug: 'will-not-cast-out',
    title: 'I will not cast him out',
    aim: 'Hear non ejiciam foras as I will not cast him out.',
    practices: ['non ejiciam foras, I will not cast out', 'in novissimo die, on the last day'],
    passage: { reference: 'John 6:36–40', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'I will not cast out',
        body: 'ejiciam is I will cast out. non ejiciam foras is I will not cast him out. foras is outside. The will of the one who sent him is that he lose nothing, but raise it on the last day.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'All that the Father gives me will come to me, and the one who comes to me I will not cast out. Say that.',
        lines: [
          { form: 'Omne quod dat mihi Pater, ad me veniet', sound: 'OM-neh kwod daht MEE-hee PAH-ter, ahd meh veh-NEE-et', gloss: 'All that the Father gives me will come to me', href: '/lexicon/L0031' },
          { form: 'et eum qui venit ad me, non ejiciam foras', sound: 'et EH-oom kwee VEH-neet ahd meh, non eh-YEE-chee-ahm FOH-rahs', gloss: 'and him who comes to me I will not cast out', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'He came down from heaven not to do his own will, but the will of the one who sent him. sc before e is sh in descendi.',
        lines: [
          { form: 'quia descendi de cælo', sound: 'KWEE-ah deh-SHEN-dee deh CHEH-loh', gloss: 'because I came down from heaven', note: 'sc before e is sh. c before æ is ch.' },
          { form: 'non ut faciam voluntatem meam', sound: 'non oot FAH-chee-ahm voh-loon-TAH-tem MEH-ahm', gloss: 'not that I may do my own will', note: 'c before i is ch.' },
          { form: 'sed voluntatem ejus qui misit me', sound: 'sed voh-loon-TAH-tem EH-yoos kwee MEE-seet meh', gloss: 'but the will of him who sent me' },
        ],
      },
      {
        title: 'I will not cast out',
        body: 'eum qui venit is the one who comes, the object. non ejiciam is the promise. foras is out.',
        lines: [
          { form: 'eum qui venit ad me', sound: 'EH-oom kwee VEH-neet ahd meh', gloss: 'him who comes to me' },
          { form: 'non ejiciam foras', sound: 'non eh-YEE-chee-ahm FOH-rahs', gloss: 'I will not cast out', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'This is the will of my Father: that everyone who sees the Son and believes in him may have eternal life, and I will raise him on the last day.',
        lines: [
          { form: 'ut omnis qui videt Filium et credit in eum, habeat vitam æternam', sound: 'oot OM-nees kwee VEE-det FEE-lee-oom et KREH-deet in EH-oom, HAH-beh-aht VEE-tahm eh-TER-nahm', gloss: 'that everyone who sees the Son and believes in him may have eternal life', href: '/lexicon/L0032' },
          { form: 'et ego resuscitabo eum in novissimo die', sound: 'et EH-goh reh-soos-shee-TAH-boh EH-oom in noh-VEES-see-moh DEE-eh', gloss: 'and I will raise him on the last day', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non ejiciam foras mean?', answer: 'I will not cast him out.' },
      { prompt: 'What does in novissimo die mean?', answer: 'On the last day.' },
      { prompt: 'How do you say ejiciam and resuscitabo?', answer: 'eh-YEE-chee-ahm. c before i is ch. reh-soos-shee-TAH-boh. sc before i is sh.' },
    ],
  }
}

function unlessTheFatherDraws(): CourseLesson {
  return {
    slug: 'unless-the-father-draws',
    title: 'Unless the Father draws him',
    aim: 'Hear traxerit as he has drawn.',
    practices: ['nisi Pater traxerit eum, unless the Father has drawn him', 'Nolite murmurare, do not murmur'],
    passage: { reference: 'John 6:41–44', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Has drawn',
        body: 'traxerit is he has drawn. nisi Pater traxerit eum is unless the Father, who sent me, has drawn him. No one can come unless that drawing has happened. x is ks.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews were murmuring about him, because he had said, I am the living bread who came down from heaven. Say that.',
        lines: [
          { form: 'Murmurabant ergo Judæi de illo', sound: 'moor-moo-RAH-bahnt ER-goh yoo-DEH-ee deh EEL-loh', gloss: 'The Jews were therefore murmuring about him', note: 'æ is eh.' },
          { form: 'Ego sum panis vivus, qui de cælo descendi', sound: 'EH-goh soom PAH-nees VEE-voos, kwee deh CHEH-loh deh-SHEN-dee', gloss: 'I am the living bread, who came down from heaven', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They ask whether this is Jesus, the son of Joseph, whose father and mother they know. He says, Do not murmur among yourselves.',
        lines: [
          { form: 'Nonne hic est Jesus filius Joseph', sound: 'NON-neh heek est YEH-soos FEE-lee-oos YOH-sef', gloss: 'Is this not Jesus, the son of Joseph', note: 'ph is f.', href: '/lexicon/L0032' },
          { form: 'cujus nos novimus patrem et matrem', sound: 'KOO-yoos nohs NOH-vee-moos PAH-trem et MAH-trem', gloss: 'whose father and mother we know', href: '/lexicon/L0031' },
          { form: 'Nolite murmurare in invicem', sound: 'noh-LEE-teh moor-moo-RAH-reh in in-VEE-chem', gloss: 'Do not murmur among yourselves', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Unless he has drawn',
        body: 'nisi sets the condition. traxerit looks at the drawing as done. Then he will raise him on the last day.',
        lines: [
          { form: 'nemo potest venire ad me, nisi Pater, qui misit me, traxerit eum', sound: 'NEH-moh POH-test veh-NEE-reh ahd meh, NEE-see PAH-ter, kwee MEE-seet meh, TRAHK-seh-reet EH-oom', gloss: 'no one can come to me unless the Father, who sent me, has drawn him', href: '/lexicon/L0031' },
          { form: 'et ego resuscitabo eum in novissimo die', sound: 'et EH-goh reh-soos-shee-TAH-boh EH-oom in noh-VEES-see-moh DEE-eh', gloss: 'and I will raise him on the last day', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the condition. No one comes unless the Father has drawn him.',
        lines: [
          { form: 'nemo potest venire ad me', sound: 'NEH-moh POH-test veh-NEE-reh ahd meh', gloss: 'no one can come to me' },
          { form: 'nisi Pater, qui misit me, traxerit eum', sound: 'NEE-see PAH-ter, kwee MEE-seet meh, TRAHK-seh-reet EH-oom', gloss: 'unless the Father, who sent me, has drawn him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi Pater traxerit eum mean?', answer: 'Unless the Father has drawn him.' },
      { prompt: 'What does Nolite murmurare in invicem mean?', answer: 'Do not murmur among yourselves.' },
      { prompt: 'How do you say traxerit and descendi?', answer: 'TRAHK-seh-reet. x is ks. deh-SHEN-dee. sc before e is sh.' },
    ],
  }
}

function taughtOfGod(): CourseLesson {
  return {
    slug: 'taught-of-god',
    title: 'Teachable of God',
    aim: 'Hear docibiles Dei as teachable of God.',
    practices: ['docibiles Dei, teachable of God', 'qui audivit a Patre, et didicit, who has heard from the Father, and has learned'],
    passage: { reference: 'John 6:45–48', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Teachable of God',
        body: 'docibiles is teachable. Lewis and Short give docibilis as teachable. Dei is of God. It is written in the prophets, And they shall all be teachable of God. Everyone who has heard from the Father, and has learned, comes to me.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'It is written in the prophets, And they shall all be teachable of God. Say that. c before i is ch in docibiles.',
        lines: [
          { form: 'Est scriptum in prophetis', sound: 'est SKREEP-toom in proh-FEH-tees', gloss: 'It is written in the prophets', note: 'ph is f.' },
          { form: 'Et erunt omnes docibiles Dei', sound: 'et EH-roont OM-nehs doh-CHEE-bee-lehs DEH-ee', gloss: 'And they shall all be teachable of God', note: 'c before i is ch.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'audivit is he has heard. didicit is he has learned. The one who has heard and learned comes to me. c before i is ch in didicit.',
        lines: [
          { form: 'Omnis qui audivit a Patre, et didicit', sound: 'OM-nees kwee ow-DEE-veet ah PAH-treh, et DEE-dee-cheet', gloss: 'Everyone who has heard from the Father, and has learned', note: 'c before i is ch.', href: '/lexicon/L0031' },
          { form: 'venit ad me', sound: 'VEH-neet ahd meh', gloss: 'comes to me' },
          { form: 'qui credit in me, habet vitam æternam', sound: 'kwee KREH-deet in meh, HAH-bet VEE-tahm eh-TER-nahm', gloss: 'he who believes in me has eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Of God',
        body: 'docibiles matches omnes, all of them. Dei names whose teaching it is. Not that anyone has seen the Father, except the one who is from God.',
        lines: [
          { form: 'omnes docibiles Dei', sound: 'OM-nehs doh-CHEE-bee-lehs DEH-ee', gloss: 'all teachable of God', href: '/lexicon/L0020' },
          { form: 'Non quia Patrem vidit quisquam, nisi is, qui est a Deo', sound: 'non KWEE-ah PAH-trem VEE-deet KWEES-kwahm, NEE-see ees, kwee est ah DEH-oh', gloss: 'Not that anyone has seen the Father, except he who is from God', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He has seen the Father. Amen, amen, I say to you: he who believes in me has eternal life. I am the bread of life.',
        lines: [
          { form: 'hic vidit Patrem', sound: 'heek VEE-deet PAH-trem', gloss: 'this one has seen the Father', href: '/lexicon/L0031' },
          { form: 'Ego sum panis vitæ', sound: 'EH-goh soom PAH-nees VEE-teh', gloss: 'I am the bread of life', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does docibiles Dei mean?', answer: 'Teachable of God. docibiles is teachable. Dei is of God.' },
      { prompt: 'Who comes to him?', answer: 'Everyone who has heard from the Father and has learned. Omnis qui audivit a Patre, et didicit, venit ad me.' },
      { prompt: 'How do you say docibiles and didicit?', answer: 'doh-CHEE-bee-lehs and DEE-dee-cheet. c before i is ch.' },
    ],
  }
}

function fleshForTheWorld(): CourseLesson {
  return {
    slug: 'flesh-for-the-world',
    title: 'My flesh for the life of the world',
    aim: 'Hear pro mundi vita as for the life of the world.',
    practices: ['pro mundi vita, for the life of the world', 'caro mea est, is my flesh'],
    passage: { reference: 'John 6:49–52', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'For the life of the world',
        body: 'pro takes vita, the form for for. pro mundi vita is for the life of the world. mundi is of the world. The bread which I will give is my flesh, for the life of the world.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Your fathers ate manna in the desert, and they died. This is the bread coming down from heaven, so that if anyone eats of it, he may not die. Say that.',
        lines: [
          { form: 'Patres vestri manducaverunt manna in deserto, et mortui sunt', sound: 'PAH-trehs VEHS-tree mahn-doo-kah-VEH-roont MAHN-nah in deh-SER-toh, et MOR-too-ee soont', gloss: 'Your fathers ate manna in the desert, and died', href: '/lexicon/L0031' },
          { form: 'ut si quis ex ipso manducaverit, non moriatur', sound: 'oot see kwees eks EEP-soh mahn-doo-KAH-veh-reet, non moh-ree-AH-toor', gloss: 'so that if anyone eats of it, he may not die' },
        ],
      },
      {
        title: 'The words',
        body: 'I am the living bread who came down from heaven. If anyone eats of this bread, he will live forever.',
        lines: [
          { form: 'Ego sum panis vivus, qui de cælo descendi', sound: 'EH-goh soom PAH-nees VEE-voos, kwee deh CHEH-loh deh-SHEN-dee', gloss: 'I am the living bread, who came down from heaven', note: 'sc before e is sh.' },
          { form: 'Si quis manducaverit ex hoc pane, vivet in æternum', sound: 'see kwees mahn-doo-KAH-veh-reet eks hok PAH-neh, VEE-vet in eh-TER-noom', gloss: 'If anyone eats of this bread, he will live forever', note: 'æ is eh.' },
          { form: 'panis quem ego dabo', sound: 'PAH-nees kwem EH-goh DAH-boh', gloss: 'the bread which I will give' },
        ],
      },
      {
        title: 'For the life of the world',
        body: 'caro mea is my flesh, the subject with est. pro mundi vita tells the purpose of the gift. c in caro is k, because a follows.',
        lines: [
          { form: 'caro mea est pro mundi vita', sound: 'KAH-roh MEH-ah est proh MOON-dee VEE-tah', gloss: 'is my flesh for the life of the world', href: '/lexicon/L0002' },
          { form: 'pro mundi vita', sound: 'proh MOON-dee VEE-tah', gloss: 'for the life of the world' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the gift. The bread I will give is my flesh, for the life of the world.',
        lines: [
          { form: 'et panis quem ego dabo, caro mea est pro mundi vita', sound: 'et PAH-nees kwem EH-goh DAH-boh, KAH-roh MEH-ah est proh MOON-dee VEE-tah', gloss: 'and the bread which I will give is my flesh for the life of the world', href: '/lexicon/L0002' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does pro mundi vita mean?', answer: 'For the life of the world. pro takes vita. mundi is of the world.' },
      { prompt: 'What is the bread he will give?', answer: 'My flesh. caro mea est.' },
      { prompt: 'How do you say caro, and why is the c a k?', answer: 'KAH-roh. c before a is k. The ch sound is c before e, i, ae, or oe.' },
    ],
  }
}

function unlessYouEat(): CourseLesson {
  return {
    slug: 'unless-you-eat',
    title: 'Unless you eat',
    aim: 'Hear nisi manducaveritis as unless you eat.',
    practices: ['manducaveritis, you eat', 'non habebitis vitam, you will not have life'],
    passage: { reference: 'John 6:53–56 (English 6:52–55)', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Unless you eat',
        body: 'manducaveritis is you eat, looking at the eating as done. habebitis is you will have. Unless you eat the flesh of the Son of Man and drink his blood, you will not have life in you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews strove among themselves, saying, How can this man give us his flesh to eat? Say his answer.',
        lines: [
          { form: 'Quomodo potest hic nobis carnem suam dare ad manducandum?', sound: 'KWOH-moh-doh POH-test heek NOH-bees KAR-nem SOO-ahm DAH-reh ahd mahn-doo-KAHN-doom', gloss: 'How can this man give us his flesh to eat?', href: '/lexicon/L0002' },
          { form: 'nisi manducaveritis carnem Filii hominis, et biberitis ejus sanguinem', sound: 'NEE-see mahn-doo-kah-veh-REE-tees KAR-nem FEE-lee-ee HOH-mee-nees, et bee-beh-REE-tees EH-yoos SAHN-gwee-nem', gloss: 'unless you eat the flesh of the Son of Man, and drink his blood', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'non habebitis is you will not have. vitam in vobis is life in you. The one who eats and drinks has eternal life.',
        lines: [
          { form: 'non habebitis vitam in vobis', sound: 'non hah-BEH-bee-tees VEE-tahm in VOH-bees', gloss: 'you will not have life in you' },
          { form: 'Qui manducat meam carnem, et bibit meum sanguinem', sound: 'kwee mahn-DOO-kaht MEH-ahm KAR-nem, et BEE-beet MEH-oom SAHN-gwee-nem', gloss: 'He who eats my flesh and drinks my blood', href: '/lexicon/L0002' },
          { form: 'habet vitam æternam', sound: 'HAH-bet VEE-tahm eh-TER-nahm', gloss: 'has eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Unless you eat',
        body: 'nisi manducaveritis is the condition. non habebitis is what follows if it is not met. The eating is looked at as complete. The having is still to come.',
        lines: [
          { form: 'nisi manducaveritis carnem Filii hominis', sound: 'NEE-see mahn-doo-kah-veh-REE-tees KAR-nem FEE-lee-ee HOH-mee-nees', gloss: 'unless you eat the flesh of the Son of Man' },
          { form: 'non habebitis vitam in vobis', sound: 'non hah-BEH-bee-tees VEE-tahm in VOH-bees', gloss: 'you will not have life in you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'For my flesh is truly food, and my blood is truly drink. And I will raise him on the last day.',
        lines: [
          { form: 'Caro enim mea vere est cibus', sound: 'KAH-roh EH-neem MEH-ah VEH-reh est CHEE-boos', gloss: 'For my flesh is truly food', note: 'c before i is ch.', href: '/lexicon/L0002' },
          { form: 'et sanguis meus, vere est potus', sound: 'et SAHN-gwees MEH-oos, VEH-reh est POH-toos', gloss: 'and my blood is truly drink' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi manducaveritis carnem Filii hominis mean?', answer: 'Unless you eat the flesh of the Son of Man.' },
      { prompt: 'What follows if they do not?', answer: 'You will not have life in you. non habebitis vitam in vobis.' },
      { prompt: 'How do you say cibus?', answer: 'CHEE-boos. c before i is ch.' },
    ],
  }
}

function abidesInMe(): CourseLesson {
  return {
    slug: 'abides-in-me',
    title: 'He abides in me',
    aim: 'Hear propter Patrem as because of the Father.',
    practices: ['in me manet, he remains in me', 'propter Patrem, because of the Father'],
    passage: { reference: 'John 6:57–60 (English 6:56–59)', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Because of the Father',
        body: 'propter takes the object form. propter Patrem is because of the Father. propter me is because of me. As the living Father sent me, and I live because of the Father, so he who eats me will live because of me.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He who eats my flesh and drinks my blood remains in me, and I in him. Say that.',
        lines: [
          { form: 'qui manducat meam carnem et bibit meum sanguinem', sound: 'kwee mahn-DOO-kaht MEH-ahm KAR-nem et BEE-beet MEH-oom SAHN-gwee-nem', gloss: 'he who eats my flesh and drinks my blood', href: '/lexicon/L0002' },
          { form: 'in me manet, et ego in illo', sound: 'in meh MAH-net, et EH-goh in EEL-loh', gloss: 'remains in me, and I in him' },
        ],
      },
      {
        title: 'The words',
        body: 'vivens Pater is the living Father. vivo is I live. The bread that came down from heaven is not like the manna.',
        lines: [
          { form: 'Sicut misit me vivens Pater', sound: 'SEE-koot MEE-seet meh VEE-vens PAH-ter', gloss: 'As the living Father sent me', href: '/lexicon/L0031' },
          { form: 'et ego vivo propter Patrem', sound: 'et EH-goh VEE-voh PROP-ter PAH-trem', gloss: 'and I live because of the Father', href: '/lexicon/L0031' },
          { form: 'et qui manducat me, et ipse vivet propter me', sound: 'et kwee mahn-DOO-kaht meh, et EEP-seh VEE-vet PROP-ter meh', gloss: 'he also who eats me will live because of me' },
        ],
      },
      {
        title: 'Because of the Father',
        body: 'propter Patrem names the cause. Patrem is the object form after propter. The same propter me names why the one who eats will live.',
        lines: [
          { form: 'propter Patrem', sound: 'PROP-ter PAH-trem', gloss: 'because of the Father', href: '/lexicon/L0031' },
          { form: 'vivet propter me', sound: 'VEE-vet PROP-ter meh', gloss: 'he will live because of me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'This is the bread that came down from heaven. He who eats this bread will live forever. He said these things teaching in the synagogue at Capernaum.',
        lines: [
          { form: 'Qui manducat hunc panem, vivet in æternum', sound: 'kwee mahn-DOO-kaht hoonk PAH-nem, VEE-vet in eh-TER-noom', gloss: 'He who eats this bread will live forever', note: 'æ is eh.' },
          { form: 'Hæc dixit in synagoga docens, in Capharnaum', sound: 'hek DEEK-seet in see-nah-GOH-gah DOH-chens, in kah-far-NAH-oom', gloss: 'He said these things teaching in the synagogue, in Capernaum', note: 'ph is f. g before o is hard.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does propter Patrem mean?', answer: 'Because of the Father. propter takes the object form.' },
      { prompt: 'What does in me manet, et ego in illo mean?', answer: 'He remains in me, and I in him.' },
      { prompt: 'What form is Patrem after propter?', answer: 'The object form. propter Patrem is because of the Father.' },
    ],
  }
}

function aHardSaying(): CourseLesson {
  return {
    slug: 'a-hard-saying',
    title: 'A hard saying',
    aim: 'Hear caro non prodest quidquam as the flesh profits nothing.',
    practices: ['Durus est hic sermo, this saying is hard', 'Spiritus est qui vivificat, it is the Spirit who gives life'],
    passage: { reference: 'John 6:61–64 (English 6:60–63)', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Profits nothing',
        body: 'prodest is profits. quidquam is anything. caro non prodest quidquam is the flesh profits nothing. The Spirit is the one who gives life. The words he has spoken are spirit and life.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Many of his disciples, hearing this, said, This saying is hard, and who can hear it? Say that.',
        lines: [
          { form: 'Durus est hic sermo', sound: 'DOO-roos est heek SER-moh', gloss: 'This saying is hard', href: '/lexicon/L0039' },
          { form: 'et quis potest eum audire?', sound: 'et kwees POH-test EH-oom ow-DEE-reh', gloss: 'and who can hear it?' },
        ],
      },
      {
        title: 'The words',
        body: 'He knew they were murmuring. Does this shock you? What if you see the Son of Man going up where he was before? z in scandalizat is dz.',
        lines: [
          { form: 'Sciens autem Jesus apud semetipsum', sound: 'SHEE-ens OW-tem YEH-soos AH-pood seh-meh-TEEP-soom', gloss: 'But Jesus, knowing within himself', note: 'sc before i is sh.' },
          { form: 'Hoc vos scandalizat?', sound: 'hok vohs skahn-dah-LEE-dzaht', gloss: 'Does this shock you?', note: 'z is dz.' },
          { form: 'Filium hominis ascendentem ubi erat prius', sound: 'FEE-lee-oom HOH-mee-nees ah-shen-DEN-tem OO-bee EH-raht PREE-oos', gloss: 'the Son of Man going up where he was before', note: 'sc before e is sh.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Profits nothing',
        body: 'Spiritus is the one who gives life. caro, the flesh, does not profit anything. The contrast is the point of the saying.',
        lines: [
          { form: 'Spiritus est qui vivificat', sound: 'SPEE-ree-toos est kwee vee-vee-FEE-kaht', gloss: 'It is the Spirit who gives life', href: '/lexicon/L0015' },
          { form: 'caro non prodest quidquam', sound: 'KAH-roh non PROH-dest KWEED-kwahm', gloss: 'the flesh profits nothing', href: '/lexicon/L0002' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The words I have spoken to you are spirit and life.',
        lines: [
          { form: 'verba quæ ego locutus sum vobis, spiritus et vita sunt', sound: 'VER-bah kweh EH-goh loh-KOO-toos soom VOH-bees, SPEE-ree-toos et VEE-tah soont', gloss: 'the words which I have spoken to you are spirit and life', href: '/lexicon/L0001' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does caro non prodest quidquam mean?', answer: 'The flesh profits nothing.' },
      { prompt: 'What does Durus est hic sermo mean?', answer: 'This saying is hard.' },
      { prompt: 'How do you say Sciens and scandalizat?', answer: 'SHEE-ens. sc before i is sh. skahn-dah-LEE-dzaht. z is dz.' },
    ],
  }
}

function manyWentBack(): CourseLesson {
  return {
    slug: 'many-went-back',
    title: 'Many went back',
    aim: 'Hear traditurus esset as he was going to betray.',
    practices: ['traditurus esset, he was going to betray', 'abierunt retro, they went back'],
    passage: { reference: 'John 6:65–68 (English 6:64–67)', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Going to betray',
        body: 'traditurus is going to betray. esset is he was. quis traditurus esset eum is who was going to betray him. He knew from the beginning who they were who did not believe, and who was going to betray him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'But there are some of you who do not believe. For Jesus knew from the beginning who they were who did not believe. Say that.',
        lines: [
          { form: 'Sed sunt quidam ex vobis qui non credunt', sound: 'sed soont KWEE-dahm eks VOH-bees kwee non KREH-doont', gloss: 'But there are some of you who do not believe' },
          { form: 'Sciebat enim ab initio Jesus qui essent non credentes', sound: 'shee-EH-baht EH-neem ahb ee-NEE-tsee-oh YEH-soos kwee EHS-sent non kreh-DEN-tehs', gloss: 'For Jesus knew from the beginning who they were who did not believe', note: 'sc before i is sh. ti before a vowel is ts.' },
        ],
      },
      {
        title: 'The words',
        body: 'For this reason he had said that no one can come to him unless it has been given him by his Father. Many of his disciples went back.',
        lines: [
          { form: 'nemo potest venire ad me, nisi fuerit ei datum a Patre meo', sound: 'NEH-moh POH-test veh-NEE-reh ahd meh, NEE-see FOO-eh-reet EH-ee DAH-toom ah PAH-treh MEH-oh', gloss: 'no one can come to me unless it has been given him by my Father', href: '/lexicon/L0031' },
          { form: 'multi discipulorum ejus abierunt retro', sound: 'MOOL-tee dee-shee-poo-LOH-room EH-yoos ah-bee-EH-roont REH-troh', gloss: 'many of his disciples went back', note: 'sc before i is sh.' },
          { form: 'et jam non cum illo ambulabant', sound: 'et yahm non koom EEL-loh ahm-boo-LAH-bahnt', gloss: 'and no longer walked with him' },
        ],
      },
      {
        title: 'Going to betray',
        body: 'traditurus names what was still to come. esset puts it in the past of his knowing. He already knew who would betray him.',
        lines: [
          { form: 'quis traditurus esset eum', sound: 'kwees trah-dee-TOO-roos EHS-set EH-oom', gloss: 'who was going to betray him' },
          { form: 'qui essent non credentes', sound: 'kwee EHS-sent non kreh-DEN-tehs', gloss: 'who were the ones not believing' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Jesus said to the twelve, Do you also want to go away?',
        lines: [
          { form: 'Dixit ergo Jesus ad duodecim', sound: 'DEEK-seet ER-goh YEH-soos ahd doo-OH-deh-cheem', gloss: 'Jesus therefore said to the twelve', note: 'c before i is ch.' },
          { form: 'Numquid et vos vultis abire?', sound: 'NOOM-kweed et vohs VOOL-tees ah-BEE-reh', gloss: 'Do you also want to go away?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quis traditurus esset eum mean?', answer: 'Who was going to betray him. traditurus is going to betray. esset is he was.' },
      { prompt: 'What does multi discipulorum ejus abierunt retro mean?', answer: 'Many of his disciples went back.' },
      { prompt: 'How do you say initio?', answer: 'ee-NEE-tsee-oh. ti before a vowel is ts.' },
    ],
  }
}

function toWhomShallWeGo(): CourseLesson {
  return {
    slug: 'to-whom-shall-we-go',
    title: 'To whom shall we go?',
    aim: 'Hear ad quem ibimus as to whom shall we go.',
    practices: ['ad quem ibimus, to whom shall we go', 'verba vitæ æternæ habes, you have the words of eternal life'],
    passage: { reference: 'John 6:69–72 (English 6:68–71)', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'To whom',
        body: 'ad quem is to whom. ibimus is we shall go. ad quem ibimus is to whom shall we go? Peter says the Lord has the words of eternal life. They have believed and known that he is the Christ, the Son of God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Simon Peter answered, Lord, to whom shall we go? You have the words of eternal life. Say that.',
        lines: [
          { form: 'Domine, ad quem ibimus?', sound: 'DOH-mee-neh, ahd kwem EE-bee-moos', gloss: 'Lord, to whom shall we go?', href: '/lexicon/L0019' },
          { form: 'verba vitæ æternæ habes', sound: 'VER-bah VEE-teh eh-TER-neh HAH-behs', gloss: 'you have the words of eternal life', note: 'æ is eh.', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'The words',
        body: 'credidimus is we have believed. cognovimus is we have known. gn is ny. Christus is the Christ, and ch is k.',
        lines: [
          { form: 'et nos credidimus, et cognovimus', sound: 'et nohs kreh-DEE-dee-moos, et koh-NYOH-vee-moos', gloss: 'and we have believed, and have known', note: 'gn is ny.' },
          { form: 'quia tu es Christus Filius Dei', sound: 'KWEE-ah too ehs KREE-stoos FEE-lee-oos DEH-ee', gloss: 'that you are the Christ, the Son of God', note: 'ch is k.', href: '/lexicon/L0021' },
          { form: 'Nonne ego vos duodecim elegi', sound: 'NON-neh EH-goh vohs doo-OH-deh-cheem eh-LEH-jee', gloss: 'Did I not choose you twelve', note: 'c before i is ch. g before i is j.' },
        ],
      },
      {
        title: 'To whom',
        body: 'ad quem asks for a person. There is no one else to go to. The words of eternal life are his.',
        lines: [
          { form: 'ad quem ibimus', sound: 'ahd kwem EE-bee-moos', gloss: 'to whom shall we go' },
          { form: 'verba vitæ æternæ habes', sound: 'VER-bah VEE-teh eh-TER-neh HAH-behs', gloss: 'you have the words of eternal life', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He was speaking of Judas, son of Simon Iscariot. For this one was going to betray him, though he was one of the twelve.',
        lines: [
          { form: 'et ex vobis unus diabolus est', sound: 'et eks VOH-bees OO-noos dee-AH-boh-loos est', gloss: 'and one of you is a devil' },
          { form: 'hic enim erat traditurus eum, cum esset unus ex duodecim', sound: 'heek EH-neem EH-raht trah-dee-TOO-roos EH-oom, koom EHS-set OO-noos eks doo-OH-deh-cheem', gloss: 'for this one was going to betray him, though he was one of the twelve', note: 'c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Domine, ad quem ibimus mean?', answer: 'Lord, to whom shall we go?' },
      { prompt: 'What does verba vitæ æternæ habes mean?', answer: 'You have the words of eternal life.' },
      { prompt: 'How do you say cognovimus and elegi?', answer: 'koh-NYOH-vee-moos. gn is ny. eh-LEH-jee. g before i is j.' },
    ],
  }
}

function intoGalilee(): CourseLesson {
  return {
    slug: 'into-galilee',
    title: 'Into Galilee',
    aim: 'Hear in Galilæam as into Galilee.',
    practices: ['in Galilæam, into Galilee', 'non enim volebat, for he was not willing'],
    passage: { reference: 'John 7:1–2', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Into',
        body: 'in with Galilæam, the object form, is into Galilee. in with Judæam is into Judea. He was walking into Galilee, for he was not willing to walk into Judea, because the Jews were seeking to kill him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After these things Jesus was walking into Galilee. Say the line. enim gives the reason.',
        lines: [
          { form: 'Post hæc autem ambulabat Jesus in Galilæam', sound: 'post hek OW-tem ahm-boo-LAH-baht YEH-soos in gah-lee-LEH-ahm', gloss: 'After these things Jesus was walking into Galilee', note: 'æ is eh.' },
          { form: 'non enim volebat in Judæam ambulare', sound: 'non EH-neem voh-LEH-baht in yoo-DEH-ahm ahm-boo-LAH-reh', gloss: 'for he was not willing to walk into Judea', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'The Jews were seeking to kill him. The feast of the Jews, Tabernacles, was near. sc before e is sh in Scenopegia, and g before i is j.',
        lines: [
          { form: 'quia quærebant eum Judæi interficere', sound: 'KWEE-ah kweh-REH-bahnt EH-oom yoo-DEH-ee in-ter-FEE-cheh-reh', gloss: 'because the Jews were seeking to kill him', note: 'æ is eh. c before e is ch.' },
          { form: 'Erat autem in proximo dies festus Judæorum, Scenopegia', sound: 'EH-rat OW-tem in PROK-see-moh DEE-ehs FEHS-toos yoo-deh-OH-room, sheh-noh-PEH-jee-ah', gloss: 'Now the feast of the Jews, Tabernacles, was near', note: 'sc before e is sh. g before i is j.' },
        ],
      },
      {
        title: 'Into Galilee',
        body: 'Galilæam is the object form, so in means into. The same in Judæam is into Judea. He goes into one, and will not go into the other.',
        lines: [
          { form: 'in Galilæam', sound: 'in gah-lee-LEH-ahm', gloss: 'into Galilee', note: 'æ is eh.' },
          { form: 'in Judæam ambulare', sound: 'in yoo-DEH-ahm ahm-boo-LAH-reh', gloss: 'to walk into Judea' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the reason, then the feast.',
        lines: [
          { form: 'non enim volebat in Judæam ambulare, quia quærebant eum Judæi interficere', sound: 'non EH-neem voh-LEH-baht in yoo-DEH-ahm ahm-boo-LAH-reh, KWEE-ah kweh-REH-bahnt EH-oom yoo-DEH-ee in-ter-FEE-cheh-reh', gloss: 'for he was not willing to walk into Judea, because the Jews were seeking to kill him' },
          { form: 'dies festus Judæorum, Scenopegia', sound: 'DEE-ehs FEHS-toos yoo-deh-OH-room, sheh-noh-PEH-jee-ah', gloss: 'the feast of the Jews, Tabernacles' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in Galilæam mean?', answer: 'Into Galilee. in with the object form means into.' },
      { prompt: 'Why would he not walk into Judea?', answer: 'Because the Jews were seeking to kill him. non enim volebat in Judæam ambulare, quia quærebant eum Judæi interficere.' },
      { prompt: 'How do you say Scenopegia?', answer: 'sheh-noh-PEH-jee-ah. sc before e is sh, and g before i is j.' },
    ],
  }
}

function inSecret(): CourseLesson {
  return {
    slug: 'in-secret',
    title: 'In secret',
    aim: 'Hear in occulto as in secret.',
    practices: ['in occulto, in secret', 'in palam esse, to be in public'],
    passage: { reference: 'John 7:3–5', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'In secret',
        body: 'in occulto is in secret. occulto is the in-form. His brothers say no one does anything in secret and seeks himself to be in public. If you do these things, show yourself to the world.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'His brothers said to him, Leave here and go into Judea, so that your disciples also may see your works. Say the command. Transi and vade are said to one.',
        lines: [
          { form: 'Dixerunt autem ad eum fratres ejus', sound: 'deek-SEH-roont OW-tem ahd EH-oom FRAH-trehs EH-yoos', gloss: 'So his brothers said to him' },
          { form: 'Transi hinc, et vade in Judæam', sound: 'TRAHN-see heenk, et VAH-deh in yoo-DEH-ahm', gloss: 'Leave here, and go into Judea', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'ut et discipuli tui videant is so that your disciples also may see. quippe strengthens the next claim. For no one does a thing in secret.',
        lines: [
          { form: 'ut et discipuli tui videant opera tua, quæ facis', sound: 'oot et dee-SHEE-poo-lee TOO-ee VEE-deh-ahnt OH-peh-rah TOO-ah, kweh FAH-chees', gloss: 'so that your disciples also may see the works which you do', note: 'sc before i is sh. c before i is ch.' },
          { form: 'Nemo quippe in occulto quid facit', sound: 'NEH-moh KWEEP-peh in ohk-KOOL-toh kweed FAH-cheet', gloss: 'For no one does anything in secret', note: 'c before i is ch.' },
          { form: 'si hæc facis, manifesta teipsum mundo', sound: 'see hek FAH-chees, mah-nee-FEHS-tah teh-EEP-soom MOON-doh', gloss: 'if you do these things, show yourself to the world' },
        ],
      },
      {
        title: 'In secret',
        body: 'in occulto is where the work would be hidden. in palam esse is to be in public. The brothers want the works seen.',
        lines: [
          { form: 'in occulto', sound: 'in ohk-KOOL-toh', gloss: 'in secret' },
          { form: 'et quærit ipse in palam esse', sound: 'et KWEH-reet EEP-seh in PAH-lahm EHS-seh', gloss: 'and seeks himself to be in public' },
        ],
      },
      {
        title: 'Say it again',
        body: 'For not even his brothers believed in him.',
        lines: [
          { form: 'Neque enim fratres ejus credebant in eum', sound: 'NEH-kweh EH-neem FRAH-trehs EH-yoos kreh-DEH-bahnt in EH-oom', gloss: 'For not even his brothers believed in him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in occulto mean?', answer: 'In secret. occulto is the in-form.' },
      { prompt: 'What does si hæc facis, manifesta teipsum mundo mean?', answer: 'If you do these things, show yourself to the world.' },
      { prompt: 'What does Neque enim fratres ejus credebant in eum mean?', answer: 'For not even his brothers believed in him.' },
    ],
  }
}

function notYetMyTime(): CourseLesson {
  return {
    slug: 'not-yet-my-time',
    title: 'Not yet my time',
    aim: 'Hear nondum advenit as has not yet come.',
    practices: ['nondum advenit, has not yet come', 'tempus vestrum semper est paratum, your time is always ready'],
    passage: { reference: 'John 7:6–9', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Not yet',
        body: 'nondum is not yet. tempus meum nondum advenit is my time has not yet come. tempus autem vestrum semper est paratum is but your time is always ready. He stayed in Galilee.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus says to them, My time has not yet come, but your time is always ready. Say that.',
        lines: [
          { form: 'Tempus meum nondum advenit', sound: 'TEM-poos MEH-oom NON-doom AHD-veh-neet', gloss: 'My time has not yet come' },
          { form: 'tempus autem vestrum semper est paratum', sound: 'TEM-poos OW-tem VEHS-troom SEM-per est pah-RAH-toom', gloss: 'but your time is always ready' },
        ],
      },
      {
        title: 'The words',
        body: 'The world cannot hate you. It hates me, because I bear witness about it that its works are evil. You go up to this feast. I am not going up to this feast, because my time is not yet fulfilled.',
        lines: [
          { form: 'Non potest mundus odisse vos', sound: 'non POH-test MOON-doos oh-DEES-seh vohs', gloss: 'The world cannot hate you' },
          { form: 'me autem odit, quia ego testimonium perhibeo de illo', sound: 'meh OW-tem OH-deet, KWEE-ah EH-goh tehs-tee-MOH-nee-oom per-HEE-beh-oh deh EEL-loh', gloss: 'but it hates me, because I bear witness about it' },
          { form: 'quod opera ejus mala sunt', sound: 'kwod OH-peh-rah EH-yoos MAH-lah soont', gloss: 'that its works are evil' },
        ],
      },
      {
        title: 'Not yet',
        body: 'nondum keeps the time from being now. My time has not yet come. My time is not yet fulfilled. Your time is always ready.',
        lines: [
          { form: 'nondum advenit', sound: 'NON-doom AHD-veh-neet', gloss: 'has not yet come' },
          { form: 'quia meum tempus nondum impletum est', sound: 'KWEE-ah MEH-oom TEM-poos NON-doom eem-PLEH-toom est', gloss: 'because my time is not yet fulfilled' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You go up to this feast. When he had said these things, he stayed in Galilee. in Galilæa is in Galilee, the where-form.',
        lines: [
          { form: 'Vos ascendite ad diem festum hunc, ego autem non ascendo ad diem festum istum', sound: 'vohs ah-SHEN-dee-teh ahd DEE-em FEHS-toom hoonk, EH-goh OW-tem non ah-SHEN-doh ahd DEE-em FEHS-toom EES-toom', gloss: 'You go up to this feast, but I am not going up to this feast', note: 'sc before e is sh.' },
          { form: 'Hæc cum dixisset, ipse mansit in Galilæa', sound: 'hek koom deek-SEES-set, EEP-seh MAHN-seet in gah-lee-LEH-ah', gloss: 'When he had said these things, he stayed in Galilee', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tempus meum nondum advenit mean?', answer: 'My time has not yet come.' },
      { prompt: 'What is the difference between tempus meum and tempus vestrum?', answer: 'My time has not yet come. Your time is always ready.' },
      { prompt: 'How do you say ascendite?', answer: 'ah-SHEN-dee-teh. sc before e is sh.' },
    ],
  }
}

function asItWereInSecret(): CourseLesson {
  return {
    slug: 'as-it-were-in-secret',
    title: 'As it were in secret',
    aim: 'Hear quasi in occulto as as it were in secret.',
    practices: ['quasi in occulto, as it were in secret', 'Nemo tamen, yet no one'],
    passage: { reference: 'John 7:10–13', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'As it were',
        body: 'quasi is as it were. non manifeste, sed quasi in occulto is not openly, but as it were in secret. tamen is yet. Yet no one was speaking openly about him, because of fear of the Jews.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When his brothers had gone up, then he also went up to the feast, not openly, but as it were in secret. Say that.',
        lines: [
          { form: 'Ut autem ascenderunt fratres ejus, tunc et ipse ascendit ad diem festum', sound: 'oot OW-tem ah-shen-DEH-roont FRAH-trehs EH-yoos, toonk et EEP-seh ah-SHEN-deet ahd DEE-em FEHS-toom', gloss: 'When his brothers had gone up, then he also went up to the feast', note: 'sc before e is sh.' },
          { form: 'non manifeste, sed quasi in occulto', sound: 'non mah-nee-FEHS-teh, sed KWAH-see in ohk-KOOL-toh', gloss: 'not openly, but as it were in secret' },
        ],
      },
      {
        title: 'The words',
        body: 'The Jews were seeking him at the feast and saying, Where is he? There was much murmuring in the crowd about him.',
        lines: [
          { form: 'Ubi est ille?', sound: 'OO-bee est EEL-leh', gloss: 'Where is he?' },
          { form: 'Et murmur multum erat in turba de eo', sound: 'et MOOR-moor MOOL-toom EH-raht in TOOR-bah deh EH-oh', gloss: 'And there was much murmuring in the crowd about him' },
          { form: 'Quia bonus est', sound: 'KWEE-ah BOH-noos est', gloss: 'He is good' },
        ],
      },
      {
        title: 'As it were in secret',
        body: 'quasi softens in occulto. He did go up. He did not go up in the open way. Some said he was good. Others said, No, but he leads the crowds astray.',
        lines: [
          { form: 'quasi in occulto', sound: 'KWAH-see in ohk-KOOL-toh', gloss: 'as it were in secret' },
          { form: 'Non, sed seducit turbas', sound: 'non, sed seh-DOO-cheet TOOR-bahs', gloss: 'No, but he leads the crowds astray', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Yet no one was speaking openly about him, because of fear of the Jews. tamen is yet.',
        lines: [
          { form: 'Nemo tamen palam loquebatur de illo propter metum Judæorum', sound: 'NEH-moh TAH-men PAH-lahm loh-kweh-BAH-toor deh EEL-loh PROP-ter MEH-toom yoo-deh-OH-room', gloss: 'Yet no one was speaking openly about him, because of fear of the Jews', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quasi in occulto mean?', answer: 'As it were in secret.' },
      { prompt: 'What does Nemo tamen palam loquebatur de illo mean?', answer: 'Yet no one was speaking openly about him.' },
      { prompt: 'How do you say seducit?', answer: 'seh-DOO-cheet. c before i is ch.' },
    ],
  }
}

function whetherFromGod(): CourseLesson {
  return {
    slug: 'whether-from-god',
    title: 'Whether it is from God',
    aim: 'Hear utrum ex Deo sit, an as whether it is from God, or.',
    practices: ['utrum ... an, whether ... or', 'Mea doctrina non est mea, my teaching is not mine'],
    passage: { reference: 'John 7:14–18', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Whether or',
        body: 'utrum ... an is whether ... or. cognoscet utrum ex Deo sit, an ego a meipso loquar is he will know whether it is from God, or whether I speak from myself. gn in cognoscet is ny.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'About the middle of the feast Jesus went up into the temple and was teaching. The Jews wondered, How does this man know letters, though he has not learned? Say the question. sc before i is sh in scit.',
        lines: [
          { form: 'Jam autem die festo mediante, ascendit Jesus in templum, et docebat', sound: 'yahm OW-tem DEE-eh FEHS-toh meh-dee-AHN-teh, ah-SHEN-deet YEH-soos in TEM-ploom, et doh-CHEH-baht', gloss: 'Now about the middle of the feast, Jesus went up into the temple and was teaching', note: 'sc before e is sh. c before e is ch.' },
          { form: 'Quomodo hic litteras scit, cum non didicerit?', sound: 'KWOH-moh-doh heek LIT-teh-rahs sheet, koom non dee-DEE-cheh-reet', gloss: 'How does this man know letters, though he has not learned?', note: 'sc before i is sh. c before e is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'My teaching is not mine, but his who sent me. He who speaks from himself seeks his own glory. gloria is glory.',
        lines: [
          { form: 'Mea doctrina non est mea, sed ejus qui misit me', sound: 'MEH-ah dok-TREE-nah non est MEH-ah, sed EH-yoos kwee MEE-seet meh', gloss: 'My teaching is not mine, but his who sent me' },
          { form: 'Qui a semetipso loquitur, gloriam propriam quærit', sound: 'kwee ah seh-meh-TEEP-soh LOH-kwee-toor, GLOH-ree-ahm PROH-pree-ahm KWEH-reet', gloss: 'He who speaks from himself seeks his own glory', href: '/lexicon/L0034' },
          { form: 'hic verax est, et injustitia in illo non est', sound: 'heek VEH-rahks est, et in-yoos-TEE-tsee-ah in EEL-loh non est', gloss: 'this one is true, and injustice is not in him', note: 'ti before a vowel is ts. The i of that ti is not stressed.' },
        ],
      },
      {
        title: 'Whether or',
        body: 'utrum opens the question. an gives the other side. If anyone wills to do his will, he will know which of the two it is.',
        lines: [
          { form: 'cognoscet de doctrina, utrum ex Deo sit, an ego a meipso loquar', sound: 'koh-NYOH-sket deh dok-TREE-nah, OO-troom eks DEH-oh seet, ahn EH-goh ah meh-EEP-soh LOH-kwar', gloss: 'he will know about the teaching, whether it is from God, or I speak from myself', note: 'gn is ny.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He who seeks the glory of the one who sent him, this one is true.',
        lines: [
          { form: 'qui autem quærit gloriam ejus qui misit eum, hic verax est', sound: 'kwee OW-tem KWEH-reet GLOH-ree-ahm EH-yoos kwee MEE-seet EH-oom, heek VEH-rahks est', gloss: 'but he who seeks the glory of him who sent him, this one is true', href: '/lexicon/L0034' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does utrum ex Deo sit, an ego a meipso loquar mean?', answer: 'Whether it is from God, or I speak from myself.' },
      { prompt: 'What does Mea doctrina non est mea mean?', answer: 'My teaching is not mine.' },
      { prompt: 'How do you say scit and cognoscet?', answer: 'sheet. sc before i is sh. koh-NYOH-sket. gn is ny.' },
    ],
  }
}

function accordingToTheFace(): CourseLesson {
  return {
    slug: 'according-to-the-face',
    title: 'According to the face',
    aim: 'Hear secundum faciem as according to the face.',
    practices: ['secundum faciem, according to the face', 'justum judicium judicate, judge just judgment'],
    passage: { reference: 'John 7:19–24', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'According to',
        body: 'secundum takes the object form. secundum faciem is according to the face. Do not judge according to the face, but judge just judgment. lex is the law.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Did not Moses give you the law, and none of you does the law? Why do you seek to kill me? The crowd says, You have a demon. Say that.',
        lines: [
          { form: 'Nonne Moyses dedit vobis legem: et nemo ex vobis facit legem?', sound: 'NON-neh MOH-ee-sehs DEH-deet VOH-bees LEH-jem: et NEH-moh eks VOH-bees FAH-cheet LEH-jem', gloss: 'Did not Moses give you the law, and none of you does the law?', note: 'g before e is j. c before i is ch.', href: '/lexicon/L0017' },
          { form: 'Dæmonium habes', sound: 'deh-MOH-nee-oom HAH-behs', gloss: 'You have a demon', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'I did one work, and you all wonder. Moses gave you circumcision, not that it is from Moses, but from the fathers, and on the sabbath you circumcise a man. gn in indignamini is ny.',
        lines: [
          { form: 'Unum opus feci, et omnes miramini', sound: 'OO-noom OH-poos FEH-chee, et OM-nehs mee-RAH-mee-nee', gloss: 'I did one work, and you all wonder', note: 'c before i is ch.' },
          { form: 'non quia ex Moyse est, sed ex patribus', sound: 'non KWEE-ah eks MOH-ee-seh est, sed eks PAH-tree-boos', gloss: 'not that it is from Moses, but from the fathers', href: '/lexicon/L0031' },
          { form: 'mihi indignamini quia totum hominem sanum feci in sabbato', sound: 'MEE-hee in-dee-NYAH-mee-nee KWEE-ah TOH-toom HOH-mee-nem SAH-noom FEH-chee in SAHB-bah-toh', gloss: 'are you angry with me because I made a whole man well on the sabbath?', note: 'gn is ny. c before i is ch.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'According to the face',
        body: 'secundum faciem is by what the face shows. justum judicium is just judgment, the thing to judge. c before i in faciem and judicium is ch, not ts.',
        lines: [
          { form: 'Nolite judicare secundum faciem', sound: 'noh-LEE-teh yoo-dee-KAH-reh seh-KOON-doom FAH-chee-em', gloss: 'Do not judge according to the face', note: 'c before i is ch.' },
          { form: 'sed justum judicium judicate', sound: 'sed YOOS-toom yoo-DEE-chee-oom yoo-dee-KAH-teh', gloss: 'but judge just judgment', note: 'c before i is ch, not ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'If a man receives circumcision on the sabbath so that the law of Moses is not broken, why this anger?',
        lines: [
          { form: 'Si circumcisionem accipit homo in sabbato, ut non solvatur lex Moysi', sound: 'see cheer-koom-chee-see-OH-nem AHT-chee-peet HOH-moh in SAHB-bah-toh, oot non sol-VAH-toor leks MOH-ee-see', gloss: 'If a man receives circumcision on the sabbath, so that the law of Moses is not broken', note: 'c before i is ch. cc before i is t-ch.', href: '/lexicon/L0017' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does secundum faciem mean?', answer: 'According to the face. secundum takes the object form.' },
      { prompt: 'What does sed justum judicium judicate mean?', answer: 'But judge just judgment.' },
      { prompt: 'Why is judicium yoo-DEE-chee-oom, and not a ts sound?', answer: 'c before i is ch. The ts sound is ti before a vowel.' },
    ],
  }
}

function whereHeIsFrom(): CourseLesson {
  return {
    slug: 'where-he-is-from',
    title: 'Where he is from',
    aim: 'Hear unde sit as where he is from.',
    practices: ['unde sit, where he is from', 'a meipso non veni, I have not come from myself'],
    passage: { reference: 'John 7:25–29', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Where from',
        body: 'unde sit is where he is from. sit is the form inside the question they are reporting. We know where this man is from. But when the Christ comes, no one knows where he is from. sc before i is sh in scimus and scit.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Some of the people of Jerusalem said, Is this not the one they are seeking to kill? And see, he speaks openly, and they say nothing to him. Say that. ecce is EHT-cheh.',
        lines: [
          { form: 'Nonne hic est, quem quærunt interficere?', sound: 'NON-neh heek est, kwem KWEH-roont in-ter-FEE-cheh-reh', gloss: 'Is this not the one they are seeking to kill?', note: 'c before e is ch.' },
          { form: 'et ecce palam loquitur, et nihil ei dicunt', sound: 'et EHT-cheh PAH-lahm LOH-kwee-toor, et NEE-heel EH-ee DEE-koont', gloss: 'and see, he speaks openly, and they say nothing to him', note: 'cc before e is t-ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'Have the rulers truly known that this is the Christ? We know where he is from. ch in Christus is k. gn in cognoverunt is ny.',
        lines: [
          { form: 'Numquid vere cognoverunt principes quia hic est Christus?', sound: 'NOOM-kweed VEH-reh koh-nyoh-VEH-roont PREEN-chee-pehs KWEE-ah heek est KREE-stoos', gloss: 'Have the rulers truly known that this is the Christ?', note: 'gn is ny. c before e is ch. ch is k.', href: '/lexicon/L0021' },
          { form: 'Sed hunc scimus unde sit', sound: 'sed hoonk SHEE-moos OON-deh seet', gloss: 'But we know where this one is from', note: 'sc before i is sh.' },
          { form: 'Christus autem cum venerit, nemo scit unde sit', sound: 'KREE-stoos OW-tem koom VEH-neh-reet, NEH-moh sheet OON-deh seet', gloss: 'But when the Christ comes, no one knows where he is from', note: 'sc before i is sh.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Where he is from',
        body: 'unde sit does not state the place as a fact on its own. It is the question inside scimus and scit. You know me, and you know where I am from. And I have not come from myself.',
        lines: [
          { form: 'unde sit', sound: 'OON-deh seet', gloss: 'where he is from' },
          { form: 'Et me scitis, et unde sim scitis', sound: 'et meh SHEE-tees, et OON-deh seem SHEE-tees', gloss: 'You both know me, and you know where I am from', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I have not come from myself, but he who sent me is true, whom you do not know. I know him, because I am from him, and he sent me.',
        lines: [
          { form: 'et a meipso non veni, sed est verus qui misit me, quem vos nescitis', sound: 'et ah meh-EEP-soh non VEH-nee, sed est VEH-roos kwee MEE-seet meh, kwem vohs neh-SHEE-tees', gloss: 'and I have not come from myself, but he who sent me is true, whom you do not know', note: 'sc before i is sh.' },
          { form: 'Ego scio eum, quia ab ipso sum, et ipse me misit', sound: 'EH-goh SHEE-oh EH-oom, KWEE-ah ahb EEP-soh soom, et EEP-seh meh MEE-seet', gloss: 'I know him, because I am from him, and he sent me', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does unde sit mean?', answer: 'Where he is from. sit stands inside the question.' },
      { prompt: 'What does a meipso non veni mean?', answer: 'I have not come from myself.' },
      { prompt: 'How do you say scimus and scit?', answer: 'SHEE-moos and sheet. sc before i is sh.' },
    ],
  }
}

function hisHour(): CourseLesson {
  return {
    slug: 'his-hour-not-yet',
    title: 'His hour had not yet come',
    aim: 'Hear nondum venerat hora ejus as his hour had not yet come.',
    practices: ['nondum venerat, had not yet come', 'nemo misit in illum manus, no one laid hands on him'],
    passage: { reference: 'John 7:30–32', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Had not yet come',
        body: 'venerat is had come. nondum venerat hora ejus is his hour had not yet come. They were seeking to seize him, and no one laid hands on him, because of that hour.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They were seeking to seize him, and no one laid hands on him, because his hour had not yet come. Say that.',
        lines: [
          { form: 'Quærebant ergo eum apprehendere', sound: 'KWEH-reh-bahnt ER-goh EH-oom ahp-preh-HEN-deh-reh', gloss: 'They were therefore seeking to seize him' },
          { form: 'et nemo misit in illum manus, quia nondum venerat hora ejus', sound: 'et NEH-moh MEE-seet in EEL-loom MAH-noos, KWEE-ah NON-doom VEH-neh-raht HOH-rah EH-yoos', gloss: 'and no one laid hands on him, because his hour had not yet come' },
        ],
      },
      {
        title: 'The words',
        body: 'Many of the crowd believed in him. When the Christ comes, will he do more signs than those which this man does? gn in signa is ny. faciet is he will do, and c before i is ch.',
        lines: [
          { form: 'multi crediderunt in eum', sound: 'MOOL-tee kreh-dee-DEH-roont in EH-oom', gloss: 'many believed in him' },
          { form: 'Christus cum venerit, numquid plura signa faciet', sound: 'KREE-stoos koom VEH-neh-reet, NOOM-kweed PLOO-rah SEE-nyah FAH-chee-et', gloss: 'When the Christ comes, will he do more signs?', note: 'ch is k. gn is ny. c before i is ch.', href: '/lexicon/L0021' },
          { form: 'quam quæ hic facit', sound: 'kwahm kweh heek FAH-cheet', gloss: 'than those which this man does', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Had not yet come',
        body: 'venerat looks back. The hour had not come, so the hands did not take him. nondum is not yet.',
        lines: [
          { form: 'nondum venerat hora ejus', sound: 'NON-doom VEH-neh-raht HOH-rah EH-yoos', gloss: 'his hour had not yet come' },
          { form: 'nemo misit in illum manus', sound: 'NEH-moh MEE-seet in EEL-loom MAH-noos', gloss: 'no one laid hands on him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The Pharisees heard the crowd murmuring these things about him, and the rulers and the Pharisees sent officers to seize him.',
        lines: [
          { form: 'Audierunt pharisæi turbam murmurantem de illo hæc', sound: 'ow-dee-EH-roont fah-ree-SEH-ee TOOR-bahm moor-moo-RAHN-tem deh EEL-loh hek', gloss: 'The Pharisees heard the crowd murmuring these things about him', note: 'æ is eh. ph is f.' },
          { form: 'et miserunt principes et pharisæi ministros ut apprehenderent eum', sound: 'et mee-SEH-roont PREEN-chee-pehs et fah-ree-SEH-ee mee-NEES-trohs oot ahp-preh-HEN-deh-rent EH-oom', gloss: 'and the rulers and the Pharisees sent officers to seize him', note: 'c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nondum venerat hora ejus mean?', answer: 'His hour had not yet come.' },
      { prompt: 'What does nemo misit in illum manus mean?', answer: 'No one laid hands on him.' },
      { prompt: 'How do you say signa and faciet?', answer: 'SEE-nyah. gn is ny. FAH-chee-et. c before i is ch.' },
    ],
  }
}

function aboutToGo(): CourseLesson {
  return {
    slug: 'about-to-go',
    title: 'Where is he about to go?',
    aim: 'Hear iturus est as he is about to go.',
    practices: ['iturus est, he is about to go', 'ubi ego sum, where I am'],
    passage: { reference: 'John 7:33–36', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'About to go',
        body: 'iturus is about to go. est is he is. iturus est is he is about to go. docturus is about to teach. You will seek me and will not find me, and where I am, you cannot come.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Yet a little time I am with you, and I go to him who sent me. You will seek me and will not find me. Say that.',
        lines: [
          { form: 'Adhuc modicum tempus vobiscum sum', sound: 'AHD-hook MOH-dee-koom TEM-poos voh-BEES-koom soom', gloss: 'Yet a little time I am with you' },
          { form: 'et vado ad eum qui me misit', sound: 'et VAH-doh ahd EH-oom kwee meh MEE-seet', gloss: 'and I go to him who sent me' },
        ],
      },
      {
        title: 'The words',
        body: 'Quæretis is you will seek. invenietis is you will find. The i in invenietis is stressed, so it stays ee. Where I am, you cannot come.',
        lines: [
          { form: 'Quæretis me, et non invenietis', sound: 'kweh-REH-tees meh, et non in-veh-nee-EH-tees', gloss: 'You will seek me, and will not find me' },
          { form: 'et ubi ego sum, vos non potestis venire', sound: 'et OO-bee EH-goh soom, vohs non poh-TEHS-tees veh-NEE-reh', gloss: 'and where I am, you cannot come' },
          { form: 'quis est hic sermo, quem dixit', sound: 'kwees est heek SER-moh, kwem DEEK-seet', gloss: 'what is this saying, which he said', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'About to go',
        body: 'Quo hic iturus est asks where this man is about to go. They guess he is about to go to the dispersion of the Gentiles and about to teach the Gentiles. g before e is j in gentium and gentes. ti before a vowel in gentium is ts.',
        lines: [
          { form: 'Quo hic iturus est', sound: 'kwoh heek ee-TOO-roos est', gloss: 'Where is this man about to go?' },
          { form: 'numquid in dispersionem gentium iturus est, et docturus gentes?', sound: 'NOOM-kweed in dee-sper-see-OH-nem JEN-tsee-oom ee-TOO-roos est, et dok-TOO-roos JEN-tehs', gloss: 'is he about to go to the dispersion of the Gentiles, and about to teach the Gentiles?', note: 'g before e is j. ti before a vowel is ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the saying they cannot place. You will seek me, and where I am, you cannot come.',
        lines: [
          { form: 'Quæretis me, et non invenietis', sound: 'kweh-REH-tees meh, et non in-veh-nee-EH-tees', gloss: 'You will seek me, and will not find me' },
          { form: 'et ubi sum ego, vos non potestis venire', sound: 'et OO-bee soom EH-goh, vohs non poh-TEHS-tees veh-NEE-reh', gloss: 'and where I am, you cannot come' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does iturus est mean?', answer: 'He is about to go. iturus is about to go. est is he is.' },
      { prompt: 'What does ubi ego sum, vos non potestis venire mean?', answer: 'Where I am, you cannot come.' },
      { prompt: 'How do you say gentium and gentes?', answer: 'JEN-tsee-oom. g before e is j, and ti before a vowel is ts. JEN-tehs. g before e is j.' },
    ],
  }
}

function letHimCome(): CourseLesson {
  return {
    slug: 'let-him-come',
    title: 'Let him come and drink',
    aim: 'Hear veniat et bibat as let him come and drink.',
    practices: ['veniat ad me et bibat, let him come to me and drink', 'flumina aquæ vivæ, rivers of living water'],
    passage: { reference: 'John 7:37–39', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Let him come',
        body: 'veniat is let him come. bibat is let him drink. Si quis sitit, veniat ad me et bibat is if anyone thirsts, let him come to me and drink. He said this of the Spirit, whom those who believed in him were about to receive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'On the last great day of the feast Jesus stood and cried out, saying, If anyone thirsts, let him come to me and drink. Say that.',
        lines: [
          { form: 'In novissimo autem die magno festivitatis stabat Jesus', sound: 'in noh-VEES-see-moh OW-tem DEE-eh MAH-nyoh fehs-tee-vee-TAH-tees STAH-baht YEH-soos', gloss: 'On the last great day of the feast Jesus stood', note: 'gn is ny.' },
          { form: 'Si quis sitit, veniat ad me et bibat', sound: 'see kwees SEE-teet, VEH-nee-aht ahd meh et BEE-baht', gloss: 'If anyone thirsts, let him come to me and drink' },
        ],
      },
      {
        title: 'The words',
        body: 'He who believes in me, as the Scripture says, rivers of living water will flow from his belly. æ is eh in aquæ and vivæ.',
        lines: [
          { form: 'Qui credit in me, sicut dicit Scriptura', sound: 'kwee KREH-deet in meh, SEE-koot DEE-cheet skreep-TOO-rah', gloss: 'He who believes in me, as the Scripture says', note: 'c before i is ch.' },
          { form: 'flumina de ventre ejus fluent aquæ vivæ', sound: 'FLOO-mee-nah deh VEN-treh EH-yoos FLOO-ent AH-kweh VEE-veh', gloss: 'rivers of living water will flow from his belly', note: 'æ is eh.' },
          { form: 'Hoc autem dixit de Spiritu', sound: 'hok OW-tem DEEK-seet deh SPEE-ree-too', gloss: 'Now he said this of the Spirit', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'Let him come and drink',
        body: 'sitit states the thirst. veniat and bibat are the invitation. Let him come. Let him drink. They are not a story of what he already does.',
        lines: [
          { form: 'Si quis sitit', sound: 'see kwees SEE-teet', gloss: 'If anyone thirsts' },
          { form: 'veniat ad me et bibat', sound: 'VEH-nee-aht ahd meh et BEE-baht', gloss: 'let him come to me and drink' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Those who believed in him were about to receive the Spirit. For the Spirit was not yet given, because Jesus was not yet glorified.',
        lines: [
          { form: 'quem accepturi erant credentes in eum', sound: 'kwem aht-chep-TOO-ree EH-rahnt kreh-DEN-tehs in EH-oom', gloss: 'whom those believing in him were about to receive', note: 'cc before e is t-ch.' },
          { form: 'nondum enim erat Spiritus datus, quia Jesus nondum erat glorificatus', sound: 'NON-doom EH-neem EH-raht SPEE-ree-toos DAH-toos, KWEE-ah YEH-soos NON-doom EH-raht gloh-ree-fee-KAH-toos', gloss: 'for the Spirit was not yet given, because Jesus was not yet glorified', href: '/lexicon/L0015' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does veniat ad me et bibat mean?', answer: 'Let him come to me and drink.' },
      { prompt: 'What does flumina de ventre ejus fluent aquæ vivæ mean?', answer: 'Rivers of living water will flow from his belly.' },
      { prompt: 'How do you say the gn in magno, and the æ in aquæ?', answer: 'magno is MAH-nyoh. aquæ is AH-kweh.' },
    ],
  }
}

function fromGalilee(): CourseLesson {
  return {
    slug: 'from-galilee',
    title: 'From Galilee',
    aim: 'Hear numquid a Galilæa as surely not from Galilee.',
    practices: ['numquid a Galilæa venit Christus, the Christ does not come from Galilee, does he?', 'ex semine David, from the seed of David'],
    passage: { reference: 'John 7:40–44', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Surely not',
        body: 'numquid asks for no. Numquid a Galilæa venit Christus is the Christ does not come from Galilee, does he? a Galilæa is from Galilee. The Scripture says he comes from the seed of David, and from Bethlehem.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Some of the crowd, when they had heard these sayings, said, This is truly the prophet. Others said, This is the Christ. Say the objection.',
        lines: [
          { form: 'Hic est vere propheta', sound: 'heek est VEH-reh proh-FEH-tah', gloss: 'This is truly the prophet', note: 'ph is f.' },
          { form: 'Numquid a Galilæa venit Christus?', sound: 'NOOM-kweed ah gah-lee-LEH-ah VEH-neet KREE-stoos', gloss: 'The Christ does not come from Galilee, does he?', note: 'æ is eh. ch is k.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'The words',
        body: 'Does not the Scripture say that from the seed of David, and from the town of Bethlehem, where David was, the Christ comes? th in Bethlehem is t.',
        lines: [
          { form: 'nonne Scriptura dicit', sound: 'NON-neh skreep-TOO-rah DEE-cheet', gloss: 'does not the Scripture say', note: 'c before i is ch.' },
          { form: 'Quia ex semine David, et de Bethlehem castello, ubi erat David, venit Christus', sound: 'KWEE-ah eks SEH-mee-neh DAH-veed, et deh BET-leh-hem kahs-TEL-loh, OO-bee EH-raht DAH-veed, VEH-neet KREE-stoos', gloss: 'That from the seed of David, and from the town of Bethlehem, where David was, the Christ comes', note: 'th is t. ch is k.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Surely not from Galilee',
        body: 'numquid leans toward no. a Galilæa is from Galilee, the from-form. They think the Christ cannot come from there.',
        lines: [
          { form: 'a Galilæa', sound: 'ah gah-lee-LEH-ah', gloss: 'from Galilee', note: 'æ is eh.' },
          { form: 'Numquid a Galilæa venit Christus?', sound: 'NOOM-kweed ah gah-lee-LEH-ah VEH-neet KREE-stoos', gloss: 'The Christ does not come from Galilee, does he?', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Say it again',
        body: 'So a division happened in the crowd because of him. Some of them wanted to seize him, but no one laid hands on him.',
        lines: [
          { form: 'Dissensio itaque facta est in turba propter eum', sound: 'dee-SEN-see-oh EE-tah-kweh FAHK-tah est in TOOR-bah PROP-ter EH-oom', gloss: 'So a division happened in the crowd because of him' },
          { form: 'sed nemo misit super eum manus', sound: 'sed NEH-moh MEE-seet SOO-per EH-oom MAH-noos', gloss: 'but no one laid hands on him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Numquid a Galilæa venit Christus mean?', answer: 'The Christ does not come from Galilee, does he? numquid asks for no.' },
      { prompt: 'From where does the Scripture say the Christ comes?', answer: 'From the seed of David, and from the town of Bethlehem. ex semine David, et de Bethlehem castello.' },
      { prompt: 'How do you say Bethlehem?', answer: 'BET-leh-hem. th is t.' },
    ],
  }
}

function neverDidAMan(): CourseLesson {
  return {
    slug: 'never-did-a-man',
    title: 'Never did a man speak thus',
    aim: 'Hear numquam sic as never thus.',
    practices: ['numquam sic locutus est homo, never did a man speak thus', 'quæ non novit legem, which does not know the law'],
    passage: { reference: 'John 7:45–49', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Never thus',
        body: 'numquam is never. sic is thus. Numquam sic locutus est homo, sicut hic homo is never did a man speak thus, as this man. The officers answer the chief priests and the Pharisees.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The officers came to the chief priests and Pharisees, and they said to them, Why did you not bring him? Say the answer.',
        lines: [
          { form: 'Quare non adduxistis illum?', sound: 'KWAH-reh non ahd-dook-SEES-tees EEL-loom', gloss: 'Why did you not bring him?', note: 'x is ks.' },
          { form: 'Numquam sic locutus est homo, sicut hic homo', sound: 'NOOM-kwahm seek loh-KOO-toos est HOH-moh, SEE-koot heek HOH-moh', gloss: 'Never did a man speak thus, as this man', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The words',
        body: 'The Pharisees answer, Have you also been led astray? Has any of the rulers believed in him, or of the Pharisees?',
        lines: [
          { form: 'Numquid et vos seducti estis?', sound: 'NOOM-kweed et vohs seh-DOOK-tee EHS-tees', gloss: 'Have you also been led astray?' },
          { form: 'numquid ex principibus aliquis credidit in eum, aut ex pharisæis?', sound: 'NOOM-kweed eks preen-CHEE-pee-boos AH-lee-kwees KREH-dee-deet in EH-oom, owt eks fah-ree-SEH-ees', gloss: 'has any of the rulers believed in him, or of the Pharisees?', note: 'c before i is ch. æ is eh. ph is f.' },
        ],
      },
      {
        title: 'Never thus',
        body: 'numquam sic closes the comparison before it opens. Never thus. Then sicut hic homo names the man who breaks that never.',
        lines: [
          { form: 'Numquam sic locutus est homo', sound: 'NOOM-kwahm seek loh-KOO-toos est HOH-moh', gloss: 'Never did a man speak thus', href: '/lexicon/L0037' },
          { form: 'sicut hic homo', sound: 'SEE-koot heek HOH-moh', gloss: 'as this man' },
        ],
      },
      {
        title: 'Say it again',
        body: 'But this crowd, which does not know the law, are accursed. g before e is j in legem.',
        lines: [
          { form: 'sed turba hæc, quæ non novit legem, maledicti sunt', sound: 'sed TOOR-bah hek, kweh non NOH-veet LEH-jem, mah-leh-DEEK-tee soont', gloss: 'but this crowd, which does not know the law, are accursed', note: 'g before e is j.', href: '/lexicon/L0017' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Numquam sic locutus est homo mean?', answer: 'Never did a man speak thus.' },
      { prompt: 'What does sed turba hæc, quæ non novit legem, maledicti sunt mean?', answer: 'But this crowd, which does not know the law, are accursed.' },
      { prompt: 'How do you say principibus and legem?', answer: 'preen-CHEE-pee-boos. c before i is ch. LEH-jem. g before e is j.' },
    ],
  }
}

function unlessItFirstHears(): CourseLesson {
  return {
    slug: 'unless-it-first-hears',
    title: 'Unless it first hears',
    aim: 'Hear nisi prius audierit as unless it first hears.',
    practices: ['nisi prius audierit, unless it first hears', 'scrutare Scripturas, search the Scriptures'],
    passage: { reference: 'John 7:50–53', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Unless first',
        body: 'prius is first. nisi prius audierit is unless it first hears. Nicodemus asks whether our law judges a man unless it first hears from him and knows what he does. lex is the law.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Nicodemus, the one who came to him by night, who was one of them, said, Does our law judge a man unless it first hears from him? Say that.',
        lines: [
          { form: 'ille qui venit ad eum nocte, qui unus erat ex ipsis', sound: 'EEL-leh kwee VEH-neet ahd EH-oom NOHK-teh, kwee OO-noos EH-raht eks EEP-sees', gloss: 'he who came to him by night, who was one of them' },
          { form: 'Numquid lex nostra judicat hominem, nisi prius audierit ab ipso', sound: 'NOOM-kweed leks NOHS-trah YOO-dee-kaht HOH-mee-nem, NEE-see PREE-oos ow-DEE-eh-reet ahb EEP-soh', gloss: 'Does our law judge a man, unless it first hears from him?', href: '/lexicon/L0017' },
        ],
      },
      {
        title: 'The words',
        body: 'et cognoverit quid faciat is and knows what he does. gn is ny. They answer, Are you also a Galilean? Search the Scriptures and see.',
        lines: [
          { form: 'et cognoverit quid faciat', sound: 'et koh-NYOH-veh-reet kweed FAH-chee-aht', gloss: 'and knows what he does', note: 'gn is ny. c before i is ch.' },
          { form: 'Numquid et tu Galilæus es?', sound: 'NOOM-kweed et too gah-lee-LEH-oos ehs', gloss: 'Are you also a Galilean?', note: 'æ is eh.' },
          { form: 'scrutare Scripturas, et vide', sound: 'skroo-TAH-reh skreep-TOO-rahs, et VEE-deh', gloss: 'search the Scriptures, and see' },
        ],
      },
      {
        title: 'Unless it first hears',
        body: 'nisi prius audierit sets the hearing before the judgment. The law does not judge the man until it has heard him. prius is first.',
        lines: [
          { form: 'nisi prius audierit ab ipso', sound: 'NEE-see PREE-oos ow-DEE-eh-reet ahb EEP-soh', gloss: 'unless it first hears from him' },
          { form: 'et cognoverit quid faciat', sound: 'et koh-NYOH-veh-reet kweed FAH-chee-aht', gloss: 'and knows what he does', note: 'gn is ny.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'See that a prophet does not arise from Galilee. And they returned, each one to his own house. g before i is j in surgit.',
        lines: [
          { form: 'vide quia a Galilæa propheta non surgit', sound: 'VEE-deh KWEE-ah ah gah-lee-LEH-ah proh-FEH-tah non SOOR-jeet', gloss: 'see that a prophet does not arise from Galilee', note: 'æ is eh. ph is f. g before i is j.' },
          { form: 'Et reversi sunt unusquisque in domum suam', sound: 'et reh-VER-see soont oo-noos-KWEES-kweh in DOH-moom SOO-ahm', gloss: 'And they returned, each one to his own house' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi prius audierit ab ipso mean?', answer: 'Unless it first hears from him.' },
      { prompt: 'What does scrutare Scripturas, et vide mean?', answer: 'Search the Scriptures, and see. Said to one.' },
      { prompt: 'How do you say surgit and cognoverit?', answer: 'SOOR-jeet. g before i is j. koh-NYOH-veh-reet. gn is ny.' },
    ],
  }
}

function atDaybreak(): CourseLesson {
  return {
    slug: 'at-daybreak',
    title: 'At daybreak',
    aim: 'Hear diluculo as at daybreak.',
    practices: ['diluculo, at daybreak', 'in montem Oliveti, onto the mount of Olives'],
    passage: { reference: 'John 8:1–2', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'At daybreak',
        body: 'diluculo is at daybreak. It names the time, with no extra word for at. Early in the morning he came again into the temple, and sitting down he was teaching them.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus went on to the mount of Olives. Say that. in montem is onto the mountain, the object form.',
        lines: [
          { form: 'Jesus autem perrexit in montem Oliveti', sound: 'YEH-soos OW-tem per-REK-seet in MON-tem oh-lee-VEH-tee', gloss: 'But Jesus went on to the mount of Olives', note: 'x is ks.' },
        ],
      },
      {
        title: 'The words',
        body: 'All the people came to him. sedens is sitting. docebat is he was teaching. c before e is ch.',
        lines: [
          { form: 'omnis populus venit ad eum', sound: 'OM-nees POH-poo-loos VEH-neet ahd EH-oom', gloss: 'all the people came to him' },
          { form: 'sedens docebat eos', sound: 'SEH-dens doh-CHEH-baht EH-ohs', gloss: 'sitting, he was teaching them', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'At daybreak',
        body: 'diluculo sets the hour. iterum is again. venit in templum is he came into the temple.',
        lines: [
          { form: 'diluculo', sound: 'dee-LOO-koo-loh', gloss: 'at daybreak' },
          { form: 'et diluculo iterum venit in templum', sound: 'et dee-LOO-koo-loh EE-teh-room VEH-neet in TEM-ploom', gloss: 'and at daybreak he came again into the temple' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the morning, then the teaching.',
        lines: [
          { form: 'et diluculo iterum venit in templum', sound: 'et dee-LOO-koo-loh EE-teh-room VEH-neet in TEM-ploom', gloss: 'and at daybreak he came again into the temple' },
          { form: 'et sedens docebat eos', sound: 'et SEH-dens doh-CHEH-baht EH-ohs', gloss: 'and sitting he was teaching them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does diluculo mean?', answer: 'At daybreak. The word itself names the time.' },
      { prompt: 'What does in montem Oliveti mean?', answer: 'Onto the mount of Olives. in with the object form means onto.' },
      { prompt: 'How do you say docebat?', answer: 'doh-CHEH-baht. c before e is ch.' },
    ],
  }
}

function withHisFinger(): CourseLesson {
  return {
    slug: 'with-his-finger',
    title: 'With his finger',
    aim: 'Hear digito as with his finger.',
    practices: ['digito scribebat, he was writing with his finger', 'in adulterio deprehensam, caught in adultery'],
    passage: { reference: 'John 8:3–6', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'With his finger',
        body: 'digito is with the finger. It names the means, with no extra word for with. inclinans se deorsum, digito scribebat in terra is bending down, he was writing on the ground with his finger. g before i is j.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The scribes and the Pharisees bring a woman caught in adultery, and they stood her in the midst. Say that. deprehensam matches mulierem, the object.',
        lines: [
          { form: 'Adducunt autem scribæ et pharisæi mulierem in adulterio deprehensam', sound: 'AHD-doo-koont OW-tem SKREE-beh et fah-ree-SEH-ee moo-lee-EH-rem in ahd-ool-TEH-ree-oh deh-preh-HEN-sahm', gloss: 'The scribes and the Pharisees bring a woman caught in adultery', note: 'æ is eh. ph is f.' },
          { form: 'et statuerunt eam in medio', sound: 'et stah-too-EH-roont EH-ahm in MEH-dee-oh', gloss: 'and they stood her in the midst' },
        ],
      },
      {
        title: 'The words',
        body: 'Teacher, this woman has just been caught in adultery. In the law Moses commanded us to stone such a one. What do you say? lex is the law. g before i is j in Magister.',
        lines: [
          { form: 'Magister, hæc mulier modo deprehensa est in adulterio', sound: 'mah-JEE-ster, hek MOO-lee-er MOH-doh deh-preh-HEN-sah est in ahd-ool-TEH-ree-oh', gloss: 'Teacher, this woman has just been caught in adultery', note: 'g before i is j.' },
          { form: 'In lege autem Moyses mandavit nobis hujusmodi lapidare', sound: 'in LEH-jeh OW-tem MOH-ee-sehs mahn-DAH-veet NOH-bees hoo-YOOS-moh-dee lah-pee-DAH-reh', gloss: 'In the law Moses commanded us to stone such a one', note: 'g before e is j.', href: '/lexicon/L0017' },
          { form: 'Tu ergo quid dicis?', sound: 'too ER-goh kweed DEE-chees', gloss: 'So what do you say?', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'With his finger',
        body: 'They said this to test him, so that they might accuse him. Jesus bent down and was writing on the ground with his finger.',
        lines: [
          { form: 'digito scribebat in terra', sound: 'DEE-jee-toh skree-BEH-baht in TER-rah', gloss: 'he was writing on the ground with his finger', note: 'g before i is j.' },
          { form: 'Jesus autem inclinans se deorsum', sound: 'YEH-soos OW-tem in-klee-NAHNS seh deh-OR-soom', gloss: 'But Jesus, bending himself down' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They were testing him, so that they could accuse him.',
        lines: [
          { form: 'Hoc autem dicebant tentantes eum, ut possent accusare eum', sound: 'hok OW-tem DEE-cheh-bahnt ten-TAHN-tehs EH-oom, oot POHS-sent ahk-koo-SAH-reh EH-oom', gloss: 'Now they were saying this to test him, so that they might accuse him', note: 'c before e is ch.' },
          { form: 'digito scribebat in terra', sound: 'DEE-jee-toh skree-BEH-baht in TER-rah', gloss: 'he was writing on the ground with his finger' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does digito scribebat in terra mean?', answer: 'He was writing on the ground with his finger. digito names the means.' },
      { prompt: 'Which word does deprehensam match?', answer: 'mulierem. Both are the object form. A woman caught in adultery.' },
      { prompt: 'How do you say digito and Magister?', answer: 'DEE-jee-toh and mah-JEE-ster. g before i is j.' },
    ],
  }
}

function withoutSin(): CourseLesson {
  return {
    slug: 'without-sin',
    title: 'Without sin',
    aim: 'Hear sine peccato as without sin.',
    practices: ['sine peccato, without sin', 'lapidem mittat, let him cast a stone'],
    passage: { reference: 'John 8:7–9', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Without sin',
        body: 'sine takes peccato, the from-form. sine peccato is without sin. Qui sine peccato est vestrum is he of you who is without sin. primus in illam lapidem mittat is let him be the first to cast a stone at her.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When they kept on questioning him, he stood up and said, Let him who is without sin among you be the first to cast a stone at her. Say that.',
        lines: [
          { form: 'Cum ergo perseverarent interrogantes eum, erexit se', sound: 'koom ER-goh per-seh-veh-RAH-rent in-ter-roh-GAHN-tehs EH-oom, eh-REK-seet seh', gloss: 'When they kept on questioning him, he stood up', note: 'g before a is hard. x is ks.' },
          { form: 'Qui sine peccato est vestrum, primus in illam lapidem mittat', sound: 'kwee SEE-neh pehk-KAH-toh est VEHS-troom, PREE-moos in EEL-lahm LAH-pee-dem MEET-taht', gloss: 'Let him of you who is without sin be the first to cast a stone at her', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The words',
        body: 'And again, bending down, he was writing on the ground. Hearing this, they went out one by one, beginning from the elders.',
        lines: [
          { form: 'Et iterum se inclinans, scribebat in terra', sound: 'et EE-teh-room seh in-klee-NAHNS, skree-BEH-baht in TER-rah', gloss: 'And again, bending down, he was writing on the ground' },
          { form: 'unus post unum exibant, incipientes a senioribus', sound: 'OO-noos post OO-noom eks-EE-bahnt, in-chee-pee-EN-tehs ah seh-nee-OH-ree-boos', gloss: 'they went out one by one, beginning from the elders', note: 'c before i is ch.', href: '/lexicon/L0027' },
        ],
      },
      {
        title: 'Without sin',
        body: 'sine peccato describes the one who may throw. mittat is let him cast. The stone is lapidem, the object.',
        lines: [
          { form: 'sine peccato', sound: 'SEE-neh pehk-KAH-toh', gloss: 'without sin', href: '/lexicon/L0023' },
          { form: 'primus in illam lapidem mittat', sound: 'PREE-moos in EEL-lahm LAH-pee-dem MEET-taht', gloss: 'let him first cast a stone at her' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Jesus was left alone, and the woman standing in the midst.',
        lines: [
          { form: 'et remansit solus Jesus, et mulier in medio stans', sound: 'et reh-MAHN-seet SOH-loos YEH-soos, et MOO-lee-er in MEH-dee-oh stahns', gloss: 'and Jesus was left alone, and the woman standing in the midst' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does sine peccato mean?', answer: 'Without sin. sine takes peccato.' },
      { prompt: 'What does primus in illam lapidem mittat mean?', answer: 'Let him be the first to cast a stone at her.' },
      { prompt: 'How do you say incipientes?', answer: 'in-chee-pee-EN-tehs. c before i is ch.' },
    ],
  }
}

function neitherDoI(): CourseLesson {
  return {
    slug: 'neither-do-i',
    title: 'Neither do I condemn you',
    aim: 'Hear nec ego te condemnabo as neither will I condemn you.',
    practices: ['nec ego te condemnabo, neither will I condemn you', 'jam amplius noli peccare, do not sin any longer'],
    passage: { reference: 'John 8:10–11', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Neither will I',
        body: 'nec is neither, or and not. condemnabo is I will condemn. Nec ego te condemnabo is neither will I condemn you. Then the command to one: go, and do not sin any longer.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus stood up and said to her, Woman, where are they who were accusing you? Has no one condemned you? Say that. g before e is j in Erigens.',
        lines: [
          { form: 'Erigens autem se Jesus, dixit ei', sound: 'EH-ree-jens OW-tem seh YEH-soos, DEEK-seet EH-ee', gloss: 'Jesus, standing up, said to her', note: 'g before e is j.' },
          { form: 'Mulier, ubi sunt qui te accusabant? nemo te condemnavit?', sound: 'MOO-lee-er, OO-bee soont kwee teh ahk-koo-SAH-bahnt? NEH-moh teh kon-dem-NAH-veet', gloss: 'Woman, where are they who were accusing you? Has no one condemned you?' },
        ],
      },
      {
        title: 'The words',
        body: 'She said, No one, Lord. Dominus is Lord. Jesus answers with nec.',
        lines: [
          { form: 'Quæ dixit: Nemo, Domine', sound: 'kweh DEEK-seet: NEH-moh, DOH-mee-neh', gloss: 'She said: No one, Lord', href: '/lexicon/L0019' },
          { form: 'Dixit autem Jesus', sound: 'DEEK-seet OW-tem YEH-soos', gloss: 'And Jesus said' },
        ],
      },
      {
        title: 'Neither will I',
        body: 'nec ego sets him beside the ones who left. They did not condemn. Neither will he. condemnabo is still to come.',
        lines: [
          { form: 'Nec ego te condemnabo', sound: 'nek EH-goh teh kon-dem-NAH-boh', gloss: 'Neither will I condemn you' },
          { form: 'nemo te condemnavit', sound: 'NEH-moh teh kon-dem-NAH-veet', gloss: 'no one has condemned you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Go, and do not sin any longer. noli is the command to one.',
        lines: [
          { form: 'vade, et jam amplius noli peccare', sound: 'VAH-deh, et yahm AHM-plee-oos NOH-lee pehk-KAH-reh', gloss: 'go, and do not sin any longer' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nec ego te condemnabo mean?', answer: 'Neither will I condemn you.' },
      { prompt: 'What does vade, et jam amplius noli peccare mean?', answer: 'Go, and do not sin any longer. Said to one.' },
      { prompt: 'How do you say Erigens?', answer: 'EH-ree-jens. g before e is j.' },
    ],
  }
}

function lightOfTheWorld(): CourseLesson {
  return {
    slug: 'light-of-the-world',
    title: 'The light of the world',
    aim: 'Hear lux mundi as the light of the world.',
    practices: ['Ego sum lux mundi, I am the light of the world', 'habebit lumen vitæ, he will have the light of life'],
    passage: { reference: 'John 8:12–14', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Of the world',
        body: 'mundi is of the world. lux mundi is the light of the world. Ego sum lux mundi is I am the light of the world. He who follows me will not walk in darkness, but will have the light of life.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Again Jesus spoke to them, saying, I am the light of the world. Say that.',
        lines: [
          { form: 'Ego sum lux mundi', sound: 'EH-goh soom looks MOON-dee', gloss: 'I am the light of the world' },
          { form: 'qui sequitur me, non ambulat in tenebris', sound: 'kwee SEH-kwee-toor meh, non AHM-boo-laht in TEH-neh-brees', gloss: 'he who follows me does not walk in darkness' },
        ],
      },
      {
        title: 'The words',
        body: 'sed habebit lumen vitæ is but he will have the light of life. The Pharisees say his witness about himself is not true. scio has the sh of sc before i.',
        lines: [
          { form: 'sed habebit lumen vitæ', sound: 'sed hah-BEH-beet LOO-men VEE-teh', gloss: 'but he will have the light of life', note: 'æ is eh.' },
          { form: 'Tu de teipso testimonium perhibes', sound: 'too deh teh-EEP-soh tehs-tee-MOH-nee-oom per-HEE-behs', gloss: 'You bear witness about yourself' },
          { form: 'testimonium tuum non est verum', sound: 'tehs-tee-MOH-nee-oom TOO-oom non est VEH-room', gloss: 'your witness is not true' },
        ],
      },
      {
        title: 'The light of the world',
        body: 'lux is the light, the subject with sum. mundi is of the world. vitæ is of life, the same of-form on lumen.',
        lines: [
          { form: 'lux mundi', sound: 'looks MOON-dee', gloss: 'the light of the world' },
          { form: 'lumen vitæ', sound: 'LOO-men VEE-teh', gloss: 'the light of life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Even if I bear witness about myself, my witness is true, because I know where I came from and where I go. You do not know.',
        lines: [
          { form: 'quia scio unde veni et quo vado', sound: 'KWEE-ah SHEE-oh OON-deh VEH-nee et kwoh VAH-doh', gloss: 'because I know where I came from and where I go', note: 'sc before i is sh.' },
          { form: 'vos autem nescitis unde venio aut quo vado', sound: 'vohs OW-tem neh-SHEE-tees OON-deh VEH-nee-oh owt kwoh VAH-doh', gloss: 'but you do not know where I come from or where I go', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ego sum lux mundi mean?', answer: 'I am the light of the world. mundi is of the world.' },
      { prompt: 'What does sed habebit lumen vitæ mean?', answer: 'But he will have the light of life.' },
      { prompt: 'How do you say scio and nescitis?', answer: 'SHEE-oh and neh-SHEE-tees. sc before i is sh.' },
    ],
  }
}

function ofTwoMen(): CourseLesson {
  return {
    slug: 'of-two-men',
    title: 'The witness of two men',
    aim: 'Hear duorum hominum as of two men.',
    practices: ['duorum hominum testimonium, the witness of two men', 'secundum carnem, according to the flesh'],
    passage: { reference: 'John 8:15–18', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Of two men',
        body: 'duorum hominum is of two men. The of-form names whose witness it is. In your law it is written that the witness of two men is true. homo is a human being.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'You judge according to the flesh. I judge no one. And if I do judge, my judgment is true, because I am not alone. Say that.',
        lines: [
          { form: 'Vos secundum carnem judicatis', sound: 'vohs seh-KOON-doom KAR-nem yoo-dee-KAH-tees', gloss: 'You judge according to the flesh', href: '/lexicon/L0002' },
          { form: 'ego non judico quemquam', sound: 'EH-goh non YOO-dee-koh KWEM-kwahm', gloss: 'I judge no one' },
        ],
      },
      {
        title: 'The words',
        body: 'I am not alone, but I and the Father who sent me. c before i in judicium is ch, not ts.',
        lines: [
          { form: 'judicium meum verum est, quia solus non sum', sound: 'yoo-DEE-chee-oom MEH-oom VEH-room est, KWEE-ah SOH-loos non soom', gloss: 'my judgment is true, because I am not alone', note: 'c before i is ch, not ts.' },
          { form: 'sed ego et qui misit me, Pater', sound: 'sed EH-goh et kwee MEE-seet meh, PAH-ter', gloss: 'but I and the Father who sent me', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Of two men',
        body: 'duorum matches hominum. Both are the of-form. Two men, and their witness is true. He and the Father are the two.',
        lines: [
          { form: 'duorum hominum testimonium verum est', sound: 'doo-OH-room HOH-mee-noom tehs-tee-MOH-nee-oom VEH-room est', gloss: 'the witness of two men is true', href: '/lexicon/L0037' },
          { form: 'Ego sum qui testimonium perhibeo de meipso', sound: 'EH-goh soom kwee tehs-tee-MOH-nee-oom per-HEE-beh-oh deh meh-EEP-soh', gloss: 'I am the one who bears witness about myself' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And the Father who sent me bears witness about me.',
        lines: [
          { form: 'et testimonium perhibet de me qui misit me, Pater', sound: 'et tehs-tee-MOH-nee-oom PER-hee-bet deh meh kwee MEE-seet meh, PAH-ter', gloss: 'and the Father who sent me bears witness about me', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does duorum hominum testimonium verum est mean?', answer: 'The witness of two men is true.' },
      { prompt: 'What does Vos secundum carnem judicatis mean?', answer: 'You judge according to the flesh.' },
      { prompt: 'Why is judicium yoo-DEE-chee-oom?', answer: 'c before i is ch. The ts sound is ti before a vowel.' },
    ],
  }
}

function youWouldKnow(): CourseLesson {
  return {
    slug: 'you-would-know',
    title: 'You would know my Father',
    aim: 'Hear si me sciretis as if you knew me.',
    practices: ['si me sciretis, if you knew me', 'necdum venerat hora ejus, his hour had not yet come'],
    passage: { reference: 'John 8:19–20', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'If you knew',
        body: 'sciretis is you would know. si me sciretis, forsitan et Patrem meum sciretis is if you knew me, you would perhaps know my Father also. The knowing is not a fact. It is what would follow if they knew him. sc before i is sh.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They said, Where is your Father? Jesus answered, You know neither me nor my Father. Say that.',
        lines: [
          { form: 'Ubi est Pater tuus?', sound: 'OO-bee est PAH-ter TOO-oos', gloss: 'Where is your Father?', href: '/lexicon/L0031' },
          { form: 'Neque me scitis, neque Patrem meum', sound: 'NEH-kweh meh SHEE-tees, NEH-kweh PAH-trem MEH-oom', gloss: 'You know neither me nor my Father', note: 'sc before i is sh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'He spoke these words in the treasury, teaching in the temple. No one seized him, because his hour had not yet come. necdum is not yet. c before i is ch in gazophylacio.',
        lines: [
          { form: 'Hæc verba locutus est Jesus in gazophylacio', sound: 'hek VER-bah loh-KOO-toos est YEH-soos in gah-zoh-fee-LAH-chee-oh', gloss: 'Jesus spoke these words in the treasury', note: 'c before i is ch. ph is f.', href: '/lexicon/L0001' },
          { form: 'docens in templo', sound: 'DOH-chens in TEM-ploh', gloss: 'teaching in the temple', note: 'c before e is ch.' },
          { form: 'nemo apprehendit eum, quia necdum venerat hora ejus', sound: 'NEH-moh ahp-preh-HEN-deet EH-oom, KWEE-ah NEK-doom VEH-neh-raht HOH-rah EH-yoos', gloss: 'no one seized him, because his hour had not yet come' },
        ],
      },
      {
        title: 'If you knew',
        body: 'si me sciretis looks at a knowing they do not have. The second sciretis is what would follow. forsitan is perhaps.',
        lines: [
          { form: 'si me sciretis', sound: 'see meh shee-REH-tees', gloss: 'if you knew me', note: 'sc before i is sh.' },
          { form: 'forsitan et Patrem meum sciretis', sound: 'FOR-see-tahn et PAH-trem MEH-oom shee-REH-tees', gloss: 'you would perhaps know my Father also', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the hour. necdum venerat is had not yet come.',
        lines: [
          { form: 'quia necdum venerat hora ejus', sound: 'KWEE-ah NEK-doom VEH-neh-raht HOH-rah EH-yoos', gloss: 'because his hour had not yet come' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si me sciretis, forsitan et Patrem meum sciretis mean?', answer: 'If you knew me, you would perhaps know my Father also.' },
      { prompt: 'What does necdum venerat hora ejus mean?', answer: 'His hour had not yet come.' },
      { prompt: 'How do you say scitis and sciretis?', answer: 'SHEE-tees and shee-REH-tees. sc before i is sh.' },
    ],
  }
}

function youWillDie(): CourseLesson {
  return {
    slug: 'you-will-die-in-sin',
    title: 'You will die in your sin',
    aim: 'Hear moriemini as you will die.',
    practices: ['in peccato vestro moriemini, you will die in your sin', 'si non credideritis quia ego sum, if you do not believe that I am'],
    passage: { reference: 'John 8:21–24', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'You will die',
        body: 'moriemini is you will die. in peccato vestro moriemini is you will die in your sin. si enim non credideritis quia ego sum is for if you do not believe that I am. credideritis looks at the believing as something they must have done. peccatum is sin.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I go, and you will seek me, and you will die in your sin. Where I go, you cannot come. Say that.',
        lines: [
          { form: 'Ego vado, et quæretis me, et in peccato vestro moriemini', sound: 'EH-goh VAH-doh, et kweh-REH-tees meh, et in pehk-KAH-toh VEHS-troh moh-ree-EH-mee-nee', gloss: 'I go, and you will seek me, and you will die in your sin', href: '/lexicon/L0023' },
          { form: 'Quo ego vado, vos non potestis venire', sound: 'kwoh EH-goh VAH-doh, vohs non poh-TEHS-tees veh-NEE-reh', gloss: 'Where I go, you cannot come' },
        ],
      },
      {
        title: 'The words',
        body: 'The Jews ask whether he will kill himself. He says, You are from below, I am from above. You are of this world, I am not of this world. c before i is ch in interficiet.',
        lines: [
          { form: 'Numquid interficiet semetipsum', sound: 'NOOM-kweed in-ter-FEE-chee-et seh-meh-TEEP-soom', gloss: 'Will he kill himself?', note: 'c before i is ch.' },
          { form: 'Vos de deorsum estis, ego de supernis sum', sound: 'vohs deh deh-OR-soom EHS-tees, EH-goh deh soo-PER-nees soom', gloss: 'You are from below, I am from above' },
          { form: 'Vos de mundo hoc estis, ego non sum de hoc mundo', sound: 'vohs deh MOON-doh hok EHS-tees, EH-goh non soom deh hok MOON-doh', gloss: 'You are of this world, I am not of this world' },
        ],
      },
      {
        title: 'You will die',
        body: 'moriemini is the future. The place of that death is in your sin. The way out is to believe that I am.',
        lines: [
          { form: 'moriemini in peccatis vestris', sound: 'moh-ree-EH-mee-nee in pehk-KAH-tees VEHS-trees', gloss: 'you will die in your sins', href: '/lexicon/L0023' },
          { form: 'si enim non credideritis quia ego sum', sound: 'see EH-neem non kreh-dee-deh-REE-tees KWEE-ah EH-goh soom', gloss: 'for if you do not believe that I am' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the condition, then the death in sin.',
        lines: [
          { form: 'si enim non credideritis quia ego sum, moriemini in peccato vestro', sound: 'see EH-neem non kreh-dee-deh-REE-tees KWEE-ah EH-goh soom, moh-ree-EH-mee-nee in pehk-KAH-toh VEHS-troh', gloss: 'for if you do not believe that I am, you will die in your sin' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in peccato vestro moriemini mean?', answer: 'You will die in your sin.' },
      { prompt: 'What does si enim non credideritis quia ego sum mean?', answer: 'For if you do not believe that I am.' },
      { prompt: 'How do you say interficiet?', answer: 'in-ter-FEE-chee-et. c before i is ch.' },
    ],
  }
}

function theBeginning(): CourseLesson {
  return {
    slug: 'the-beginning-who-speaks',
    title: 'The Beginning, who speaks',
    aim: 'Hear Principium as the Beginning.',
    practices: ['Principium, qui et loquor vobis, the Beginning, who also speak to you', 'a meipso facio nihil, of myself I do nothing'],
    passage: { reference: 'John 8:25–29', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'The Beginning',
        body: 'They ask, Who are you? He says, Principium, qui et loquor vobis, the Beginning, who also speak to you. c before i in Principium is ch, not ts. When you have lifted up the Son of Man, then you will know that I am.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They said, Who are you? Jesus said to them, The Beginning, who also speak to you. Say that.',
        lines: [
          { form: 'Tu quis es?', sound: 'too kwees ehs', gloss: 'Who are you?' },
          { form: 'Principium, qui et loquor vobis', sound: 'preen-CHEE-pee-oom, kwee et LOH-kwor VOH-bees', gloss: 'The Beginning, who also speak to you', note: 'c before i is ch, not ts.' },
        ],
      },
      {
        title: 'The words',
        body: 'I have much to say about you, and to judge. But he who sent me is true, and what I have heard from him, these things I speak in the world. They did not know that he was speaking of the Father as God. gn is ny.',
        lines: [
          { form: 'sed qui me misit, verax est', sound: 'sed kwee meh MEE-seet, VEH-rahks est', gloss: 'but he who sent me is true' },
          { form: 'et ego quæ audivi ab eo, hæc loquor in mundo', sound: 'et EH-goh kweh ow-DEE-vee ahb EH-oh, hek LOH-kwor in MOON-doh', gloss: 'and what I have heard from him, these things I speak in the world' },
          { form: 'non cognoverunt quia Patrem ejus dicebat Deum', sound: 'non koh-nyoh-VEH-roont KWEE-ah PAH-trem EH-yoos DEE-cheh-baht DEH-oom', gloss: 'they did not know that he was calling his Father God', note: 'gn is ny. c before e is ch.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The Beginning',
        body: 'Principium is his answer to Who are you? The same line says he is the one speaking to them. c before i is ch.',
        lines: [
          { form: 'Principium', sound: 'preen-CHEE-pee-oom', gloss: 'the Beginning', note: 'c before i is ch.' },
          { form: 'qui et loquor vobis', sound: 'kwee et LOH-kwor VOH-bees', gloss: 'who also speak to you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'When you have lifted up the Son of Man, then you will know that I am, and that of myself I do nothing. He who sent me is with me. sc before e is sh in cognoscetis.',
        lines: [
          { form: 'Cum exaltaveritis Filium hominis, tunc cognoscetis quia ego sum', sound: 'koom eks-ahl-tah-veh-REE-tees FEE-lee-oom HOH-mee-nees, toonk koh-nyoh-SHEH-tees KWEE-ah EH-goh soom', gloss: 'When you have lifted up the Son of Man, then you will know that I am', note: 'gn is ny. sc before e is sh.', href: '/lexicon/L0032' },
          { form: 'et a meipso facio nihil, sed sicut docuit me Pater, hæc loquor', sound: 'et ah meh-EEP-soh FAH-chee-oh NEE-heel, sed SEE-koot DOH-koo-eet meh PAH-ter, hek LOH-kwor', gloss: 'and of myself I do nothing, but as the Father taught me, these things I speak', note: 'c before i is ch.', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Principium, qui et loquor vobis mean?', answer: 'The Beginning, who also speak to you.' },
      { prompt: 'What does Cum exaltaveritis Filium hominis mean?', answer: 'When you have lifted up the Son of Man.' },
      { prompt: 'Why is Principium preen-CHEE-pee-oom, and cognoscetis koh-nyoh-SHEH-tees?', answer: 'c before i is ch in Principium. gn is ny, and sc before e is sh, in cognoscetis.' },
    ],
  }
}

function theTruthWillFree(): CourseLesson {
  return {
    slug: 'the-truth-will-free',
    title: 'The truth will set you free',
    aim: 'Hear veritas liberabit vos as the truth will set you free.',
    practices: ['veritas liberabit vos, the truth will set you free', 'si manseritis, if you remain'],
    passage: { reference: 'John 8:30–32', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Will set free',
        body: 'liberabit is will set free. veritas liberabit vos is the truth will set you free. That follows if you remain in his word. veritas is truth. sermo is word.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'While he was saying these things, many believed in him. Say the condition he gives to the Jews who had believed him.',
        lines: [
          { form: 'Hæc illo loquente, multi crediderunt in eum', sound: 'hek EEL-loh loh-KWEN-teh, MOOL-tee kreh-dee-DEH-roont in EH-oom', gloss: 'While he was saying these things, many believed in him' },
          { form: 'Si vos manseritis in sermone meo', sound: 'see vohs mahn-seh-REE-tees in ser-MOH-neh MEH-oh', gloss: 'If you remain in my word', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'vere discipuli mei eritis is you will truly be my disciples. sc before i is sh. Then you will know the truth.',
        lines: [
          { form: 'vere discipuli mei eritis', sound: 'VEH-reh dee-SHEE-poo-lee MEH-ee EH-ree-tees', gloss: 'you will truly be my disciples', note: 'sc before i is sh.' },
          { form: 'et cognoscetis veritatem', sound: 'et koh-nyoh-SHEH-tees veh-ree-TAH-tem', gloss: 'and you will know the truth', note: 'gn is ny. sc before e is sh.', href: '/lexicon/L0018' },
        ],
      },
      {
        title: 'The truth will set you free',
        body: 'veritas is the subject. liberabit is will set free. vos is you, the object. The freedom is still to come, after the remaining and the knowing.',
        lines: [
          { form: 'veritas liberabit vos', sound: 'VEH-ree-tahs lee-beh-RAH-beet vohs', gloss: 'the truth will set you free', href: '/lexicon/L0018' },
          { form: 'et cognoscetis veritatem', sound: 'et koh-nyoh-SHEH-tees veh-ree-TAH-tem', gloss: 'and you will know the truth' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the whole promise. If you remain in my word, you will know the truth, and the truth will set you free.',
        lines: [
          { form: 'Si vos manseritis in sermone meo, vere discipuli mei eritis', sound: 'see vohs mahn-seh-REE-tees in ser-MOH-neh MEH-oh, VEH-reh dee-SHEE-poo-lee MEH-ee EH-ree-tees', gloss: 'If you remain in my word, you will truly be my disciples' },
          { form: 'et cognoscetis veritatem, et veritas liberabit vos', sound: 'et koh-nyoh-SHEH-tees veh-ree-TAH-tem, et VEH-ree-tahs lee-beh-RAH-beet vohs', gloss: 'and you will know the truth, and the truth will set you free', href: '/lexicon/L0018' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does veritas liberabit vos mean?', answer: 'The truth will set you free.' },
      { prompt: 'What must they do first?', answer: 'Remain in his word. Si vos manseritis in sermone meo.' },
      { prompt: 'How do you say cognoscetis and discipuli?', answer: 'koh-nyoh-SHEH-tees. gn is ny, and sc before e is sh. dee-SHEE-poo-lee. sc before i is sh.' },
    ],
  }
}

function aSlaveOfSin(): CourseLesson {
  return {
    slug: 'a-slave-of-sin',
    title: 'A slave of sin',
    aim: 'Hear servus est peccati as he is a slave of sin.',
    practices: ['servus est peccati, he is a slave of sin', 'si vos filius liberaverit, if the Son sets you free'],
    passage: { reference: 'John 8:33–36', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Of sin',
        body: 'peccati is of sin. servus est peccati is he is a slave of sin. Everyone who does sin is a slave of sin. The slave does not remain in the house forever. The son remains forever. peccatum is sin. filius is son.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They answered, We are the seed of Abraham, and we have never been slaves to anyone. How do you say, You will be free? Say that. æ is eh.',
        lines: [
          { form: 'Semen Abrahæ sumus, et nemini servivimus umquam', sound: 'SEH-men ah-BRAH-eh soo-moos, et NEH-mee-nee ser-VEE-vee-moos OOM-kwahm', gloss: 'We are the seed of Abraham, and we have never been slaves to anyone', note: 'æ is eh.' },
          { form: 'quomodo tu dicis: Liberi eritis?', sound: 'KWOH-moh-doh too DEE-chees: LEE-beh-ree EH-ree-tees', gloss: 'how do you say, You will be free?', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'The slave does not remain in the house forever. The son remains forever. If the Son sets you free, you will be free indeed.',
        lines: [
          { form: 'Servus autem non manet in domo in æternum', sound: 'SER-voos OW-tem non MAH-net in DOH-moh in eh-TER-noom', gloss: 'But the slave does not remain in the house forever', note: 'æ is eh.' },
          { form: 'filius autem manet in æternum', sound: 'FEE-lee-oos OW-tem MAH-net in eh-TER-noom', gloss: 'but the son remains forever', href: '/lexicon/L0032' },
          { form: 'Si ergo vos filius liberaverit, vere liberi eritis', sound: 'see ER-goh vohs FEE-lee-oos lee-beh-RAH-veh-reet, VEH-reh LEE-beh-ree EH-ree-tees', gloss: 'So if the Son sets you free, you will be free indeed', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'A slave of sin',
        body: 'peccati names the master. The one who does sin is not free. He is a slave of that sin.',
        lines: [
          { form: 'omnis qui facit peccatum, servus est peccati', sound: 'OM-nees kwee FAH-cheet pehk-KAH-toom, SER-voos est pehk-KAH-tee', gloss: 'everyone who does sin is a slave of sin', note: 'c before i is ch.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the slave, then the son who sets free.',
        lines: [
          { form: 'servus est peccati', sound: 'SER-voos est pehk-KAH-tee', gloss: 'he is a slave of sin', href: '/lexicon/L0023' },
          { form: 'Si ergo vos filius liberaverit, vere liberi eritis', sound: 'see ER-goh vohs FEE-lee-oos lee-beh-RAH-veh-reet, VEH-reh LEE-beh-ree EH-ree-tees', gloss: 'So if the Son sets you free, you will be free indeed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does servus est peccati mean?', answer: 'He is a slave of sin. peccati is of sin.' },
      { prompt: 'What does Si ergo vos filius liberaverit, vere liberi eritis mean?', answer: 'So if the Son sets you free, you will be free indeed.' },
      { prompt: 'How do you say Abrahæ?', answer: 'ah-BRAH-eh. æ is eh.' },
    ],
  }
}

function doTheWorks(): CourseLesson {
  return {
    slug: 'do-the-works-of-abraham',
    title: 'Do the works of Abraham',
    aim: 'Hear opera Abrahæ facite as do the works of Abraham.',
    practices: ['opera Abrahæ facite, do the works of Abraham', 'sermo meus non capit in vobis, my word has no place in you'],
    passage: { reference: 'John 8:37–41', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Do the works',
        body: 'facite is do, said to more than one. opera Abrahæ facite is do the works of Abraham. If you are children of Abraham, that is what you do. They are seeking to kill him, a thing Abraham did not do.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I know that you are children of Abraham. But you seek to kill me, because my word has no place in you. Say that.',
        lines: [
          { form: 'Scio quia filii Abrahæ estis', sound: 'SHEE-oh KWEE-ah FEE-lee-ee ah-BRAH-eh EHS-tees', gloss: 'I know that you are children of Abraham', note: 'sc before i is sh. æ is eh.', href: '/lexicon/L0032' },
          { form: 'sed quæritis me interficere, quia sermo meus non capit in vobis', sound: 'sed KWEH-ree-tees meh in-ter-FEE-cheh-reh, KWEE-ah SER-moh MEH-oos non KAH-peet in VOH-bees', gloss: 'but you seek to kill me, because my word has no place in you', note: 'c before e is ch.', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'What I have seen with my Father, I speak. What you have seen with your father, you do. They say, Our father is Abraham. c before i is ch in facitis.',
        lines: [
          { form: 'Ego quod vidi apud Patrem meum, loquor', sound: 'EH-goh kwod VEE-dee AH-pood PAH-trem MEH-oom, LOH-kwor', gloss: 'What I have seen with my Father, I speak', href: '/lexicon/L0031' },
          { form: 'et vos quæ vidistis apud patrem vestrum, facitis', sound: 'et vohs kweh vee-DEES-tees AH-pood PAH-trem VEHS-troom, FAH-chee-tees', gloss: 'and what you have seen with your father, you do', note: 'c before i is ch.', href: '/lexicon/L0031' },
          { form: 'Pater noster Abraham est', sound: 'PAH-ter NOHS-ter AH-brah-hahm est', gloss: 'Our father is Abraham', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Do the works of Abraham',
        body: 'facite is the command. opera Abrahæ is the works of Abraham, the object. If they are his children, the works should be his.',
        lines: [
          { form: 'Si filii Abrahæ estis, opera Abrahæ facite', sound: 'see FEE-lee-ee ah-BRAH-eh EHS-tees, OH-peh-rah ah-BRAH-eh FAH-chee-teh', gloss: 'If you are children of Abraham, do the works of Abraham', note: 'æ is eh. c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Now you seek to kill me, a man who has told you the truth, which I heard from God. Abraham did not do this. You do the works of your father. They say they have one Father, God. ti before a vowel in fornicatione is ts.',
        lines: [
          { form: 'hominem, qui veritatem vobis locutus sum, quam audivi a Deo', sound: 'HOH-mee-nem, kwee veh-ree-TAH-tem VOH-bees loh-KOO-toos soom, kwahm ow-DEE-vee ah DEH-oh', gloss: 'a man who has told you the truth, which I heard from God', href: '/lexicon/L0018' },
          { form: 'Nos ex fornicatione non sumus nati: unum patrem habemus Deum', sound: 'nohs eks for-nee-kah-tsee-OH-neh non soo-moos NAH-tee: OO-noom PAH-trem hah-BEH-moos DEH-oom', gloss: 'We were not born of fornication. We have one Father, God', note: 'ti before a vowel is ts.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si filii Abrahæ estis, opera Abrahæ facite mean?', answer: 'If you are children of Abraham, do the works of Abraham.' },
      { prompt: 'What does sermo meus non capit in vobis mean?', answer: 'My word has no place in you.' },
      { prompt: 'How do you say Scio and facite?', answer: 'SHEE-oh. sc before i is sh. FAH-chee-teh. c before i is ch.' },
    ],
  }
}

function ifGodWereYourFather(): CourseLesson {
  return {
    slug: 'if-god-were-your-father',
    title: 'If God were your father',
    aim: 'Hear si Deus pater vester esset as if God were your father.',
    practices: ['diligeretis utique et me, you would surely love me also', 'Vos ex patre diabolo estis, you are of your father the devil'],
    passage: { reference: 'John 8:42–44', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'If he were',
        body: 'esset is he were. diligeretis is you would love. Si Deus pater vester esset, diligeretis utique et me is if God were your father, you would surely love me also. He is not saying that God is their father. He is saying what would follow if that were so. g before e is j in diligeretis.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If God were your father, you would surely love me also. For I came forth from God, and I have come. Say that.',
        lines: [
          { form: 'Si Deus pater vester esset, diligeretis utique et me', sound: 'see DEH-oos PAH-ter VEHS-ter EHS-set, dee-lee-jeh-REH-tees OO-tee-kweh et meh', gloss: 'If God were your father, you would surely love me also', note: 'g before e is j.', href: '/lexicon/L0020' },
          { form: 'ego enim ex Deo processi, et veni', sound: 'EH-goh EH-neem eks DEH-oh proh-CHES-see, et VEH-nee', gloss: 'for I came forth from God, and I have come', note: 'c before e is ch.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'For I have not come from myself, but he sent me. Why do you not know my speech? Because you cannot hear my word. gn is ny. sc before i is sh.',
        lines: [
          { form: 'neque enim a meipso veni, sed ille me misit', sound: 'NEH-kweh EH-neem ah meh-EEP-soh VEH-nee, sed EEL-leh meh MEE-seet', gloss: 'for I have not come from myself, but he sent me' },
          { form: 'Quare loquelam meam non cognoscitis?', sound: 'KWAH-reh loh-KWEH-lahm MEH-ahm non koh-NYOH-shee-tees', gloss: 'Why do you not know my speech?', note: 'gn is ny. sc before i is sh.' },
          { form: 'Quia non potestis audire sermonem meum', sound: 'KWEE-ah non poh-TEHS-tees ow-DEE-reh ser-MOH-nem MEH-oom', gloss: 'Because you cannot hear my word', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'If he were',
        body: 'esset and diligeretis stand together. The father they would have, and the love that would follow, are both outside what is the case. You are of your father the devil.',
        lines: [
          { form: 'Si Deus pater vester esset', sound: 'see DEH-oos PAH-ter VEHS-ter EHS-set', gloss: 'If God were your father', href: '/lexicon/L0020' },
          { form: 'Vos ex patre diabolo estis', sound: 'vohs eks PAH-treh dee-AH-boh-loh EHS-tees', gloss: 'You are of your father the devil', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He was a murderer from the beginning, and he did not stand in the truth, because truth is not in him. When he speaks a lie, he speaks from his own, because he is a liar and the father of it. ti before a vowel in initio is ts.',
        lines: [
          { form: 'Ille homicida erat ab initio, et in veritate non stetit', sound: 'EEL-leh hoh-mee-CHEE-dah EH-raht ahb ee-NEE-tsee-oh, et in veh-ree-TAH-teh non STEH-teet', gloss: 'He was a murderer from the beginning, and he did not stand in the truth', note: 'c before i is ch. ti before a vowel is ts.', href: '/lexicon/L0018' },
          { form: 'quia mendax est, et pater ejus', sound: 'KWEE-ah MEN-dahks est, et PAH-ter EH-yoos', gloss: 'because he is a liar, and the father of it', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si Deus pater vester esset, diligeretis utique et me mean?', answer: 'If God were your father, you would surely love me also.' },
      { prompt: 'What does Vos ex patre diabolo estis mean?', answer: 'You are of your father the devil.' },
      { prompt: 'How do you say diligeretis and initio?', answer: 'dee-lee-jeh-REH-tees. g before e is j. ee-NEE-tsee-oh. ti before a vowel is ts.' },
    ],
  }
}

function heWhoIsOfGod(): CourseLesson {
  return {
    slug: 'he-who-is-of-god',
    title: 'He who is of God',
    aim: 'Hear qui ex Deo est as he who is of God.',
    practices: ['verba Dei audit, he hears the words of God', 'ex Deo non estis, you are not of God'],
    passage: { reference: 'John 8:45–47', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Of God',
        body: 'ex Deo is of God, or from God. Qui ex Deo est, verba Dei audit is he who is of God hears the words of God. Therefore you do not hear, because you are not of God. verbum is word. Deus is God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'But if I say the truth, you do not believe me. Who of you will convict me of sin? If I say the truth, why do you not believe me? Say that.',
        lines: [
          { form: 'Ego autem si veritatem dico, non creditis mihi', sound: 'EH-goh OW-tem see veh-ree-TAH-tem DEE-koh, non KREH-dee-tees MEE-hee', gloss: 'But if I say the truth, you do not believe me', note: 'c before i is ch.', href: '/lexicon/L0018' },
          { form: 'Quis ex vobis arguet me de peccato?', sound: 'kwees eks VOH-bees AR-goo-et meh deh pehk-KAH-toh', gloss: 'Who of you will convict me of sin?', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The words',
        body: 'If I tell you the truth, why do you not believe me? The hearing belongs to the one who is of God.',
        lines: [
          { form: 'si veritatem dico vobis, quare non creditis mihi?', sound: 'see veh-ree-TAH-tem DEE-koh VOH-bees, KWAH-reh non KREH-dee-tees MEE-hee', gloss: 'if I tell you the truth, why do you not believe me?', href: '/lexicon/L0018' },
          { form: 'Propterea vos non auditis', sound: 'prop-TEH-reh-ah vohs non ow-DEE-tees', gloss: 'Therefore you do not hear' },
        ],
      },
      {
        title: 'Of God',
        body: 'ex Deo names the source. The one who is from God hears God. They do not hear, because that source is not theirs.',
        lines: [
          { form: 'Qui ex Deo est, verba Dei audit', sound: 'kwee eks DEH-oh est, VER-bah DEH-ee OW-deet', gloss: 'He who is of God hears the words of God', href: '/lexicon/L0001' },
          { form: 'quia ex Deo non estis', sound: 'KWEE-ah eks DEH-oh non EHS-tees', gloss: 'because you are not of God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the hearing, then the reason they do not hear.',
        lines: [
          { form: 'Qui ex Deo est, verba Dei audit', sound: 'kwee eks DEH-oh est, VER-bah DEH-ee OW-deet', gloss: 'He who is of God hears the words of God', href: '/lexicon/L0020' },
          { form: 'Propterea vos non auditis, quia ex Deo non estis', sound: 'prop-TEH-reh-ah vohs non ow-DEE-tees, KWEE-ah eks DEH-oh non EHS-tees', gloss: 'Therefore you do not hear, because you are not of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Qui ex Deo est, verba Dei audit mean?', answer: 'He who is of God hears the words of God.' },
      { prompt: 'Why do they not hear?', answer: 'Because they are not of God. quia ex Deo non estis.' },
      { prompt: 'What does Quis ex vobis arguet me de peccato mean?', answer: 'Who of you will convict me of sin?' },
    ],
  }
}

function willNotSeeDeath(): CourseLesson {
  return {
    slug: 'will-not-see-death',
    title: 'He will not see death',
    aim: 'Hear mortem non videbit as he will not see death.',
    practices: ['si quis servaverit, if anyone keeps', 'mortem non videbit in æternum, he will not see death forever'],
    passage: { reference: 'John 8:48–51', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Will not see death',
        body: 'servaverit is he keeps, looking at the keeping as done. videbit is he will see. si quis sermonem meum servaverit, mortem non videbit in æternum is if anyone keeps my word, he will not see death forever. sermo is word.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews answered, Do we not say well that you are a Samaritan and have a demon? Say his answer. æ is eh.',
        lines: [
          { form: 'Nonne bene dicimus nos quia Samaritanus es tu, et dæmonium habes?', sound: 'NON-neh BEH-neh DEE-chee-moos nohs KWEE-ah sah-mah-ree-TAH-noos ehs too, et deh-MOH-nee-oom HAH-behs', gloss: 'Do we not say well that you are a Samaritan and have a demon?', note: 'c before i is ch. æ is eh.' },
          { form: 'Ego dæmonium non habeo', sound: 'EH-goh deh-MOH-nee-oom non HAH-beh-oh', gloss: 'I do not have a demon', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'But I honor my Father, and you have dishonored me. I do not seek my own glory. There is one who seeks, and judges. gloria is glory.',
        lines: [
          { form: 'sed honorifico Patrem meum, et vos inhonorastis me', sound: 'sed hoh-noh-REE-fee-koh PAH-trem MEH-oom, et vohs in-hoh-noh-RAHS-tees meh', gloss: 'but I honor my Father, and you have dishonored me', href: '/lexicon/L0031' },
          { form: 'Ego autem non quæro gloriam meam', sound: 'EH-goh OW-tem non KWEH-roh GLOH-ree-ahm MEH-ahm', gloss: 'But I do not seek my own glory', href: '/lexicon/L0034' },
          { form: 'est qui quærat, et judicet', sound: 'est kwee KWEH-raht, et YOO-dee-chet', gloss: 'there is one who seeks, and judges', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Will not see death',
        body: 'servaverit is the condition. mortem non videbit is what follows. The death is the object he will not see.',
        lines: [
          { form: 'si quis sermonem meum servaverit', sound: 'see kwees ser-MOH-nem MEH-oom ser-VAH-veh-reet', gloss: 'if anyone keeps my word', href: '/lexicon/L0039' },
          { form: 'mortem non videbit in æternum', sound: 'MOR-tem non vee-DEH-beet in eh-TER-noom', gloss: 'he will not see death forever', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the amen line.',
        lines: [
          { form: 'si quis sermonem meum servaverit, mortem non videbit in æternum', sound: 'see kwees ser-MOH-nem MEH-oom ser-VAH-veh-reet, MOR-tem non vee-DEH-beet in eh-TER-noom', gloss: 'if anyone keeps my word, he will not see death forever' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si quis sermonem meum servaverit, mortem non videbit in æternum mean?', answer: 'If anyone keeps my word, he will not see death forever.' },
      { prompt: 'What does Ego dæmonium non habeo mean?', answer: 'I do not have a demon.' },
      { prompt: 'How do you say dæmonium and judicet?', answer: 'deh-MOH-nee-oom. æ is eh. YOO-dee-chet. c before e is ch.' },
    ],
  }
}

function greaterThanAbraham(): CourseLesson {
  return {
    slug: 'greater-than-abraham',
    title: 'Greater than Abraham',
    aim: 'Hear numquid tu major es as are you greater.',
    practices: ['numquid tu major es patre nostro Abraham, are you greater than our father Abraham', 'gloria mea nihil est, my glory is nothing'],
    passage: { reference: 'John 8:52–55', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Greater than',
        body: 'major is greater. patre is than our father, the from-form after a comparison. Numquid tu major es patre nostro Abraham is are you greater than our father Abraham, and the question leans toward no. If I glorify myself, my glory is nothing. gloria is glory.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Now we know that you have a demon. Abraham died, and the prophets, and you say, If anyone keeps my word, he will not taste death forever. Say that.',
        lines: [
          { form: 'Nunc cognovimus quia dæmonium habes', sound: 'noonk koh-NYOH-vee-moos KWEE-ah deh-MOH-nee-oom HAH-behs', gloss: 'Now we know that you have a demon', note: 'gn is ny. æ is eh.' },
          { form: 'Abraham mortuus est, et prophetæ', sound: 'AH-brah-hahm MOR-too-oos est, et proh-FEH-teh', gloss: 'Abraham died, and the prophets', note: 'æ is eh. ph is f.' },
        ],
      },
      {
        title: 'The words',
        body: 'Are you greater than our father Abraham, who died? And the prophets died. Who do you make yourself? numquid leans toward no.',
        lines: [
          { form: 'Numquid tu major es patre nostro Abraham, qui mortuus est?', sound: 'NOOM-kweed too MAH-yor ehs PAH-treh NOH-stroh AH-brah-hahm, kwee MOR-too-oos est', gloss: 'Are you greater than our father Abraham, who died?', href: '/lexicon/L0031' },
          { form: 'et prophetæ mortui sunt', sound: 'et proh-FEH-teh MOR-too-ee soont', gloss: 'and the prophets died', note: 'æ is eh. ph is f.' },
          { form: 'Quem teipsum facis?', sound: 'kwem teh-EEP-soom FAH-chees', gloss: 'Who do you make yourself?', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Greater than',
        body: 'major es patre is you are greater than our father. patre is the from-form. The glory he will not take for himself belongs to the Father.',
        lines: [
          { form: 'major es patre nostro Abraham', sound: 'MAH-yor ehs PAH-treh NOH-stroh AH-brah-hahm', gloss: 'you are greater than our father Abraham', href: '/lexicon/L0031' },
          { form: 'Si ego glorifico meipsum, gloria mea nihil est', sound: 'see EH-goh gloh-ree-FEE-koh meh-EEP-soom, GLOH-ree-ah MEH-ah NEE-heel est', gloss: 'If I glorify myself, my glory is nothing', href: '/lexicon/L0034' },
        ],
      },
      {
        title: 'Say it again',
        body: 'It is my Father who glorifies me, whom you say is your God. And you have not known him. But I know him, and I keep his word.',
        lines: [
          { form: 'est Pater meus, qui glorificat me, quem vos dicitis quia Deus vester est', sound: 'est PAH-ter MEH-oos, kwee gloh-ree-FEE-kaht meh, kwem vohs DEE-chee-tees KWEE-ah DEH-oos VEHS-ter est', gloss: 'it is my Father who glorifies me, whom you say is your God', note: 'c before i is ch.', href: '/lexicon/L0020' },
          { form: 'Sed scio eum, et sermonem ejus servo', sound: 'sed SHEE-oh EH-oom, et ser-MOH-nem EH-yoos SER-voh', gloss: 'But I know him, and I keep his word', note: 'sc before i is sh.', href: '/lexicon/L0039' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Numquid tu major es patre nostro Abraham mean?', answer: 'Are you greater than our father Abraham? numquid leans toward no. patre is the from-form after greater.' },
      { prompt: 'What does Si ego glorifico meipsum, gloria mea nihil est mean?', answer: 'If I glorify myself, my glory is nothing.' },
      { prompt: 'How do you say cognovimus and scio?', answer: 'koh-NYOH-vee-moos. gn is ny. SHEE-oh. sc before i is sh.' },
    ],
  }
}

function beforeAbraham(): CourseLesson {
  return {
    slug: 'before-abraham',
    title: 'Before Abraham came to be',
    aim: 'Hear antequam Abraham fieret as before Abraham came to be.',
    practices: ['antequam Abraham fieret, ego sum, before Abraham came to be, I am', 'exsultavit ut videret, he rejoiced to see'],
    passage: { reference: 'John 8:56–59', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'Before he came to be',
        body: 'antequam is before. fieret is he came to be. antequam Abraham fieret, ego sum is before Abraham came to be, I am. fieret is inside the before-clause. ego sum stands as the main claim. Abraham rejoiced to see his day.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Abraham your father rejoiced to see my day. He saw it, and was glad. Say that. Then the claim that follows their question.',
        lines: [
          { form: 'Abraham pater vester exsultavit ut videret diem meum', sound: 'AH-brah-hahm PAH-ter VEHS-ter eks-ool-TAH-veet oot vee-DEH-ret DEE-em MEH-oom', gloss: 'Abraham your father rejoiced to see my day', note: 'x is ks.', href: '/lexicon/L0031' },
          { form: 'vidit, et gavisus est', sound: 'VEE-deet, et gah-VEE-soos est', gloss: 'he saw it, and was glad' },
        ],
      },
      {
        title: 'The words',
        body: 'You are not yet fifty years old, and have you seen Abraham? g before i is j in quinquaginta.',
        lines: [
          { form: 'Quinquaginta annos nondum habes', sound: 'kween-kwah-JEEN-tah AHN-nohs NON-doom HAH-behs', gloss: 'You are not yet fifty years old', note: 'g before i is j.' },
          { form: 'et Abraham vidisti?', sound: 'et AH-brah-hahm vee-DEES-tee', gloss: 'and have you seen Abraham?' },
        ],
      },
      {
        title: 'Before he came to be',
        body: 'antequam Abraham fieret puts Abraham becoming into the before-clause. ego sum is not in that clause. I am, before that coming to be.',
        lines: [
          { form: 'antequam Abraham fieret', sound: 'ahn-TEH-kwahm AH-brah-hahm FEE-eh-ret', gloss: 'before Abraham came to be' },
          { form: 'ego sum', sound: 'EH-goh soom', gloss: 'I am' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They took up stones to throw at him. Jesus hid himself and went out of the temple. c before e is ch in jacerent.',
        lines: [
          { form: 'Amen, amen dico vobis, antequam Abraham fieret, ego sum', sound: 'AH-men, AH-men DEE-koh VOH-bees, ahn-TEH-kwahm AH-brah-hahm FEE-eh-ret, EH-goh soom', gloss: 'Amen, amen, I say to you, before Abraham came to be, I am', note: 'c before i is ch.' },
          { form: 'Tulerunt ergo lapides, ut jacerent in eum', sound: 'TOO-leh-roont ER-goh LAH-pee-dehs, oot YAH-cheh-rent in EH-oom', gloss: 'They took up stones, to throw them at him', note: 'c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does antequam Abraham fieret, ego sum mean?', answer: 'Before Abraham came to be, I am.' },
      { prompt: 'What does Abraham pater vester exsultavit ut videret diem meum mean?', answer: 'Abraham your father rejoiced to see my day.' },
      { prompt: 'How do you say quinquaginta and jacerent?', answer: 'kween-kwah-JEEN-tah. g before i is j. YAH-cheh-rent. c before e is ch.' },
    ],
  }
}

function blindFromBirth(): CourseLesson {
  return {
    slug: 'blind-from-birth',
    title: 'Blind from birth',
    aim: 'Hear a nativitate as from birth.',
    practices: ['cæcum a nativitate, blind from birth', 'neque hic peccavit, neque parentes ejus, neither this man sinned, nor his parents'],
    passage: { reference: 'John 9:1–3', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'From birth',
        body: 'a nativitate is from birth. a takes nativitate, the from-form. He saw a man blind from birth. Neither this man sinned, nor his parents, but the works of God were to be shown in him. c before æ is ch.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And passing by, Jesus saw a man blind from birth. Say that.',
        lines: [
          { form: 'Et præteriens Jesus vidit hominem cæcum a nativitate', sound: 'et preh-TEH-ree-ens YEH-soos VEE-deet HOH-mee-nem CHEH-koom ah nah-tee-vee-TAH-teh', gloss: 'And passing by, Jesus saw a man blind from birth', note: 'æ is eh. c before æ is ch.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The words',
        body: 'Rabbi, who sinned, this man, or his parents, that he was born blind? sc before e is sh in nasceretur.',
        lines: [
          { form: 'Rabbi, quis peccavit, hic, aut parentes ejus', sound: 'RAHB-bee, kwees pehk-KAH-veet, heek, owt pah-REN-tehs EH-yoos', gloss: 'Rabbi, who sinned, this man, or his parents', href: '/lexicon/L0023' },
          { form: 'ut cæcus nasceretur', sound: 'oot CHEH-koos nah-sheh-REH-toor', gloss: 'that he was born blind', note: 'c before æ is ch. sc before e is sh.' },
        ],
      },
      {
        title: 'From birth',
        body: 'a nativitate names the time he has been blind. The blindness is not charged to him or to his parents.',
        lines: [
          { form: 'cæcum a nativitate', sound: 'CHEH-koom ah nah-tee-vee-TAH-teh', gloss: 'blind from birth', note: 'c before æ is ch.' },
          { form: 'Neque hic peccavit, neque parentes ejus', sound: 'NEH-kweh heek pehk-KAH-veet, NEH-kweh pah-REN-tehs EH-yoos', gloss: 'Neither this man sinned, nor his parents', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'Say it again',
        body: 'But that the works of God may be shown in him.',
        lines: [
          { form: 'sed ut manifestentur opera Dei in illo', sound: 'sed oot mah-nee-fehs-TEN-toor OH-peh-rah DEH-ee in EEL-loh', gloss: 'but that the works of God may be shown in him', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cæcum a nativitate mean?', answer: 'Blind from birth. a takes nativitate, the from-form.' },
      { prompt: 'What does Neque hic peccavit, neque parentes ejus mean?', answer: 'Neither this man sinned, nor his parents.' },
      { prompt: 'How do you say cæcum and nasceretur?', answer: 'CHEH-koom. c before æ is ch. nah-sheh-REH-toor. sc before e is sh.' },
    ],
  }
}

function iMustWork(): CourseLesson {
  return {
    slug: 'i-must-work',
    title: 'I must work',
    aim: 'Hear me oportet operari as I must work.',
    practices: ['me oportet operari, I must work', 'lux sum mundi, I am the light of the world'],
    passage: { reference: 'John 9:4–5', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'I must',
        body: 'oportet is it is necessary. me oportet operari is I must work. The works are the works of him who sent me, while it is day. Night is coming, when no one can work.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I must work the works of him who sent me, while it is day. Say that.',
        lines: [
          { form: 'Me oportet operari opera ejus qui misit me, donec dies est', sound: 'meh oh-POR-tet oh-peh-RAH-ree OH-peh-rah EH-yoos kwee MEE-seet meh, DOH-nek DEE-ehs est', gloss: 'I must work the works of him who sent me, while it is day' },
        ],
      },
      {
        title: 'The words',
        body: 'Night comes, when no one can work. As long as I am in the world, I am the light of the world.',
        lines: [
          { form: 'venit nox, quando nemo potest operari', sound: 'VEH-neet noks, KWAHN-doh NEH-moh POH-test oh-peh-RAH-ree', gloss: 'night is coming, when no one can work', note: 'x is ks.' },
          { form: 'quamdiu sum in mundo', sound: 'kwahm-DEE-oo soom in MOON-doh', gloss: 'as long as I am in the world' },
        ],
      },
      {
        title: 'I must work',
        body: 'oportet does not change for the person. me shows who must. operari is to work.',
        lines: [
          { form: 'Me oportet operari', sound: 'meh oh-POR-tet oh-peh-RAH-ree', gloss: 'I must work' },
          { form: 'opera ejus qui misit me', sound: 'OH-peh-rah EH-yoos kwee MEE-seet meh', gloss: 'the works of him who sent me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'As long as I am in the world, I am the light of the world.',
        lines: [
          { form: 'quamdiu sum in mundo, lux sum mundi', sound: 'kwahm-DEE-oo soom in MOON-doh, looks soom MOON-dee', gloss: 'as long as I am in the world, I am the light of the world' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Me oportet operari mean?', answer: 'I must work.' },
      { prompt: 'What does quamdiu sum in mundo, lux sum mundi mean?', answer: 'As long as I am in the world, I am the light of the world.' },
      { prompt: 'What does venit nox, quando nemo potest operari mean?', answer: 'Night is coming, when no one can work.' },
    ],
  }
}

function goWash(): CourseLesson {
  return {
    slug: 'go-and-wash',
    title: 'Go and wash',
    aim: 'Hear Vade, lava as go, wash.',
    practices: ['Vade, lava, go, wash', 'quod interpretatur Missus, which is translated Sent'],
    passage: { reference: 'John 9:6–7', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'Go, wash',
        body: 'Vade is go. lava is wash. Both are said to one. He made clay from the spittle and spread the clay on his eyes, and said, Go, wash in the pool of Siloam, which is translated Sent.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he had said these things, he spat on the ground and made clay from the spittle. Say that. x in exspuit is ks.',
        lines: [
          { form: 'Hæc cum dixisset, exspuit in terram', sound: 'hek koom deek-SEES-set, eks-SPOO-eet in TER-rahm', gloss: 'When he had said these things, he spat on the ground', note: 'x is ks.' },
          { form: 'et fecit lutum ex sputo, et linivit lutum super oculos ejus', sound: 'et FEH-cheet LOO-toom eks SPOO-toh, et LEE-nee-veet LOO-toom SOO-per OH-koo-lohs EH-yoos', gloss: 'and he made clay from the spittle, and spread the clay on his eyes', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'Siloë is Siloam. The ë is its own syllable. interpretatur is it is translated. Missus is Sent.',
        lines: [
          { form: 'in natatoria Siloë', sound: 'in nah-tah-TOH-ree-ah see-LOH-eh', gloss: 'in the pool of Siloam' },
          { form: 'quod interpretatur Missus', sound: 'kwod in-ter-preh-TAH-toor MEES-soos', gloss: 'which is translated Sent' },
        ],
      },
      {
        title: 'Go, wash',
        body: 'Vade and lava are two commands to the one man. He went, and washed, and came seeing.',
        lines: [
          { form: 'Vade, lava', sound: 'VAH-deh, LAH-vah', gloss: 'Go, wash' },
          { form: 'Abiit ergo, et lavit, et venit videns', sound: 'AH-bee-eet ER-goh, et LAH-veet, et VEH-neet VEE-dens', gloss: 'He went therefore, and washed, and came seeing' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command and the name of the pool.',
        lines: [
          { form: 'Vade, lava in natatoria Siloë', sound: 'VAH-deh, LAH-vah in nah-tah-TOH-ree-ah see-LOH-eh', gloss: 'Go, wash in the pool of Siloam' },
          { form: 'quod interpretatur Missus', sound: 'kwod in-ter-preh-TAH-toor MEES-soos', gloss: 'which is translated Sent' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Vade, lava mean?', answer: 'Go, wash. Both are said to one.' },
      { prompt: 'What does quod interpretatur Missus mean?', answer: 'Which is translated Sent.' },
      { prompt: 'How do you say exspuit and Siloë?', answer: 'eks-SPOO-eet. x is ks. see-LOH-eh. The ë is its own syllable.' },
    ],
  }
}

function iAmTheMan(): CourseLesson {
  return {
    slug: 'i-am-the-man',
    title: 'I am the man',
    aim: 'Hear Nequaquam as by no means.',
    practices: ['Nequaquam, sed similis est ei, By no means, but he is like him', 'Quia ego sum, I am the man'],
    passage: { reference: 'John 9:8–12', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'By no means',
        body: 'Nequaquam is by no means. Some said, Is this not the one who used to sit and beg? Others said, By no means, but he is like him. He himself said, I am the man.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The neighbors, and those who had seen him before, because he was a beggar, said, Is this not the one who used to sit and beg? Say that. c before i is ch in vicini.',
        lines: [
          { form: 'Nonne hic est qui sedebat, et mendicabat?', sound: 'NON-neh heek est kwee seh-DEH-baht, et men-dee-KAH-baht', gloss: 'Is this not the one who used to sit and beg?' },
          { form: 'quia mendicus erat', sound: 'KWEE-ah MEN-dee-koos EH-raht', gloss: 'because he was a beggar' },
        ],
      },
      {
        title: 'The words',
        body: 'Some said, This is he. Others, By no means, but he is like him. He said, I am the man. How were your eyes opened?',
        lines: [
          { form: 'Alii dicebant: Quia hic est', sound: 'AH-lee-ee DEE-cheh-bahnt: KWEE-ah heek est', gloss: 'Others said: This is he', note: 'c before e is ch.' },
          { form: 'Nequaquam, sed similis est ei', sound: 'neh-KWAH-kwahm, sed SEE-mee-lees est EH-ee', gloss: 'By no means, but he is like him' },
          { form: 'Quomodo aperti sunt tibi oculi?', sound: 'KWOH-moh-doh ah-PER-tee soont TEE-bee OH-koo-lee', gloss: 'How were your eyes opened?' },
        ],
      },
      {
        title: 'By no means',
        body: 'Nequaquam refuses the guess. similis est ei is he is like him. The man himself closes it: I am he.',
        lines: [
          { form: 'Nequaquam', sound: 'neh-KWAH-kwahm', gloss: 'by no means' },
          { form: 'Ille vero dicebat: Quia ego sum', sound: 'EEL-leh VEH-roh DEE-cheh-baht: KWEE-ah EH-goh soom', gloss: 'But he said: I am the man', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The man called Jesus made clay, and anointed my eyes, and said, Go to the pool of Siloam and wash. I went, and washed, and I see. Where is he? I do not know. sc before i is sh in Nescio.',
        lines: [
          { form: 'Et abii, et lavi, et video', sound: 'et AH-bee-ee, et LAH-vee, et VEE-deh-oh', gloss: 'And I went, and I washed, and I see' },
          { form: 'Ubi est ille? Ait: Nescio', sound: 'OO-bee est EEL-leh? ah-eet: NEH-shee-oh', gloss: 'Where is he? He says: I do not know', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nequaquam, sed similis est ei mean?', answer: 'By no means, but he is like him.' },
      { prompt: 'What does Quia ego sum mean here?', answer: 'I am the man.' },
      { prompt: 'How do you say Nescio?', answer: 'NEH-shee-oh. sc before i is sh.' },
    ],
  }
}

function notFromGod(): CourseLesson {
  return {
    slug: 'not-from-god',
    title: 'This man is not from God',
    aim: 'Hear non est hic homo a Deo as this man is not from God.',
    practices: ['a Deo, from God', 'qui sabbatum non custodit, who does not keep the sabbath'],
    passage: { reference: 'John 9:13–17', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'From God',
        body: 'a Deo is from God. Non est hic homo a Deo is this man is not from God. They say it because he does not keep the sabbath. Others ask how a sinner can do these signs. Deus is God. homo is a human being.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They bring him to the Pharisees, the man who had been blind. It was the sabbath when Jesus made the clay and opened his eyes. Say that.',
        lines: [
          { form: 'Adducunt eum ad pharisæos, qui cæcus fuerat', sound: 'AHD-doo-koont EH-oom ahd fah-ree-SEH-ohs, kwee CHEH-koos FOO-eh-raht', gloss: 'They bring him to the Pharisees, the man who had been blind', note: 'æ is eh. ph is f. c before æ is ch.' },
          { form: 'Erat autem sabbatum quando lutum fecit Jesus, et aperuit oculos ejus', sound: 'EH-raht OW-tem SAHB-bah-toom KWAHN-doh LOO-toom FEH-cheet YEH-soos, et ah-PER-oo-eet OH-koo-lohs EH-yoos', gloss: 'Now it was the sabbath when Jesus made the clay and opened his eyes', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'He put clay on my eyes, and I washed, and I see. Some said he is not from God. gn in signa is ny. sch in schisma is sk.',
        lines: [
          { form: 'Lutum mihi posuit super oculos, et lavi, et video', sound: 'LOO-toom MEE-hee POH-soo-eet SOO-per OH-koo-lohs, et LAH-vee, et VEE-deh-oh', gloss: 'He put clay on my eyes, and I washed, and I see' },
          { form: 'Quomodo potest homo peccator hæc signa facere?', sound: 'KWOH-moh-doh POH-test HOH-moh pehk-KAH-tor hek SEE-nyah FAH-cheh-reh', gloss: 'How can a sinful man do these signs?', note: 'gn is ny. c before e is ch.', href: '/lexicon/L0037' },
          { form: 'Et schisma erat inter eos', sound: 'et SKEES-mah EH-raht IN-ter EH-ohs', gloss: 'And there was a division among them', note: 'sch is sk.' },
        ],
      },
      {
        title: 'Not from God',
        body: 'a Deo is from God. They deny that source because of the sabbath. He says the one who opened his eyes is a prophet.',
        lines: [
          { form: 'Non est hic homo a Deo, qui sabbatum non custodit', sound: 'non est heek HOH-moh ah DEH-oh, kwee SAHB-bah-toom non koos-TOH-deet', gloss: 'This man is not from God, who does not keep the sabbath', href: '/lexicon/L0020' },
          { form: 'Quia propheta est', sound: 'KWEE-ah proh-FEH-tah est', gloss: 'He is a prophet', note: 'ph is f.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They ask the blind man again what he says about the one who opened his eyes.',
        lines: [
          { form: 'Tu quid dicis de illo qui aperuit oculos tuos?', sound: 'too kweed DEE-chees deh EEL-loh kwee ah-PER-oo-eet OH-koo-lohs TOO-ohs', gloss: 'What do you say about him who opened your eyes?', note: 'c before i is ch.' },
          { form: 'Ille autem dixit: Quia propheta est', sound: 'EEL-leh OW-tem DEEK-seet: KWEE-ah proh-FEH-tah est', gloss: 'And he said: He is a prophet' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non est hic homo a Deo mean?', answer: 'This man is not from God.' },
      { prompt: 'Why do they say it?', answer: 'Because he does not keep the sabbath. qui sabbatum non custodit.' },
      { prompt: 'How do you say signa and schisma?', answer: 'SEE-nyah. gn is ny. SKEES-mah. sch is sk.' },
    ],
  }
}

function heIsOfAge(): CourseLesson {
  return {
    slug: 'he-is-of-age',
    title: 'He is of age',
    aim: 'Hear ipse de se loquatur as let him speak for himself.',
    practices: ['ætatem habet, he is of age', 'ipse de se loquatur, let him speak for himself'],
    passage: { reference: 'John 9:18–23', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'Let him speak',
        body: 'loquatur is let him speak. ipse de se loquatur is let him speak for himself. ætatem habet is he is of age. The parents will not say how he now sees. æ in ætatem is eh.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Is this your son, whom you say was born blind? How then does he now see? Say the parents answer. sc before i is sh in Scimus.',
        lines: [
          { form: 'Hic est filius vester, quem vos dicitis quia cæcus natus est?', sound: 'heek est FEE-lee-oos VEHS-ter, kwem vohs DEE-chee-tees KWEE-ah CHEH-koos NAH-toos est', gloss: 'Is this your son, whom you say was born blind?', note: 'c before i is ch. c before æ is ch.', href: '/lexicon/L0032' },
          { form: 'Scimus quia hic est filius noster, et quia cæcus natus est', sound: 'SHEE-moos KWEE-ah heek est FEE-lee-oos NOHS-ter, et KWEE-ah CHEH-koos NAH-toos est', gloss: 'We know that this is our son, and that he was born blind', note: 'sc before i is sh.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'How he now sees, we do not know. Or who opened his eyes, we do not know. Ask him. He is of age.',
        lines: [
          { form: 'quomodo autem nunc videat, nescimus', sound: 'KWOH-moh-doh OW-tem noonk VEE-deh-aht, neh-SHEE-moos', gloss: 'but how he now sees, we do not know', note: 'sc before i is sh.' },
          { form: 'aut quis ejus aperuit oculos, nos nescimus', sound: 'owt kwees EH-yoos ah-PER-oo-eet OH-koo-lohs, nohs neh-SHEE-moos', gloss: 'or who opened his eyes, we do not know', note: 'sc before i is sh.' },
          { form: 'ipsum interrogate', sound: 'EEP-soom in-ter-roh-GAH-teh', gloss: 'ask him' },
        ],
      },
      {
        title: 'Let him speak for himself',
        body: 'ætatem habet says he is old enough. loquatur is the let-him form. He himself should speak about himself.',
        lines: [
          { form: 'ætatem habet', sound: 'eh-TAH-tem HAH-bet', gloss: 'he is of age', note: 'æ is eh.' },
          { form: 'ipse de se loquatur', sound: 'EEP-seh deh seh loh-KWAH-toor', gloss: 'let him speak for himself' },
        ],
      },
      {
        title: 'Say it again',
        body: 'His parents said this because they feared the Jews. For the Jews had already agreed that if anyone confessed him to be the Christ, he would be put out of the synagogue.',
        lines: [
          { form: 'quoniam timebant Judæos', sound: 'KWOH-nee-ahm tee-MEH-bahnt yoo-DEH-ohs', gloss: 'because they feared the Jews', note: 'æ is eh.' },
          { form: 'ut si quis eum confiteretur esse Christum, extra synagogam fieret', sound: 'oot see kwees EH-oom kon-fee-teh-REH-toor EHS-seh KREE-stoom, EKS-trah see-nah-GOH-gahm FEE-eh-ret', gloss: 'that if anyone confessed him to be the Christ, he would be put out of the synagogue', note: 'ch is k.', href: '/lexicon/L0021' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ætatem habet, ipse de se loquatur mean?', answer: 'He is of age. Let him speak for himself.' },
      { prompt: 'What does ut si quis eum confiteretur esse Christum, extra synagogam fieret mean?', answer: 'That if anyone confessed him to be the Christ, he would be put out of the synagogue.' },
      { prompt: 'How do you say ætatem and Scimus?', answer: 'eh-TAH-tem. æ is eh. SHEE-moos. sc before i is sh.' },
    ],
  }
}

function oneThingIKnow(): CourseLesson {
  return {
    slug: 'one-thing-i-know',
    title: 'One thing I know',
    aim: 'Hear cæcus cum essem as when I was blind.',
    practices: ['cæcus cum essem, modo video, when I was blind, now I see', 'Da gloriam Deo, give glory to God'],
    passage: { reference: 'John 9:24–27', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'When I was blind',
        body: 'cum essem is when I was. cæcus cum essem, modo video is when I was blind, now I see. He does not know whether the man is a sinner. One thing he knows. gloria is glory. Deus is God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They called the man who had been blind and said, Give glory to God. We know that this man is a sinner. Say that.',
        lines: [
          { form: 'Da gloriam Deo', sound: 'dah GLOH-ree-ahm DEH-oh', gloss: 'Give glory to God', href: '/lexicon/L0034' },
          { form: 'nos scimus quia hic homo peccator est', sound: 'nohs SHEE-moos KWEE-ah heek HOH-moh pehk-KAH-tor est', gloss: 'we know that this man is a sinner', note: 'sc before i is sh.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The words',
        body: 'If he is a sinner, I do not know. One thing I know. What did he do to you? Do you also want to become his disciples? sc before i is sh.',
        lines: [
          { form: 'Si peccator est, nescio', sound: 'see pehk-KAH-tor est, NEH-shee-oh', gloss: 'If he is a sinner, I do not know', note: 'sc before i is sh.' },
          { form: 'Dixi vobis jam, et audistis', sound: 'DEEK-see VOH-bees yahm, et ow-DEES-tees', gloss: 'I told you already, and you heard' },
          { form: 'numquid et vos vultis discipuli ejus fieri?', sound: 'NOOM-kweed et vohs VOOL-tees dee-SHEE-poo-lee EH-yoos FEE-eh-ree', gloss: 'do you also want to become his disciples?', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'When I was blind',
        body: 'cum essem sets the past state. He was blind. modo is now. video is I see. The one sure thing is that change.',
        lines: [
          { form: 'unum scio', sound: 'OO-noom SHEE-oh', gloss: 'one thing I know', note: 'sc before i is sh.' },
          { form: 'quia cæcus cum essem, modo video', sound: 'KWEE-ah CHEH-koos koom EHS-sem, MOH-doh VEE-deh-oh', gloss: 'that when I was blind, now I see', note: 'c before æ is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the one thing, then the question they will not like.',
        lines: [
          { form: 'unum scio, quia cæcus cum essem, modo video', sound: 'OO-noom SHEE-oh, KWEE-ah CHEH-koos koom EHS-sem, MOH-doh VEE-deh-oh', gloss: 'one thing I know, that when I was blind, now I see' },
          { form: 'numquid et vos vultis discipuli ejus fieri?', sound: 'NOOM-kweed et vohs VOOL-tees dee-SHEE-poo-lee EH-yoos FEE-eh-ree', gloss: 'do you also want to become his disciples?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cæcus cum essem, modo video mean?', answer: 'When I was blind, now I see.' },
      { prompt: 'What does Da gloriam Deo mean?', answer: 'Give glory to God.' },
      { prompt: 'How do you say scimus and cæcus?', answer: 'SHEE-moos. sc before i is sh. CHEH-koos. c before æ is ch.' },
    ],
  }
}

function ifHeWereNotFromGod(): CourseLesson {
  return {
    slug: 'if-he-were-not-from-god',
    title: 'If he were not from God',
    aim: 'Hear nisi esset hic a Deo as if this man were not from God.',
    practices: ['nisi esset hic a Deo, non poterat, if he were not from God, he could not', 'in peccatis natus es totus, you were born entirely in sins'],
    passage: { reference: 'John 9:28–34', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'If he were not',
        body: 'esset is he were. poterat is he could. Nisi esset hic a Deo, non poterat facere quidquam is if this man were not from God, he could not do anything. They answer that he was born entirely in sins, and they cast him out. Deus is God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They reviled him and said, You be his disciple. We are disciples of Moses. We know that God spoke to Moses. This man we do not know where he is from. Say that.',
        lines: [
          { form: 'Tu discipulus illius sis: nos autem Moysi discipuli sumus', sound: 'too dee-SHEE-poo-loos EEL-lee-oos sees: nohs OW-tem MOH-ee-see dee-SHEE-poo-lee SOO-moos', gloss: 'You be his disciple. But we are disciples of Moses', note: 'sc before i is sh.' },
          { form: 'Nos scimus quia Moysi locutus est Deus; hunc autem nescimus unde sit', sound: 'nohs SHEE-moos KWEE-ah MOH-ee-see loh-KOO-toos est DEH-oos; hoonk OW-tem neh-SHEE-moos OON-deh seet', gloss: 'We know that God spoke to Moses. This man we do not know where he is from', note: 'sc before i is sh.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'We know that God does not hear sinners. But if anyone is a worshiper of God and does his will, he hears him. From of old it has not been heard that anyone opened the eyes of a man born blind. æ is eh in sæculo.',
        lines: [
          { form: 'scimus autem quia peccatores Deus non audit', sound: 'SHEE-moos OW-tem KWEE-ah pehk-kah-TOH-rehs DEH-oos non OW-deet', gloss: 'but we know that God does not hear sinners', note: 'sc before i is sh.', href: '/lexicon/L0020' },
          { form: 'A sæculo non est auditum quia quis aperuit oculos cæci nati', sound: 'ah SEH-koo-loh non est ow-DEE-toom KWEE-ah kwees ah-PER-oo-eet OH-koo-lohs CHEH-chee NAH-tee', gloss: 'From of old it has not been heard that anyone opened the eyes of a man born blind', note: 'æ is eh. c before æ is ch, and c before i is ch.' },
        ],
      },
      {
        title: 'If he were not from God',
        body: 'nisi esset denies the source for the sake of the argument. non poterat is what would follow. He could not do anything if he were not from God.',
        lines: [
          { form: 'Nisi esset hic a Deo', sound: 'NEE-see EHS-set heek ah DEH-oh', gloss: 'If this man were not from God', href: '/lexicon/L0020' },
          { form: 'non poterat facere quidquam', sound: 'non POH-teh-raht FAH-cheh-reh KWEED-kwahm', gloss: 'he could not do anything', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You were born entirely in sins, and do you teach us? And they cast him out.',
        lines: [
          { form: 'In peccatis natus es totus, et tu doces nos?', sound: 'in pehk-KAH-tees NAH-toos ehs TOH-toos, et too DOH-ches nohs', gloss: 'You were born entirely in sins, and do you teach us?', note: 'c before e is ch.', href: '/lexicon/L0023' },
          { form: 'Et ejecerunt eum foras', sound: 'et eh-yeh-CHEH-roont EH-oom FOH-rahs', gloss: 'And they cast him out', note: 'c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nisi esset hic a Deo, non poterat facere quidquam mean?', answer: 'If this man were not from God, he could not do anything.' },
      { prompt: 'What does In peccatis natus es totus mean?', answer: 'You were born entirely in sins.' },
      { prompt: 'How do you say cæci and ejecerunt?', answer: 'CHEH-chee. c before æ is ch, and c before i is ch. eh-yeh-CHEH-roont. c before e is ch.' },
    ],
  }
}

function iBelieveLord(): CourseLesson {
  return {
    slug: 'i-believe-lord',
    title: 'I believe, Lord',
    aim: 'Hear Credo, Domine as I believe, Lord.',
    practices: ['Tu credis in Filium Dei, do you believe in the Son of God', 'Credo, Domine, I believe, Lord'],
    passage: { reference: 'John 9:35–38', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'I believe',
        body: 'Credo is I believe. Domine is Lord. Credo, Domine is I believe, Lord. He had asked, Who is he, Lord, that I may believe in him? The one speaking with him is that one. Filius is Son. Deus is God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus heard that they had cast him out, and when he had found him he said, Do you believe in the Son of God? Say that.',
        lines: [
          { form: 'Audivit Jesus quia ejecerunt eum foras', sound: 'ow-DEE-veet YEH-soos KWEE-ah eh-yeh-CHEH-roont EH-oom FOH-rahs', gloss: 'Jesus heard that they had cast him out', note: 'c before e is ch.' },
          { form: 'Tu credis in Filium Dei?', sound: 'too KREH-dees in FEE-lee-oom DEH-ee', gloss: 'Do you believe in the Son of God?', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'Who is he, Lord, that I may believe in him? You have both seen him, and the one who is speaking with you, he is the one.',
        lines: [
          { form: 'Quis est, Domine, ut credam in eum?', sound: 'kwees est, DOH-mee-neh, oot KREH-dahm in EH-oom', gloss: 'Who is he, Lord, that I may believe in him?', href: '/lexicon/L0019' },
          { form: 'Et vidisti eum, et qui loquitur tecum, ipse est', sound: 'et vee-DEES-tee EH-oom, et kwee LOH-kwee-toor TEH-koom, EEP-seh est', gloss: 'You have both seen him, and he who speaks with you, he is the one' },
        ],
      },
      {
        title: 'I believe, Lord',
        body: 'Credo is his answer. procidens adoravit eum is falling down, he worshiped him. c before i is ch in procidens.',
        lines: [
          { form: 'Credo, Domine', sound: 'KREH-doh, DOH-mee-neh', gloss: 'I believe, Lord', href: '/lexicon/L0019' },
          { form: 'Et procidens adoravit eum', sound: 'et proh-CHEE-dens ah-doh-RAH-veet EH-oom', gloss: 'And falling down he worshiped him', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question, then the worship.',
        lines: [
          { form: 'Tu credis in Filium Dei?', sound: 'too KREH-dees in FEE-lee-oom DEH-ee', gloss: 'Do you believe in the Son of God?', href: '/lexicon/L0020' },
          { form: 'At ille ait: Credo, Domine. Et procidens adoravit eum', sound: 'aht EEL-leh ah-eet: KREH-doh, DOH-mee-neh. et proh-CHEE-dens ah-doh-RAH-veet EH-oom', gloss: 'And he said: I believe, Lord. And falling down he worshiped him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Credo, Domine mean?', answer: 'I believe, Lord.' },
      { prompt: 'What does Tu credis in Filium Dei mean?', answer: 'Do you believe in the Son of God?' },
      { prompt: 'How do you say procidens and ejecerunt?', answer: 'proh-CHEE-dens. c before i is ch. eh-yeh-CHEH-roont. c before e is ch.' },
    ],
  }
}

function ifYouWereBlind(): CourseLesson {
  return {
    slug: 'if-you-were-blind',
    title: 'If you were blind',
    aim: 'Hear si cæci essetis as if you were blind.',
    practices: ['si cæci essetis, non haberetis peccatum, if you were blind, you would not have sin', 'peccatum vestrum manet, your sin remains'],
    passage: { reference: 'John 9:39–41', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'If you were blind',
        body: 'essetis is you were. haberetis is you would have. Si cæci essetis, non haberetis peccatum is if you were blind, you would not have sin. But now you say, We see. Your sin remains. peccatum is sin.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'For judgment I came into this world, that those who do not see may see, and those who see may become blind. Say that. c before i in judicium is ch, not ts.',
        lines: [
          { form: 'In judicium ego in hunc mundum veni', sound: 'in yoo-DEE-chee-oom EH-goh in hoonk MOON-doom VEH-nee', gloss: 'For judgment I came into this world', note: 'c before i is ch, not ts.' },
          { form: 'ut qui non vident videant, et qui vident cæci fiant', sound: 'oot kwee non VEE-dent VEE-deh-ahnt, et kwee VEE-dent CHEH-chee FEE-ahnt', gloss: 'that those who do not see may see, and those who see may become blind', note: 'c before æ is ch, and c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'Some of the Pharisees who were with him heard, and said, Are we also blind? numquid leans toward no.',
        lines: [
          { form: 'Numquid et nos cæci sumus?', sound: 'NOOM-kweed et nohs CHEH-chee SOO-moos', gloss: 'Are we also blind?', note: 'c before æ is ch, and c before i is ch.' },
        ],
      },
      {
        title: 'If you were blind',
        body: 'essetis and haberetis stand together. The blindness is not the case. The sin they would not have is not the case either. What is the case is that they say they see, and the sin remains.',
        lines: [
          { form: 'Si cæci essetis, non haberetis peccatum', sound: 'see CHEH-chee ehs-SEH-tees, non hah-beh-REH-tees pehk-KAH-toom', gloss: 'If you were blind, you would not have sin', href: '/lexicon/L0023' },
          { form: 'peccatum vestrum manet', sound: 'pehk-KAH-toom VEHS-troom MAH-net', gloss: 'your sin remains', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'Say it again',
        body: 'But now you say, We see.',
        lines: [
          { form: 'Nunc vero dicitis, Quia videmus', sound: 'noonk VEH-roh DEE-chee-tees, KWEE-ah vee-DEH-moos', gloss: 'But now you say, We see', note: 'c before i is ch.' },
          { form: 'peccatum vestrum manet', sound: 'pehk-KAH-toom VEHS-troom MAH-net', gloss: 'your sin remains' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si cæci essetis, non haberetis peccatum mean?', answer: 'If you were blind, you would not have sin.' },
      { prompt: 'What does peccatum vestrum manet mean?', answer: 'Your sin remains.' },
      { prompt: 'How do you say cæci and judicium?', answer: 'CHEH-chee. c before æ is ch, and c before i is ch. yoo-DEE-chee-oom. c before i is ch, not ts.' },
    ],
  }
}

export const johnEndLessons: CourseLesson[] = [
  acrossTheSea(),
  whereShallWeBuy(),
  fiveBarleyLoaves(),
  giveThanks(),
  lestTheyPerish(),
  makeHimKing(),
  aGreatWind(),
  itIsI(),
  theNextDay(),
  foodThatRemains(),
  theWorkOfGod(),
  breadOfLife(),
  willNotCastOut(),
  unlessTheFatherDraws(),
  taughtOfGod(),
  fleshForTheWorld(),
  unlessYouEat(),
  abidesInMe(),
  aHardSaying(),
  manyWentBack(),
  toWhomShallWeGo(),
  intoGalilee(),
  inSecret(),
  notYetMyTime(),
  asItWereInSecret(),
  whetherFromGod(),
  accordingToTheFace(),
  whereHeIsFrom(),
  hisHour(),
  aboutToGo(),
  letHimCome(),
  fromGalilee(),
  neverDidAMan(),
  unlessItFirstHears(),
  atDaybreak(),
  withHisFinger(),
  withoutSin(),
  neitherDoI(),
  lightOfTheWorld(),
  ofTwoMen(),
  youWouldKnow(),
  youWillDie(),
  theBeginning(),
  theTruthWillFree(),
  aSlaveOfSin(),
  doTheWorks(),
  ifGodWereYourFather(),
  heWhoIsOfGod(),
  willNotSeeDeath(),
  greaterThanAbraham(),
  beforeAbraham(),
  blindFromBirth(),
  iMustWork(),
  goWash(),
  iAmTheMan(),
  notFromGod(),
  heIsOfAge(),
  oneThingIKnow(),
  ifHeWereNotFromGod(),
  iBelieveLord(),
  ifYouWereBlind(),
]

