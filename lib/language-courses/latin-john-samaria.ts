import type { CourseLesson } from './types'

const john3 = '/word/read?book=John&chapter=3&translation=VUL'
const john4 = '/word/read?book=John&chapter=4&translation=VUL'

function heWasBaptizing(): CourseLesson {
  return {
    slug: 'he-was-baptizing',
    title: 'He was baptizing',
    aim: 'Hear baptizabat as he was baptizing, and baptizabantur as they were being baptized.',
    practices: ['baptizabat, he was baptizing', 'baptizabantur, they were being baptized'],
    passage: { reference: 'John 3:22–26', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Was baptizing',
        body: 'baptizabat is he was baptizing, a past that was going on. baptizabantur is they were being baptized. The ending -tur turns the same past toward the people. John had not yet been put in prison.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After this Jesus and his disciples came into the land of Judea, and he stayed there with them, and was baptizing. Say the line.',
        lines: [
          { form: 'illic demorabatur cum eis, et baptizabat', sound: 'EEL-leek deh-moh-rah-BAH-toor koom EH-ees, et bahp-tee-DZAH-baht', gloss: 'there he was staying with them, and was baptizing', href: '/lexicon/L0025' },
        ],
      },
      {
        title: 'The words',
        body: 'John also was baptizing at Aenon near Salim, because there was much water there. aquæ multæ is much water. æ is eh.',
        lines: [
          { form: 'Joannes baptizans', sound: 'yoh-AHN-nehs bahp-TEE-dzahns', gloss: 'John, baptizing' },
          { form: 'in Ænnon, juxta Salim', sound: 'in EHN-non, YOOK-stah SAH-leem', gloss: 'at Aenon, near Salim', note: 'æ is eh.' },
          { form: 'aquæ multæ erant illic', sound: 'AH-kweh MOOL-teh EH-rahnt EEL-leek', gloss: 'there was much water there' },
          { form: 'missus fuerat Joannes in carcerem', sound: 'MEES-soos FOO-eh-raht yoh-AHN-nehs in KAR-cheh-rem', gloss: 'John had been sent into prison', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'They were being baptized',
        body: 'veniebant is they were coming. baptizabantur is they were being baptized. The people are the ones the verb happens to.',
        lines: [
          { form: 'baptizabat', sound: 'bahp-tee-DZAH-baht', gloss: 'he was baptizing' },
          { form: 'veniebant et baptizabantur', sound: 'veh-nee-EH-bahnt et bahp-tee-dzah-BAHN-toor', gloss: 'they were coming and were being baptized', href: '/lexicon/L0025' },
        ],
      },
      {
        title: 'Say it again',
        body: 'A question arose about purification. They tell John that the one he witnessed to is baptizing, and all are coming to him. baptizat here is present: he baptizes.',
        lines: [
          { form: 'Facta est autem quæstio', sound: 'FAHK-tah est OW-tem KWEH-stee-oh', gloss: 'A question arose', note: 'sti keeps a plain t.' },
          { form: 'de purificatione', sound: 'deh poo-ree-fee-kah-tsee-OH-neh', gloss: 'about purification', note: 'ti before a vowel is ts.' },
          { form: 'ecce hic baptizat, et omnes veniunt ad eum', sound: 'EHT-cheh eek bahp-TEE-dzaht, et OM-nehs VEH-nee-oont ahd EH-oom', gloss: 'look, he baptizes, and all are coming to him', note: 'cc before e is t-ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does baptizabat mean?', answer: 'He was baptizing. The past was going on.' },
      { prompt: 'What does baptizabantur mean?', answer: 'They were being baptized. The ending -tur turns the verb toward the people.' },
      { prompt: 'What does ecce hic baptizat mean, and why is the c like ch?', answer: 'Look, he baptizes. cc before e is t-ch: EHT-cheh.' },
    ],
  }
}

function heMustIncrease(): CourseLesson {
  return {
    slug: 'he-must-increase',
    title: 'He must increase',
    aim: 'Hear crescere as to increase, and minui as to be made less.',
    practices: ['illum oportet crescere, he must increase', 'me autem minui, I must decrease'],
    passage: { reference: 'John 3:27–30', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Increase, and be made less',
        body: 'crescere is to increase. minui is to be made less. oportet says must. illum is he, and me is I, the ones who must. The friend of the bridegroom rejoices at the bridegroom’s voice.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'John answers. A man cannot receive anything unless it has been given him from heaven. Say that, then his claim about the Christ.',
        lines: [
          { form: 'Non potest homo accipere quidquam', sound: 'non POH-test HOH-moh aht-CHEE-peh-reh KWEED-kwahm', gloss: 'A man cannot receive anything', note: 'cc before i is t-ch.', href: '/lexicon/L0037' },
          { form: 'nisi fuerit ei datum de cælo', sound: 'NEE-see FOO-eh-reet EH-ee DAH-toom deh CHEH-loh', gloss: 'unless it has been given him from heaven', note: 'c before æ is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'You yourselves bear me witness that I said, I am not the Christ. The one who has the bride is the bridegroom. gaudet is he rejoices.',
        lines: [
          { form: 'Non sum ego Christus', sound: 'non soom EH-goh KREE-stoos', gloss: 'I am not the Christ', note: 'ch is k.', href: '/lexicon/L0021' },
          { form: 'Qui habet sponsam, sponsus est', sound: 'kwee HAH-bet SPOHN-sahm, SPOHN-soos est', gloss: 'He who has the bride is the bridegroom' },
          { form: 'gaudio gaudet propter vocem sponsi', sound: 'GOW-dee-oh GOW-det PROP-ter VOH-chem SPOHN-see', gloss: 'he rejoices with joy at the bridegroom’s voice', note: 'c before e is ch.' },
          { form: 'gaudium meum impletum est', sound: 'GOW-dee-oom MEH-oom eem-PLEH-toom est', gloss: 'my joy has been fulfilled' },
        ],
      },
      {
        title: 'He must increase',
        body: 'illum is he. crescere is to increase. me is I. minui is to be made less. He must increase, but I must decrease.',
        lines: [
          { form: 'Illum oportet crescere', sound: 'EEL-loom oh-POR-tet KREH-sheh-reh', gloss: 'He must increase', note: 'sc before e is sh.' },
          { form: 'me autem minui', sound: 'meh OW-tem MEE-noo-ee', gloss: 'but I must decrease' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the two must-lines. crescere is to increase. minui is to be made less.',
        lines: [
          { form: 'Illum oportet crescere, me autem minui', sound: 'EEL-loom oh-POR-tet KREH-sheh-reh, meh OW-tem MEE-noo-ee', gloss: 'He must increase, but I must decrease' },
          { form: 'Hoc ergo gaudium meum impletum est', sound: 'ohk ER-goh GOW-dee-oom MEH-oom eem-PLEH-toom est', gloss: 'This joy of mine, then, has been fulfilled' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Illum oportet crescere mean?', answer: 'He must increase. crescere is to increase.' },
      { prompt: 'What does me autem minui mean?', answer: 'But I must decrease. minui is to be made less.' },
      { prompt: 'Why does crescere sound with sh, and where is the stress?', answer: 'sc before e is sh. The stress is on the first syllable: KREH-sheh-reh.' },
    ],
  }
}

function theWrathRemains(): CourseLesson {
  return {
    slug: 'the-wrath-remains',
    title: 'The wrath remains',
    aim: 'Hear Filio as to the Son, the form after incredulus.',
    practices: ['incredulus est Filio, is unbelieving toward the Son', 'ira Dei manet, the wrath of God remains'],
    passage: { reference: 'John 3:31–36', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Toward the Son',
        body: 'Filio is to the Son. incredulus est Filio is is unbelieving toward the Son. The Greek of this line says the one who disobeys. The Latin says unbelieving. The wrath of God remains upon him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He who comes from above is above all. He who is of the earth is of the earth and speaks of the earth. Say the contrast.',
        lines: [
          { form: 'Qui desursum venit, super omnes est', sound: 'kwee deh-SOOR-soom VEH-neet, SOO-per OM-nehs est', gloss: 'He who comes from above is above all' },
          { form: 'Qui est de terra, de terra est, et de terra loquitur', sound: 'kwee est deh TER-rah, deh TER-rah est, et deh TER-rah LOH-kwee-toor', gloss: 'He who is of the earth is of the earth, and speaks of the earth' },
        ],
      },
      {
        title: 'The words',
        body: 'He bears witness to what he has seen and heard. The one God sent speaks the words of God. The Father loves the Son and has given all things into his hand.',
        lines: [
          { form: 'verba Dei loquitur', sound: 'VER-bah DEH-ee LOH-kwee-toor', gloss: 'he speaks the words of God', href: '/lexicon/L0001' },
          { form: 'non enim ad mensuram dat Deus spiritum', sound: 'non EH-neem ahd men-SOO-rahm daht DEH-oos SPEE-ree-toom', gloss: 'for God does not give the Spirit by measure', href: '/lexicon/L0015' },
          { form: 'Pater diligit Filium', sound: 'PAH-ter DEE-lee-jeet FEE-lee-oom', gloss: 'The Father loves the Son', note: 'g before i is j.', href: '/lexicon/L0031' },
          { form: 'omnia dedit in manu ejus', sound: 'OM-nee-ah DEH-deet in MAH-noo EH-yoos', gloss: 'he has given all things into his hand' },
        ],
      },
      {
        title: 'To the Son',
        body: 'Whoever believes in the Son has eternal life. Whoever is unbelieving toward the Son will not see life. Filio is to the Son, the form this adjective takes.',
        lines: [
          { form: 'Qui credit in Filium, habet vitam æternam', sound: 'kwee KREH-deet in FEE-lee-oom, HAH-bet VEE-tahm eh-TER-nahm', gloss: 'Whoever believes in the Son has eternal life', href: '/lexicon/L0032' },
          { form: 'qui autem incredulus est Filio', sound: 'kwee OW-tem in-KREH-doo-loos est FEE-lee-oh', gloss: 'but whoever is unbelieving toward the Son' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He will not see life, but the wrath of God remains upon him. manet is remains, a present.',
        lines: [
          { form: 'incredulus est Filio', sound: 'in-KREH-doo-loos est FEE-lee-oh', gloss: 'is unbelieving toward the Son' },
          { form: 'non videbit vitam, sed ira Dei manet super eum', sound: 'non vee-DEH-beet VEE-tahm, sed EE-rah DEH-ee MAH-net SOO-per EH-oom', gloss: 'he will not see life, but the wrath of God remains upon him', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Filio in incredulus est Filio?', answer: 'To the Son. Unbelieving toward the Son.' },
      { prompt: 'What does the Latin say here, where the Greek says disobeys?', answer: 'Unbelieving. incredulus est Filio.' },
      { prompt: 'What does ira Dei manet super eum mean?', answer: 'The wrath of God remains upon him.' },
    ],
  }
}

function throughSamaria(): CourseLesson {
  return {
    slug: 'through-samaria',
    title: 'He had to pass through Samaria',
    aim: 'Hear ut cognovit as when he knew. ut with this indicative is when.',
    practices: ['Ut cognovit, when he knew', 'reliquit Judæam, he left Judea'],
    passage: { reference: 'John 4:1–6', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'When he knew',
        body: 'You have met ut with a subjunctive as in order that. Here ut stands with cognovit, an indicative. It means when. When Jesus knew that the Pharisees had heard, he left Judea.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When Jesus knew that the Pharisees had heard he was making and baptizing more disciples than John, he left Judea. The parenthesis says Jesus himself was not baptizing, but his disciples. Say the when-line.',
        lines: [
          { form: 'Ut ergo cognovit Jesus', sound: 'oot ER-goh koh-NYOH-veet YEH-soos', gloss: 'When therefore Jesus knew', note: 'gn is ny.' },
          { form: 'quamquam Jesus non baptizaret, sed discipuli ejus', sound: 'KWAHM-kwahm YEH-soos non bahp-tee-DZAH-ret, sed dee-SHEE-poo-lee EH-yoos', gloss: 'although Jesus was not baptizing, but his disciples', note: 'sc before i is sh.', href: '/lexicon/L0025' },
        ],
      },
      {
        title: 'The words',
        body: 'He left Judea and went again into Galilee. He had to pass through Samaria. The city is called Sychar, near the property Jacob gave to his son Joseph.',
        lines: [
          { form: 'reliquit Judæam', sound: 'reh-LEE-kweet yoo-DEH-ahm', gloss: 'he left Judea', note: 'æ is eh.' },
          { form: 'abiit iterum in Galilæam', sound: 'ah-BEE-eet EE-teh-room in gah-lee-LEH-ahm', gloss: 'he went again into Galilee' },
          { form: 'Oportebat autem eum transire per Samariam', sound: 'oh-por-TEH-baht OW-tem EH-oom trahn-SEE-reh per sah-MAH-ree-ahm', gloss: 'he had to pass through Samaria' },
          { form: 'quæ dicitur Sichar', sound: 'kweh DEE-chee-toor SEE-kar', gloss: 'which is called Sychar', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'When',
        body: 'Ut ergo cognovit is when he knew. cognovit is indicative. That is why ut here is when. The main verb of the sentence is reliquit, he left.',
        lines: [
          { form: 'Ut ergo cognovit', sound: 'oot ER-goh koh-NYOH-veet', gloss: 'When he knew' },
          { form: 'reliquit Judæam', sound: 'reh-LEE-kweet yoo-DEH-ahm', gloss: 'he left Judea' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Jacob’s spring was there. Jesus, tired from the journey, was sitting by the spring. The hour was about the sixth.',
        lines: [
          { form: 'Erat autem ibi fons Jacob', sound: 'EH-rat OW-tem EE-bee fohns YAH-kohb', gloss: 'Jacob’s spring was there' },
          { form: 'fatigatus ex itinere, sedebat sic supra fontem', sound: 'fah-tee-GAH-toos eks ee-TEE-neh-reh, seh-DEH-baht seek SOO-prah FON-tem', gloss: 'tired from the journey, he was sitting thus by the spring' },
          { form: 'Hora erat quasi sexta', sound: 'HOH-rah EH-rat KWAH-see SEK-stah', gloss: 'The hour was about the sixth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ut ergo cognovit mean here?', answer: 'When he knew. ut with this indicative is when.' },
      { prompt: 'How is this ut different from ut with a subjunctive?', answer: 'With a subjunctive, ut is in order that. With cognovit, an indicative, it is when.' },
      { prompt: 'How do you say cognovit?', answer: 'koh-NYOH-veet. gn is ny. He knew.' },
    ],
  }
}

function giveMeADrink(): CourseLesson {
  return {
    slug: 'give-me-a-drink',
    title: 'Give me a drink',
    aim: 'Hear Samaritanis as with Samaritans, the form coutuntur takes.',
    practices: ['Da mihi bibere, give me a drink', 'coutuntur Samaritanis, have dealings with Samaritans'],
    passage: { reference: 'John 4:7–9', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'With Samaritans',
        body: 'coutuntur takes Samaritanis, the with-form. Jews do not have dealings with Samaritans. Da mihi bibere is give me a drink. mihi is to me.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A woman of Samaria comes to draw water. Jesus says to her, Give me a drink. His disciples had gone into the city to buy food. Say his request.',
        lines: [
          { form: 'Da mihi bibere', sound: 'dah MEE-hee BEE-beh-reh', gloss: 'Give me a drink' },
          { form: 'ut cibos emerent', sound: 'oot CHEE-bohs EH-meh-rent', gloss: 'to buy food', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'The woman asks how he, though a Jew, asks a drink from her, a Samaritan woman. poscis has the sh of sc before i.',
        lines: [
          { form: 'mulier de Samaria', sound: 'MOO-lee-er deh sah-MAH-ree-ah', gloss: 'a woman of Samaria' },
          { form: 'haurire aquam', sound: 'ow-REE-reh AH-kwahm', gloss: 'to draw water' },
          { form: 'Judæus cum sis', sound: 'yoo-DEH-oos koom sees', gloss: 'though you are a Jew', note: 'æ is eh.' },
          { form: 'bibere a me poscis', sound: 'BEE-beh-reh ah meh POH-shees', gloss: 'you ask a drink from me', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'With Samaritans',
        body: 'Samaritanis is with Samaritans. coutuntur takes that form. The line says Jews do not have dealings with Samaritans.',
        lines: [
          { form: 'Samaritanis', sound: 'sah-mah-REE-tah-nees', gloss: 'with Samaritans' },
          { form: 'non enim coutuntur Judæi Samaritanis', sound: 'non EH-neem koh-oo-TOON-toor yoo-DEH-ee sah-mah-REE-tah-nees', gloss: 'for Jews do not have dealings with Samaritans' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the request, then the reason she is surprised.',
        lines: [
          { form: 'Dicit ei Jesus: Da mihi bibere', sound: 'DEE-cheet EH-ee YEH-soos: dah MEE-hee BEE-beh-reh', gloss: 'Jesus says to her: Give me a drink', note: 'c before i is ch.' },
          { form: 'quæ sum mulier Samaritana', sound: 'kweh soom MOO-lee-er sah-mah-REE-tah-nah', gloss: 'who am a Samaritan woman' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Samaritanis, and which verb takes it?', answer: 'With Samaritans. coutuntur takes it. Jews do not have dealings with Samaritans.' },
      { prompt: 'What does Da mihi bibere mean?', answer: 'Give me a drink. mihi is to me.' },
      { prompt: 'How do you say poscis?', answer: 'POH-shees. sc before i is sh. You ask.' },
    ],
  }
}

function livingWater(): CourseLesson {
  return {
    slug: 'living-water',
    title: 'Living water',
    aim: 'Hear petisses as you would have asked, and dedisset as he would have given.',
    practices: ['petisses, you would have asked', 'dedisset, he would have given'],
    passage: { reference: 'John 4:10–12', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Would have',
        body: 'petisses is you would have asked. dedisset is he would have given. scires is if you knew. The gift was not asked, and it was not given. The woman answers that the well is deep.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If you knew the gift of God, and who it is who says to you, Give me a drink, you would have asked him, and he would have given you living water. Say the would-have lines.',
        lines: [
          { form: 'Si scires donum Dei', sound: 'see SHEE-rehs DOH-noom DEH-ee', gloss: 'If you knew the gift of God', note: 'sc before i is sh.', href: '/lexicon/L0020' },
          { form: 'tu forsitan petisses ab eo, et dedisset tibi aquam vivam', sound: 'too FOR-see-tahn peh-TEES-sehs ahb EH-oh, et deh-DEES-set TEE-bee AH-kwahm VEE-vahm', gloss: 'you would perhaps have asked him, and he would have given you living water' },
        ],
      },
      {
        title: 'The words',
        body: 'She says he has nothing to draw with, and the well is deep. She asks if he is greater than their father Jacob, who gave the well.',
        lines: [
          { form: 'neque in quo haurias habes', sound: 'NEH-kweh in kwoh OW-ree-ahs HAH-behs', gloss: 'you have nothing to draw with' },
          { form: 'puteus altus est', sound: 'POO-teh-oos AHL-toos est', gloss: 'the well is deep' },
          { form: 'Numquid tu major es patre nostro Jacob', sound: 'NOOM-kweed too MAH-yor ehs PAH-treh NOH-stroh YAH-kohb', gloss: 'Are you greater than our father Jacob?', href: '/lexicon/L0031' },
          { form: 'ipse ex eo bibit', sound: 'EEP-seh eks EH-oh BEE-beet', gloss: 'he himself drank from it' },
        ],
      },
      {
        title: 'Would have asked',
        body: 'petisses is you would have asked. dedisset is he would have given. Both look at something that did not happen.',
        lines: [
          { form: 'petisses', sound: 'peh-TEES-sehs', gloss: 'you would have asked' },
          { form: 'dedisset', sound: 'deh-DEES-set', gloss: 'he would have given' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the condition and the gift. aquam vivam is living water.',
        lines: [
          { form: 'Si scires donum Dei', sound: 'see SHEE-rehs DOH-noom DEH-ee', gloss: 'If you knew the gift of God' },
          { form: 'dedisset tibi aquam vivam', sound: 'deh-DEES-set TEE-bee AH-kwahm VEE-vahm', gloss: 'he would have given you living water' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does petisses mean?', answer: 'You would have asked. It did not happen.' },
      { prompt: 'What does dedisset tibi aquam vivam mean?', answer: 'He would have given you living water.' },
      { prompt: 'How do you say scires?', answer: 'SHEE-rehs. sc before i is sh. If you knew.' },
    ],
  }
}

function willNotThirst(): CourseLesson {
  return {
    slug: 'will-not-thirst',
    title: 'Will not thirst',
    aim: 'Hear fiet as it will become.',
    practices: ['fiet, it will become', 'fons aquæ salientis, a spring of water leaping up'],
    passage: { reference: 'John 4:13–15', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'It will become',
        body: 'fiet is it will become. The water he will give will become in that person a spring of water leaping up into eternal life. Whoever drinks this water will thirst again.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Everyone who drinks of this water will thirst again. Whoever drinks of the water Jesus will give will not thirst forever. Say the contrast.',
        lines: [
          { form: 'Omnis qui bibit ex aqua hac, sitiet iterum', sound: 'OM-nees kwee BEE-beet eks AH-kwah hahk, SEE-tsee-et EE-teh-room', gloss: 'Everyone who drinks of this water will thirst again', note: 'ti before a vowel is ts.' },
          { form: 'qui autem biberit ex aqua quam ego dabo ei, non sitiet in æternum', sound: 'kwee OW-tem BEE-beh-reet eks AH-kwah kwahm EH-goh DAH-boh EH-ee, non SEE-tsee-et in eh-TER-noom', gloss: 'but whoever drinks of the water I will give him will not thirst forever' },
        ],
      },
      {
        title: 'The words',
        body: 'The woman asks for this water, so that she may not thirst and may not come here to draw. hanc aquam is this water, the object.',
        lines: [
          { form: 'aqua hac', sound: 'AH-kwah hahk', gloss: 'this water' },
          { form: 'dabo', sound: 'DAH-boh', gloss: 'I will give' },
          { form: 'da mihi hanc aquam', sound: 'dah MEE-hee hahnk AH-kwahm', gloss: 'give me this water' },
          { form: 'ut non sitiam', sound: 'oot non SEE-tsee-ahm', gloss: 'that I may not thirst', note: 'ti before a vowel is ts.' },
        ],
      },
      {
        title: 'It will become',
        body: 'fiet is it will become. The water will become in him a spring of water leaping up into eternal life. fons is a spring. aquæ is of water.',
        lines: [
          { form: 'fiet in eo fons aquæ salientis', sound: 'FEE-et in EH-oh fohns AH-kweh sah-lee-EN-tees', gloss: 'will become in him a spring of water leaping up' },
          { form: 'in vitam æternam', sound: 'in VEE-tahm eh-TER-nahm', gloss: 'into eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the promise, then her request.',
        lines: [
          { form: 'fiet in eo fons aquæ salientis in vitam æternam', sound: 'FEE-et in EH-oh fohns AH-kweh sah-lee-EN-tees in VEE-tahm eh-TER-nahm', gloss: 'will become in him a spring of water leaping up into eternal life' },
          { form: 'Domine, da mihi hanc aquam', sound: 'DOH-mee-neh, dah MEE-hee hahnk AH-kwahm', gloss: 'Sir, give me this water', href: '/lexicon/L0019' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does fiet mean?', answer: 'It will become.' },
      { prompt: 'What will the water become?', answer: 'A spring of water leaping up into eternal life. fons aquæ salientis in vitam æternam.' },
      { prompt: 'Why is sitiet SEE-tsee-et?', answer: 'ti before a vowel is ts. He will thirst.' },
    ],
  }
}

function callYourHusband(): CourseLesson {
  return {
    slug: 'call-your-husband',
    title: 'Call your husband',
    aim: 'Hear Vade, voca, and veni as commands to one person.',
    practices: ['Vade, go', 'voca, call', 'veni, come'],
    passage: { reference: 'John 4:16–19', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Commands to one',
        body: 'Vade is go. voca is call. veni is come. Each is a command to one person, the woman. You have already met the plural command, facite and Solvite. These three are singular.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus says, Go, call your husband, and come here. Say the three commands.',
        lines: [
          { form: 'Vade, voca virum tuum, et veni huc', sound: 'VAH-deh, VOH-kah VEE-room TOO-oom, et VEH-nee hook', gloss: 'Go, call your husband, and come here' },
        ],
      },
      {
        title: 'The words',
        body: 'She says, I have no husband. He says she has spoken well. She has had five husbands, and the one she has now is not her husband.',
        lines: [
          { form: 'Non habeo virum', sound: 'non HAH-beh-oh VEE-room', gloss: 'I have no husband' },
          { form: 'Bene dixisti', sound: 'BEH-neh deek-SEE-stee', gloss: 'You have spoken well' },
          { form: 'quinque enim viros habuisti', sound: 'KWEEN-kweh EH-neem VEE-rohs hah-BOO-ee-stee', gloss: 'for you have had five husbands' },
          { form: 'non est tuus vir', sound: 'non est TOO-oos veer', gloss: 'he is not your husband' },
        ],
      },
      {
        title: 'Go, call, come',
        body: 'The three commands are to her alone. Vade is go. voca is call. veni is come. There is no -te on them. -te would be the plural.',
        lines: [
          { form: 'Vade', sound: 'VAH-deh', gloss: 'go' },
          { form: 'voca', sound: 'VOH-kah', gloss: 'call' },
          { form: 'veni', sound: 'VEH-nee', gloss: 'come' },
        ],
      },
      {
        title: 'Say it again',
        body: 'She says, Sir, I see that you are a prophet. Say her answer after the commands.',
        lines: [
          { form: 'Vade, voca virum tuum, et veni huc', sound: 'VAH-deh, VOH-kah VEE-room TOO-oom, et VEH-nee hook', gloss: 'Go, call your husband, and come here' },
          { form: 'Domine, video quia propheta es tu', sound: 'DOH-mee-neh, VEE-deh-oh KWEE-ah proh-FEH-tah ehs too', gloss: 'Sir, I see that you are a prophet', href: '/lexicon/L0019' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do Vade, voca, and veni mean?', answer: 'Go, call, and come. Commands to one person.' },
      { prompt: 'How would a command to more than one be marked?', answer: 'With -te, as in facite and Solvite. These three have no -te.' },
      { prompt: 'What does quinque enim viros habuisti mean?', answer: 'For you have had five husbands.' },
    ],
  }
}

function spiritAndTruth(): CourseLesson {
  return {
    slug: 'spirit-and-truth',
    title: 'In spirit and truth',
    aim: 'Hear qui adorent as the kind who worship him.',
    practices: ['tales qui adorent eum, such as worship him', 'in spiritu et veritate, in spirit and truth'],
    passage: { reference: 'John 4:20–24', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Such as worship',
        body: 'tales is such people. qui adorent is the kind who worship him. The subjunctive after tales names the sort of worshiper the Father seeks. salus is salvation. The line says salvation is from the Jews.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Our fathers worshiped on this mountain, and you say that in Jerusalem is the place where one must worship. Say her claim, then his answer about the hour.',
        lines: [
          { form: 'Patres nostri in monte hoc adoraverunt', sound: 'PAH-trehs NOH-stree in MON-teh ohk ah-doh-RAH-veh-roont', gloss: 'Our fathers worshiped on this mountain', href: '/lexicon/L0031' },
          { form: 'neque in monte hoc, neque in Jerosolymis adorabitis Patrem', sound: 'NEH-kweh in MON-teh ohk, NEH-kweh in yeh-roh-SOH-lee-mees ah-doh-rah-BEE-tees PAH-trem', gloss: 'neither on this mountain nor in Jerusalem will you worship the Father' },
        ],
      },
      {
        title: 'The words',
        body: 'You worship what you do not know. We worship what we know, because salvation is from the Jews. God is Spirit. Both Spiritus and Deus are the subject form. The line says what God is.',
        lines: [
          { form: 'Vos adoratis quod nescitis', sound: 'vohs ah-doh-RAH-tees kwod NEH-shee-tees', gloss: 'You worship what you do not know', note: 'sc before i is sh.' },
          { form: 'nos adoramus quod scimus', sound: 'nohs ah-doh-RAH-moos kwod SHEE-moos', gloss: 'we worship what we know' },
          { form: 'salus ex Judæis est', sound: 'SAH-loos eks yoo-DEH-ees est', gloss: 'salvation is from the Jews', href: '/lexicon/L0024' },
          { form: 'Spiritus est Deus', sound: 'SPEE-ree-toos est DEH-oos', gloss: 'God is Spirit', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The kind who worship',
        body: 'The hour is coming, and now is, when true worshipers will worship the Father in spirit and truth. tales qui adorent eum is such as worship him. adorent is subjunctive. It names the kind the Father seeks.',
        lines: [
          { form: 'veri adoratores adorabunt Patrem', sound: 'VEH-ree ah-doh-rah-TOH-rehs ah-doh-RAH-boont PAH-trem', gloss: 'true worshipers will worship the Father', href: '/lexicon/L0031' },
          { form: 'in spiritu et veritate', sound: 'in SPEE-ree-too et veh-ree-TAH-teh', gloss: 'in spirit and truth', href: '/lexicon/L0018' },
          { form: 'tales quærit, qui adorent eum', sound: 'TAH-lehs KWEH-reet, kwee ah-DOH-rent EH-oom', gloss: 'he seeks such as worship him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Those who worship him must worship in spirit and truth. Say that line.',
        lines: [
          { form: 'Spiritus est Deus', sound: 'SPEE-ree-toos est DEH-oos', gloss: 'God is Spirit', href: '/lexicon/L0020' },
          { form: 'eos qui adorant eum, in spiritu et veritate oportet adorare', sound: 'EH-ohs kwee AH-doh-rahnt EH-oom, in SPEE-ree-too et veh-ree-TAH-teh oh-POR-tet ah-doh-RAH-reh', gloss: 'those who worship him must worship in spirit and truth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tales qui adorent eum mean?', answer: 'Such as worship him. The kind the Father seeks.' },
      { prompt: 'Why is adorent subjunctive?', answer: 'It follows tales. It names the kind of person, such as worship him.' },
      { prompt: 'What does salus ex Judæis est mean?', answer: 'Salvation is from the Jews.' },
    ],
  }
}

function iWhoSpeak(): CourseLesson {
  return {
    slug: 'i-who-speak',
    title: 'I who speak to you',
    aim: 'Hear loquor as I am speaking. The ending is I, and the sense is active.',
    practices: ['loquor tecum, I am speaking with you', 'Ego sum, I am he'],
    passage: { reference: 'John 4:25–26', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'I am speaking',
        body: 'loquor is I am speaking. The ending looks like a passive, and the sense is active: I speak. Ego sum answers ἐγώ εἰμι. I am he, the one who is speaking with you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The woman says, I know that the Messiah is coming, who is called Christ. When he comes, he will announce all things to us. Say her hope.',
        lines: [
          { form: 'Scio quia Messias venit', sound: 'SHEE-oh KWEE-ah mehs-SEE-ahs VEH-neet', gloss: 'I know that the Messiah is coming', note: 'sc before i is sh.' },
          { form: 'qui dicitur Christus', sound: 'kwee DEE-chee-toor KREE-stoos', gloss: 'who is called Christ', note: 'c before i is ch. ch in Christus is k.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'The words',
        body: 'cum venerit is when he comes. annuntiabit is he will announce. The ti before a vowel is ts.',
        lines: [
          { form: 'cum ergo venerit ille', sound: 'koom ER-goh VEH-neh-reet EEL-leh', gloss: 'when therefore he comes' },
          { form: 'nobis annuntiabit omnia', sound: 'NOH-bees ahn-noon-tsee-AH-beet OM-nee-ah', gloss: 'he will announce all things to us', note: 'ti before a vowel is ts.' },
        ],
      },
      {
        title: 'I am speaking',
        body: 'loquor is I am speaking. tecum is with you. The line is I am he, who am speaking with you.',
        lines: [
          { form: 'Ego sum', sound: 'EH-goh soom', gloss: 'I am he' },
          { form: 'qui loquor tecum', sound: 'kwee LOH-kwor TEH-koom', gloss: 'who am speaking with you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say his answer. The Messiah she is waiting for is the one speaking.',
        lines: [
          { form: 'Ego sum, qui loquor tecum', sound: 'EH-goh soom, kwee LOH-kwor TEH-koom', gloss: 'I am he, who am speaking with you' },
          { form: 'qui dicitur Christus', sound: 'kwee DEE-chee-toor KREE-stoos', gloss: 'who is called Christ', href: '/lexicon/L0021' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does loquor mean?', answer: 'I am speaking. The sense is active.' },
      { prompt: 'What does Ego sum, qui loquor tecum mean?', answer: 'I am he, who am speaking with you.' },
      { prompt: 'Why is annuntiabit ahn-noon-tsee-AH-beet?', answer: 'ti before a vowel is ts. He will announce.' },
    ],
  }
}

export const samariaLessons: CourseLesson[] = [
  heWasBaptizing(),
  heMustIncrease(),
  theWrathRemains(),
  throughSamaria(),
  giveMeADrink(),
  livingWater(),
  willNotThirst(),
  callYourHusband(),
  spiritAndTruth(),
  iWhoSpeak(),
]
