import type { CourseLesson } from './types'

const luke1 = '/word/read?book=Luke&chapter=1&translation=VUL'
const luke2 = '/word/read?book=Luke&chapter=2&translation=VUL'

function thingsFulfilled(): CourseLesson {
  return {
    slug: 'luke-things-fulfilled',
    title: 'The things fulfilled among us',
    aim: 'Hear quæ and completæ with rerum, the things, not with the singular narrationem.',
    practices: ['quæ completæ sunt agrees with rerum', 'Keep quoniam quidem'],
    passage: { reference: 'Luke 1:1–2', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Which things',
        body: 'narrationem is singular, a narrative. rerum is plural, of the things. quæ and completæ are feminine plural with rerum. Allen and Greenough have a relative agree with its antecedent in gender and number. Latin is a bridge, not the original of Luke.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Since many have tried to set the narrative in order. Say the line before you take the relative out.',
        lines: [
          {
            form: 'Quoniam quidem multi conati sunt ordinare narrationem',
            sound: 'KWOH-nee-ahm KWEE-dem MOOL-tee koh-NAH-tee soont or-dee-NAH-reh nahr-rah-tsee-OH-nem',
            gloss: 'Since indeed many have undertaken to set a narrative in order',
            note: 'ti before o, with the i unstressed, is ts.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'quæ is which. completæ sunt is have been fulfilled. The æ is eh. rerum is of the things.',
        lines: [
          { form: 'quæ', sound: 'kweh', gloss: 'which', note: 'Feminine plural. æ is eh.' },
          { form: 'in nobis', sound: 'in NOH-bees', gloss: 'among us' },
          { form: 'completæ sunt', sound: 'kom-PLEH-teh soont', gloss: 'have been fulfilled' },
          { form: 'rerum', sound: 'REH-room', gloss: 'of the things' },
        ],
      },
      {
        title: 'quæ with rerum',
        body: 'The words stand in this order: narrationem, quæ in nobis completæ sunt, rerum. The which belongs to rerum. A narrative of the things which have been fulfilled among us.',
        lines: [
          {
            form: 'narrationem, quæ in nobis completæ sunt, rerum',
            sound: 'nahr-rah-tsee-OH-nem, kweh in NOH-bees kom-PLEH-teh soont, REH-room',
            gloss: 'a narrative of the things which have been fulfilled among us',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'Verse 2 names the people who handed it on. qui is masculine plural, the ones who from the beginning saw, and were ministers of the word.',
        lines: [
          {
            form: 'sicut tradiderunt nobis, qui ab initio ipsi viderunt',
            sound: 'SEE-koot trah-dee-DEH-roont NOH-bees, kwee ahb ee-NEE-tsee-oh EEP-see vee-DEH-roont',
            gloss: 'just as they handed it on to us, who from the beginning themselves saw',
            note: 'ti in initio, before o, is ts.',
          },
          {
            form: 'et ministri fuerunt sermonis',
            sound: 'et mee-NEES-tree foo-EH-roont ser-MOH-nees',
            gloss: 'and were ministers of the word',
            href: '/lexicon/L0039',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is completæ plural when narrationem is singular?', answer: 'completæ agrees with rerum, the things, which is plural. narrationem is the narrative of those things.' },
      { prompt: 'What does quæ in nobis completæ sunt, rerum mean?', answer: 'Of the things which have been fulfilled among us.' },
      { prompt: 'What does et ministri fuerunt sermonis mean?', answer: 'And they were ministers of the word. sermonis is of the word.' },
    ],
  }
}

function thatYouMayKnow(): CourseLesson {
  return {
    slug: 'luke-that-you-may-know',
    title: 'That you may know the truth',
    aim: 'Hear ut cognoscas as in order that you may know.',
    practices: ['ut cognoscas, that you may know', 'Theophile is the person addressed'],
    passage: { reference: 'Luke 1:3–4', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'In order that',
        body: 'ut cognoscas is purpose. cognoscas is subjunctive, you may know. Bennett treats ut with the subjunctive as purpose. veritatem is the object, the truth.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'It seemed good to me also, having traced everything from the start, to write it for you in order. Say the line.',
        lines: [
          {
            form: 'visum est et mihi, assecuto omnia a principio',
            sound: 'VEE-soom est et MEE-hee, ahs-seh-KOO-toh OM-nee-ah ah preen-CHEE-pee-oh',
            gloss: 'it seemed good to me also, having traced everything from the beginning',
            note: 'c before i in principio is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'mihi is to me. tibi is to you. Theophile is the calling form, most excellent Theophilus. ex ordine is in order.',
        lines: [
          { form: 'diligenter', sound: 'dee-lee-JEN-ter', gloss: 'carefully', note: 'g before e is j.' },
          { form: 'ex ordine tibi scribere', sound: 'eks OR-dee-neh TEE-bee SKREE-beh-reh', gloss: 'to write to you in order' },
          { form: 'optime Theophile', sound: 'OP-tee-meh teh-OH-fee-leh', gloss: 'most excellent Theophilus', note: 'The form used in address.' },
        ],
      },
      {
        title: 'That you may know',
        body: 'ut cognoscas gives the purpose of the writing. gn is ny. The truth he wants known is the truth of those words about which Theophilus has been instructed.',
        lines: [
          {
            form: 'ut cognoscas eorum verborum, de quibus eruditus es, veritatem',
            sound: 'oot ko-NYOH-skahs eh-OH-room ver-BOH-room, deh KWEE-boos eh-roo-DEE-toos es, veh-ree-TAH-tem',
            gloss: 'that you may know the truth of those words about which you have been instructed',
            note: 'gn is ny.',
            href: '/lexicon/L0018',
          },
          {
            form: 'de quibus eruditus es',
            sound: 'deh KWEE-boos eh-roo-DEE-toos es',
            gloss: 'about which you have been instructed',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the purpose, then the truth he names.',
        lines: [
          { form: 'ut cognoscas', sound: 'oot ko-NYOH-skahs', gloss: 'that you may know' },
          {
            form: 'eorum verborum, de quibus eruditus es, veritatem',
            sound: 'eh-OH-room ver-BOH-room, deh KWEE-boos eh-roo-DEE-toos es, veh-ree-TAH-tem',
            gloss: 'the truth of those words about which you have been instructed',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut cognoscas mean here?', answer: 'That you may know. It is the purpose of the writing.' },
      { prompt: 'Whose truth is veritatem?', answer: 'The truth of those words, eorum verborum, about which he has been instructed.' },
      { prompt: 'Why does cognoscas start with a ny sound?', answer: 'gn is ny. cognoscas is ko-NYOH-skahs.' },
    ],
  }
}

function aPriestNamed(): CourseLesson {
  return {
    slug: 'luke-a-priest-named',
    title: 'A priest named Zacharias',
    aim: 'Hear nomine Zacharias as by name, with the name in the same case as sacerdos.',
    practices: ['nomine Zacharias, a priest by name Zacharias', 'de filiabus Aaron, from the daughters of Aaron'],
    passage: { reference: 'Luke 1:5', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'By name',
        body: 'nomine is by name, an ablative of respect. It does not put Zacharias into another case. Zacharias is nominative, the same case as sacerdos. Allen and Greenough treat nomine as an ablative of respect. de vice Abia is from the course of Abijah. de takes the ablative.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'There was in the days of Herod, king of Judea, a certain priest. Say his name with the line.',
        lines: [
          {
            form: 'Fuit in diebus Herodis, regis Judææ, sacerdos quidam nomine Zacharias',
            sound: 'FOO-eet in dee-EH-boos heh-ROH-dees, REH-jees yoo-DEH-eh, sah-CHER-dohs KWEE-dahm NOH-mee-neh dzah-kah-REE-ahs',
            gloss: 'There was in the days of Herod, king of Judea, a certain priest named Zacharias',
            note: 'g before i in regis is j. c before e in sacerdos is ch. æ is eh. z is dz.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'de vice is from the course. uxor is his wife. filiabus is from the daughters. nomen ejus is her name.',
        lines: [
          { form: 'de vice Abia', sound: 'deh VEE-cheh AH-bee-ah', gloss: 'of the course of Abijah', note: 'c before e is ch.' },
          { form: 'uxor illius', sound: 'OOK-sor eel-LEE-oos', gloss: 'his wife' },
          { form: 'de filiabus Aaron', sound: 'deh fee-lee-AH-boos AH-ah-rohn', gloss: 'from the daughters of Aaron' },
          { form: 'nomen ejus Elisabeth', sound: 'NOH-men EH-yoos eh-lee-SAH-bet', gloss: 'her name was Elisabeth', note: 'j in ejus is y.' },
        ],
      },
      {
        title: 'nomine',
        body: 'nomine Zacharias does not put the name in a different case from the priest. The priest is Zacharias. The same pattern closes the verse: nomen ejus Elisabeth, her name was Elisabeth.',
        lines: [
          { form: 'sacerdos quidam nomine Zacharias', sound: 'sah-CHER-dohs KWEE-dahm NOH-mee-neh dzah-kah-REE-ahs', gloss: 'a certain priest named Zacharias' },
          { form: 'et nomen ejus Elisabeth', sound: 'et NOH-men EH-yoos eh-lee-SAH-bet', gloss: 'and her name was Elisabeth' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the priest, then his wife.',
        lines: [
          { form: 'sacerdos quidam nomine Zacharias de vice Abia', sound: 'sah-CHER-dohs KWEE-dahm NOH-mee-neh dzah-kah-REE-ahs deh VEE-cheh AH-bee-ah', gloss: 'a certain priest named Zacharias, of the course of Abijah' },
          { form: 'et uxor illius de filiabus Aaron', sound: 'et OOK-sor eel-LEE-oos deh fee-lee-AH-boos AH-ah-rohn', gloss: 'and his wife from the daughters of Aaron' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nomine Zacharias mean beside sacerdos?', answer: 'A priest by name Zacharias. Zacharias matches sacerdos as the subject.' },
      { prompt: 'What does de filiabus Aaron mean?', answer: 'From the daughters of Aaron. de takes filiabus.' },
      { prompt: 'Why is the g in regis not a hard g?', answer: 'g before i is j. regis is REH-jees.' },
    ],
  }
}

function bothRighteous(): CourseLesson {
  return {
    slug: 'luke-both-righteous',
    title: 'Both righteous before God',
    aim: 'Hear illis as to them: there was no son for them.',
    practices: ['non erat illis filius, there was not a son for them', 'Keep autem'],
    passage: { reference: 'Luke 1:6–7', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'For them',
        body: 'illis is dative, for them. non erat illis filius says there was not a son for them. Allen and Greenough treat this dative as possession. autem is a light but or now, and it stands after Erant.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And they were both righteous before God. Keep autem. Say the line.',
        lines: [
          {
            form: 'Erant autem justi ambo ante Deum',
            sound: 'EH-rahnt OW-tem YOOS-tee AHM-boh AHN-teh DEH-oom',
            gloss: 'And they were both righteous before God',
            href: '/lexicon/L0020',
          },
        ],
      },
      {
        title: 'The words',
        body: 'incedentes is walking. mandatis and justificationibus are the commandments and ordinances. sine querela is without complaint.',
        lines: [
          { form: 'incedentes', sound: 'in-cheh-DEN-tehs', gloss: 'walking', note: 'c before e is ch.' },
          { form: 'in omnibus mandatis', sound: 'in OM-nee-boos mahn-DAH-tees', gloss: 'in all the commandments' },
          { form: 'et justificationibus Domini', sound: 'et yoos-tee-fee-kah-tsee-OH-nee-boos DOH-mee-nee', gloss: 'and ordinances of the Lord', note: 'ti before o is ts.', href: '/lexicon/L0019' },
          { form: 'sine querela', sound: 'SEE-neh kweh-REH-lah', gloss: 'without complaint' },
        ],
      },
      {
        title: 'illis',
        body: 'The next verse gives the lack. illis is not the subject. filius is the subject. There was not, for them, a son, because Elisabeth was barren, and both were advanced in their days.',
        lines: [
          {
            form: 'Et non erat illis filius',
            sound: 'et non EH-raht EEL-lees FEE-lee-oos',
            gloss: 'And there was not a son for them',
            href: '/lexicon/L0032',
          },
          {
            form: 'eo quod esset Elisabeth sterilis',
            sound: 'EH-oh kwod EHS-set eh-lee-SAH-bet STEH-ree-lees',
            gloss: 'because Elisabeth was barren',
          },
          {
            form: 'et ambo processissent in diebus suis',
            sound: 'et AHM-boh proh-chehs-SEES-sent in dee-EH-boos SOO-ees',
            gloss: 'and both were advanced in their days',
            note: 'c before e is ch.',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the both, then the son who was not there.',
        lines: [
          { form: 'Erant autem justi ambo ante Deum', sound: 'EH-rahnt OW-tem YOOS-tee AHM-boh AHN-teh DEH-oom', gloss: 'And they were both righteous before God' },
          { form: 'Et non erat illis filius', sound: 'et non EH-raht EEL-lees FEE-lee-oos', gloss: 'And there was not a son for them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non erat illis filius mean?', answer: 'There was not a son for them. illis is to them.' },
      { prompt: 'Where does autem stand in Erant autem justi ambo?', answer: 'After the first word. It is a light but or now.' },
      { prompt: 'What reason does eo quod esset Elisabeth sterilis give?', answer: 'Because Elisabeth was barren.' },
    ],
  }
}

function theCourse(): CourseLesson {
  return {
    slug: 'luke-the-course',
    title: 'While he served his course',
    aim: 'Hear sacerdotio with fungeretur: the ablative is what he was performing.',
    practices: ['sacerdotio fungeretur, he was performing the priestly service', 'Keep Factum est autem'],
    passage: { reference: 'Luke 1:8–10', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'The ablative with fungor',
        body: 'fungeretur takes the ablative. sacerdotio is the priestly service he was performing. Allen and Greenough put the ablative with fungor. cum with that subjunctive sets the time: while he was serving.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And it happened, while he was performing the priestly service in the order of his course. Keep autem. Say the line.',
        lines: [
          {
            form: 'Factum est autem, cum sacerdotio fungeretur',
            sound: 'FAHK-toom est OW-tem, koom sah-cher-DOH-tsee-oh foon-jeh-REH-toor',
            gloss: 'And it happened, while he was performing the priestly service',
            note: 'g before e is j. ti before o is ts. c before e is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'sorte is by lot. exiit is he went out, the lot fell to him. incensum is incense. ingressus is having entered.',
        lines: [
          { form: 'in ordine vicis suæ', sound: 'in OR-dee-neh VEE-chees SOO-eh', gloss: 'in the order of his course', note: 'æ is eh. c before i is ch.' },
          { form: 'sorte exiit', sound: 'SOR-teh ek-SEE-eet', gloss: 'by lot it fell to him' },
          { form: 'ut incensum poneret', sound: 'oot in-CHEN-soom poh-NEH-ret', gloss: 'that he should offer incense', note: 'c before e is ch.' },
          { form: 'ingressus in templum Domini', sound: 'in-GRES-soos in TEM-ploom DOH-mee-nee', gloss: 'having entered the temple of the Lord', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'sacerdotio',
        body: 'sacerdotio is not the subject. He is the subject of fungeretur. The ablative names the duty. According to the custom of the priesthood, the lot fell that he should offer incense.',
        lines: [
          { form: 'cum sacerdotio fungeretur', sound: 'koom sah-cher-DOH-tsee-oh foon-jeh-REH-toor', gloss: 'while he was performing the priestly service' },
          { form: 'secundum consuetudinem sacerdotii', sound: 'seh-KOON-doom kon-sweh-TOO-dee-nem sah-cher-DOH-tsee-ee', gloss: 'according to the custom of the priesthood' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Outside, the whole crowd of the people was praying at the hour of incense.',
        lines: [
          { form: 'sorte exiit ut incensum poneret', sound: 'SOR-teh ek-SEE-eet oot in-CHEN-soom poh-NEH-ret', gloss: 'the lot fell that he should offer incense' },
          { form: 'et omnis multitudo populi erat orans foris', sound: 'et OM-nees mool-tee-TOO-doh POH-poo-lee EH-raht OH-rahns FOH-rees', gloss: 'and the whole crowd of the people was praying outside' },
          { form: 'hora incensi', sound: 'HOH-rah in-CHEN-see', gloss: 'at the hour of incense' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is sacerdotio, and why?', answer: 'Ablative. fungeretur takes the ablative of the service he was performing.' },
      { prompt: 'What does cum sacerdotio fungeretur mean?', answer: 'While he was performing the priestly service.' },
      { prompt: 'What does ut incensum poneret mean?', answer: 'That he should offer incense.' },
    ],
  }
}

function doNotFear(): CourseLesson {
  return {
    slug: 'luke-do-not-fear',
    title: 'Do not fear, Zacharias',
    aim: 'Hear Ne timeas as do not fear, said to one person.',
    practices: ['Ne timeas, do not fear', 'vocabis nomen ejus Joannem, you will call his name John'],
    passage: { reference: 'Luke 1:11–14', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Do not',
        body: 'Ne timeas is a prohibition. timeas is present subjunctive. Bennett gives ne with the present subjunctive as do not. Zacharia is the calling form of the name.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And an angel of the Lord appeared to him, standing on the right of the altar of incense. Keep autem. Say the line.',
        lines: [
          {
            form: 'Apparuit autem illi angelus Domini',
            sound: 'ahp-PAH-roo-eet OW-tem EEL-lee AHN-jeh-loos DOH-mee-nee',
            gloss: 'And an angel of the Lord appeared to him',
            note: 'g before e is j.',
            href: '/lexicon/L0036',
          },
          {
            form: 'stans a dextris altaris incensi',
            sound: 'stahns ah DEKS-trees ahl-TAH-rees in-CHEN-see',
            gloss: 'standing on the right of the altar of incense',
          },
        ],
      },
      {
        title: 'The words',
        body: 'turbatus est is he was troubled. videns is seeing. timor irruit super eum is fear fell upon him.',
        lines: [
          { form: 'Zacharias turbatus est videns', sound: 'dzah-kah-REE-ahs toor-BAH-toos est VEE-dens', gloss: 'Zacharias was troubled, seeing' },
          { form: 'timor irruit super eum', sound: 'TEE-mor EER-roo-eet SOO-per EH-oom', gloss: 'fear fell upon him' },
          { form: 'exaudita est deprecatio tua', sound: 'eks-ow-DEE-tah est deh-preh-KAH-tsee-oh TOO-ah', gloss: 'your prayer has been heard', note: 'ti before o is ts.' },
        ],
      },
      {
        title: 'Ne timeas',
        body: 'The angel speaks to one man. Ne timeas is do not fear. Then the promise: your wife Elisabeth will bear you a son, and you will call his name John.',
        lines: [
          { form: 'Ne timeas, Zacharia', sound: 'neh TEE-meh-ahs, dzah-kah-REE-ah', gloss: 'Do not fear, Zacharias' },
          { form: 'uxor tua Elisabeth pariet tibi filium', sound: 'OOK-sor TOO-ah eh-lee-SAH-bet PAH-ree-et TEE-bee FEE-lee-oom', gloss: 'your wife Elisabeth will bear you a son' },
          { form: 'et vocabis nomen ejus Joannem', sound: 'et voh-KAH-bees NOH-men EH-yoos yoh-AHN-nem', gloss: 'and you will call his name John' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And there will be joy for you, and gladness, and many will rejoice at his birth.',
        lines: [
          { form: 'Ne timeas, Zacharia, quoniam exaudita est deprecatio tua', sound: 'neh TEE-meh-ahs, dzah-kah-REE-ah, KWOH-nee-ahm eks-ow-DEE-tah est deh-preh-KAH-tsee-oh TOO-ah', gloss: 'Do not fear, Zacharias, since your prayer has been heard' },
          { form: 'et erit gaudium tibi, et exsultatio', sound: 'et EH-reet GOW-dee-oom TEE-bee, et eks-sool-TAH-tsee-oh', gloss: 'and there will be joy for you, and gladness', note: 'ti before o is ts.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ne timeas mean, and to how many people?', answer: 'Do not fear. It is said to one person, Zacharias.' },
      { prompt: 'What does vocabis nomen ejus Joannem mean?', answer: 'You will call his name John.' },
      { prompt: 'Why is the g in angelus soft?', answer: 'g before e is j. angelus is AHN-jeh-loos.' },
    ],
  }
}

function heWillBeGreat(): CourseLesson {
  return {
    slug: 'luke-he-will-be-great',
    title: 'For he will be great',
    aim: 'Hear enim in second place: for he will be great.',
    practices: ['erit enim magnus, for he will be great', 'Keep enim'],
    passage: { reference: 'Luke 1:15–17', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'For',
        body: 'enim means for, and it does not stand first. erit enim is for he will be. Allen and Greenough list enim among the words that follow the first word. Spiritu Sancto is ablative, the Spirit with which he will be filled.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'For he will be great before the Lord. Do not drop enim. Say the line.',
        lines: [
          {
            form: 'erit enim magnus coram Domino',
            sound: 'EH-reet EH-neem MAH-nyoos KOH-rahm DOH-mee-noh',
            gloss: 'for he will be great before the Lord',
            note: 'gn is ny.',
            href: '/lexicon/L0019',
          },
        ],
      },
      {
        title: 'The words',
        body: 'vinum and siceram are both objects of bibet. replebitur is he will be filled. adhuc ex utero is still from his mother’s womb.',
        lines: [
          { form: 'vinum et siceram', sound: 'VEE-noom et SEE-cheh-rahm', gloss: 'wine and strong drink', note: 'c before e is ch.' },
          { form: 'non bibet', sound: 'non BEE-bet', gloss: 'he will not drink' },
          { form: 'Spiritu Sancto replebitur', sound: 'SPEE-ree-too SAHNK-toh reh-PLEH-bee-toor', gloss: 'he will be filled with the Holy Spirit', href: '/lexicon/L0015' },
          { form: 'ex utero matris suæ', sound: 'eks OO-teh-roh MAH-trees SOO-eh', gloss: 'from his mother’s womb', note: 'æ is eh.' },
        ],
      },
      {
        title: 'enim',
        body: 'The sentence does not begin with enim. The verb comes first, then for. He will turn many of the sons of Israel to the Lord their God, and he himself will go before him.',
        lines: [
          { form: 'erit enim magnus', sound: 'EH-reet EH-neem MAH-nyoos', gloss: 'for he will be great' },
          { form: 'et multos filiorum Israël convertet ad Dominum Deum ipsorum', sound: 'et MOOL-tohs fee-lee-OH-room ees-rah-EL kon-VER-tet ahd DOH-mee-noom DEH-oom eep-SOH-room', gloss: 'and he will turn many of the sons of Israel to the Lord their God', href: '/lexicon/L0020' },
          { form: 'et ipse præcedet ante illum', sound: 'et EEP-seh preh-CHEH-det AHN-teh EEL-loom', gloss: 'and he himself will go before him', note: 'æ is eh. c before e is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He will go before him in the spirit and power of Elijah, to turn the hearts of fathers to children, and to prepare for the Lord a prepared people.',
        lines: [
          { form: 'in spiritu et virtute Eliæ', sound: 'in SPEE-ree-too et veer-TOO-teh eh-LEE-eh', gloss: 'in the spirit and power of Elijah' },
          { form: 'ut convertat corda patrum in filios', sound: 'oot kon-VER-taht KOR-dah PAH-troom in FEE-lee-ohs', gloss: 'that he may turn the hearts of fathers to the children', href: '/lexicon/L0031' },
          { form: 'parare Domino plebem perfectam', sound: 'pah-RAH-reh DOH-mee-noh PLEH-bem per-FEHK-tahm', gloss: 'to prepare for the Lord a prepared people' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does enim stand, and what does it mean?', answer: 'After erit, in second place. It means for.' },
      { prompt: 'What does Spiritu Sancto replebitur mean?', answer: 'He will be filled with the Holy Spirit. Spiritu Sancto is ablative.' },
      { prompt: 'What does ut convertat corda patrum in filios mean?', answer: 'That he may turn the hearts of fathers to the children.' },
    ],
  }
}

function howShallIKnow(): CourseLesson {
  return {
    slug: 'luke-how-shall-i-know',
    title: 'How shall I know this?',
    aim: 'Hear Unde hoc sciam as a deliberative question: how am I to know?',
    practices: ['sciam is subjunctive, how am I to know', 'eris tacens, you will be silent'],
    passage: { reference: 'Luke 1:18–20', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'How am I to know',
        body: 'sciam is present subjunctive. Unde hoc sciam asks how he is to know, a question turned inward. Allen and Greenough treat that subjunctive as deliberative. sc before i is sh.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Zacharias said to the angel: How shall I know this? For I am an old man. Keep enim. Say the line.',
        lines: [
          {
            form: 'Unde hoc sciam? ego enim sum senex',
            sound: 'OON-deh ohk SHEE-ahm? EH-goh EH-neem soom SEH-neks',
            gloss: 'How shall I know this? for I am an old man',
            note: 'sc before i is sh. The h in hoc is only a light breath.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'processit is she is advanced. Gabriel names himself. asto is I stand. missus sum is I have been sent.',
        lines: [
          { form: 'uxor mea processit in diebus suis', sound: 'OOK-sor MEH-ah proh-CHEHS-seet in dee-EH-boos SOO-ees', gloss: 'my wife is advanced in her days', note: 'c before e is ch.' },
          { form: 'Ego sum Gabriel, qui asto ante Deum', sound: 'EH-goh soom GAH-bree-el, kwee AHS-toh AHN-teh DEH-oom', gloss: 'I am Gabriel, who stand before God', href: '/lexicon/L0020' },
          { form: 'missus sum loqui ad te', sound: 'MEES-soos soom LOH-kwee ahd teh', gloss: 'I have been sent to speak to you' },
          { form: 'et hæc tibi evangelizare', sound: 'et hek TEE-bee eh-vahn-jeh-lee-DZAH-reh', gloss: 'and to bring you this good news', note: 'g before e is j. z is dz. æ is eh.' },
        ],
      },
      {
        title: 'sciam',
        body: 'He does not state a fact with an indicative. He asks how he is supposed to know. The answer is the sign: you will be silent, and you will not be able to speak, because you did not believe.',
        lines: [
          { form: 'Unde hoc sciam?', sound: 'OON-deh ohk SHEE-ahm?', gloss: 'How shall I know this?' },
          { form: 'Et ecce eris tacens, et non poteris loqui', sound: 'et EHT-cheh EH-rees TAH-chens, et non POH-teh-rees LOH-kwee', gloss: 'And behold, you will be silent, and you will not be able to speak', note: 'cc before e is t-ch.' },
          {
            form: 'pro eo quod non credidisti verbis meis',
            sound: 'proh EH-oh kwod non kreh-dee-DEES-tee VER-bees MEH-ees',
            gloss: 'because you did not believe my words',
            href: '/lexicon/L0001',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'The words will be fulfilled in their time. quæ is which, feminine plural, with verbis.',
        lines: [
          { form: 'usque in diem quo hæc fiant', sound: 'OOS-kweh in DEE-em kwoh hek FEE-ahnt', gloss: 'until the day on which these things happen' },
          { form: 'quæ implebuntur in tempore suo', sound: 'kweh eem-pleh-BOON-toor in TEM-poh-reh SOO-oh', gloss: 'which will be fulfilled in their time' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is sciam subjunctive in Unde hoc sciam?', answer: 'It is a deliberative question: how am I to know this?' },
      { prompt: 'What does eris tacens mean?', answer: 'You will be silent.' },
      { prompt: 'Why is sciam not said with a sk sound?', answer: 'sc before i is sh. sciam is SHEE-ahm.' },
    ],
  }
}

function aVision(): CourseLesson {
  return {
    slug: 'luke-a-vision',
    title: 'That he had seen a vision',
    aim: 'Hear quod with vidisset: they knew that he had seen a vision.',
    practices: ['quod visionem vidisset, that he had seen a vision', 'Keep Egressus autem'],
    passage: { reference: 'Luke 1:21–25', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'What they knew',
        body: 'quod tardaret and quod visionem vidisset are subjunctive. The clause tells what the people wondered and what they came to know. Allen and Greenough put the subjunctive with quod when the clause gives a ground as noticed, not a bare fact set down by itself.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And the people were waiting for Zacharias, and they wondered that he was delaying. Say the line.',
        lines: [
          {
            form: 'Et erat plebs exspectans Zachariam: et mirabantur quod tardaret',
            sound: 'et EH-raht plehps eks-SPEK-tahns dzah-kah-REE-ahm: et mee-rah-BAHN-toor kwod tar-DAH-ret',
            gloss: 'And the people were waiting for Zacharias, and they wondered that he delayed',
          },
        ],
      },
      {
        title: 'The words',
        body: 'Egressus is having come out. Keep autem. innuens is nodding. permansit mutus is he remained mute.',
        lines: [
          { form: 'Egressus autem', sound: 'eh-GRES-soos OW-tem', gloss: 'And having come out' },
          { form: 'non poterat loqui ad illos', sound: 'non POH-teh-raht LOH-kwee ahd EEL-lohs', gloss: 'he could not speak to them' },
          { form: 'ipse erat innuens illis', sound: 'EEP-seh EH-raht EEN-noo-ens EEL-lees', gloss: 'he was nodding to them' },
          { form: 'et permansit mutus', sound: 'et per-MAHN-seet MOO-toos', gloss: 'and he remained mute' },
        ],
      },
      {
        title: 'vidisset',
        body: 'cognoverunt quod visionem vidisset is they knew that he had seen a vision. vidisset is pluperfect subjunctive. The seeing is what they recognized, not a new statement in the indicative.',
        lines: [
          {
            form: 'et cognoverunt quod visionem vidisset in templo',
            sound: 'et ko-nyoh-VEH-roont kwod vee-see-OH-nem vee-DEES-set in TEM-ploh',
            gloss: 'and they knew that he had seen a vision in the temple',
            note: 'gn is ny.',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'After those days Elisabeth conceived. Her quia line states what the Lord did.',
        lines: [
          { form: 'post hos autem dies concepit Elisabeth uxor ejus', sound: 'post hohs OW-tem DEE-ehs kon-CHEH-peet eh-lee-SAH-bet OOK-sor EH-yoos', gloss: 'and after these days Elisabeth his wife conceived', note: 'Keep autem. c before e is ch.' },
          { form: 'Quia sic fecit mihi Dominus', sound: 'KWEE-ah seek FEH-cheet MEE-hee DOH-mee-noos', gloss: 'Because the Lord has done this for me', note: 'c before i is ch.', href: '/lexicon/L0019' },
          { form: 'auferre opprobrium meum inter homines', sound: 'ow-FER-reh op-PROH-bree-oom MEH-oom IN-ter HOH-mee-nehs', gloss: 'to take away my reproach among people', href: '/lexicon/L0037' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quod visionem vidisset mean?', answer: 'That he had seen a vision. vidisset is subjunctive.' },
      { prompt: 'What were they wondering in quod tardaret?', answer: 'That he was delaying in the temple.' },
      { prompt: 'What does permansit mutus mean?', answer: 'He remained mute.' },
    ],
  }
}

function fullOfGrace(): CourseLesson {
  return {
    slug: 'luke-full-of-grace',
    title: 'Full of grace',
    aim: 'Hear gratia with plena as ablative: full of grace.',
    practices: ['gratia plena, full of grace', 'cui nomen, whose name'],
    passage: { reference: 'Luke 1:26–28', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Full of',
        body: 'plena takes the ablative. gratia plena is full of grace. Lewis and Short construe plenus with the ablative. cui is dative of possession with nomen: the name belonged to that city.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And in the sixth month, the angel Gabriel was sent from God. Keep autem. Say the line.',
        lines: [
          {
            form: 'In mense autem sexto, missus est angelus Gabriel a Deo',
            sound: 'in MEN-seh OW-tem SEKS-toh, MEES-soos est AHN-jeh-loos GAH-bree-el ah DEH-oh',
            gloss: 'And in the sixth month, the angel Gabriel was sent from God',
            note: 'g before e is j.',
            href: '/lexicon/L0036',
          },
        ],
      },
      {
        title: 'The words',
        body: 'cui nomen is whose name, a dative of the one who has the name. virgo is a virgin. desponsatam is betrothed.',
        lines: [
          { form: 'in civitatem Galilææ', sound: 'in chee-vee-TAH-tem gah-lee-LEH-eh', gloss: 'into a city of Galilee', note: 'c before i is ch. æ is eh.' },
          { form: 'cui nomen Nazareth', sound: 'kwee NOH-men NAH-dzah-ret', gloss: 'whose name was Nazareth', note: 'cui is kwee. z is dz.' },
          { form: 'ad virginem desponsatam viro', sound: 'ahd VEER-jee-nem deh-spon-SAH-tahm VEE-roh', gloss: 'to a virgin betrothed to a man', note: 'g before i is j.' },
          { form: 'cui nomen erat Joseph', sound: 'kwee NOH-men EH-raht YOH-sef', gloss: 'whose name was Joseph' },
        ],
      },
      {
        title: 'gratia plena',
        body: 'Ave is hail. plena is full, and gratia is what she is full of, in the ablative. Dominus tecum is the Lord is with you. benedicta tu is blessed are you.',
        lines: [
          {
            form: 'Ave gratia plena',
            sound: 'AH-veh GRAH-tsee-ah PLEH-nah',
            gloss: 'Hail, full of grace',
            note: 'ti before a, with the i unstressed, is ts.',
            href: '/lexicon/L0003',
          },
          { form: 'Dominus tecum', sound: 'DOH-mee-noos TEH-koom', gloss: 'the Lord is with you', href: '/lexicon/L0019' },
          { form: 'benedicta tu in mulieribus', sound: 'beh-neh-DEEK-tah too in moo-lee-EH-ree-boos', gloss: 'blessed are you among women' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the greeting, then the virgin’s name. nomen virginis Maria is the name of the virgin was Mary.',
        lines: [
          { form: 'Ave gratia plena: Dominus tecum', sound: 'AH-veh GRAH-tsee-ah PLEH-nah: DOH-mee-noos TEH-koom', gloss: 'Hail, full of grace: the Lord is with you' },
          { form: 'et nomen virginis Maria', sound: 'et NOH-men VEER-jee-nees mah-REE-ah', gloss: 'and the name of the virgin was Mary' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is gratia in gratia plena, and why?', answer: 'Ablative. plena, full, takes the ablative: full of grace.' },
      { prompt: 'What does cui nomen erat Joseph mean?', answer: 'Whose name was Joseph. cui is dative.' },
      { prompt: 'Why is gratia GRAH-tsee-ah and not GRAH-tee-ah?', answer: 'ti before a vowel is ts when the i is unstressed. The stress is on GRAH.' },
    ],
  }
}

function whenSheHadHeard(): CourseLesson {
  return {
    slug: 'luke-when-she-had-heard',
    title: 'When she had heard',
    aim: 'Hear cum audisset as when she had heard.',
    practices: ['Quæ cum audisset, and when she had heard', 'concipies, you will conceive'],
    passage: { reference: 'Luke 1:29–33', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'When she had heard',
        body: 'cum audisset is when she had heard. audisset is pluperfect subjunctive. Allen and Greenough take cum with the subjunctive when it sets the circumstance. Quæ is she, feminine, Mary.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And when she had heard, she was troubled at his speech. Say the line.',
        lines: [
          {
            form: 'Quæ cum audisset, turbata est in sermone ejus',
            sound: 'kweh koom ow-DEES-set, toor-BAH-tah est in ser-MOH-neh EH-yoos',
            gloss: 'And when she had heard, she was troubled at his speech',
            href: '/lexicon/L0039',
          },
        ],
      },
      {
        title: 'The words',
        body: 'cogitabat is she was considering. qualis esset is what sort this greeting might be. invenisti is you have found. Keep enim.',
        lines: [
          { form: 'cogitabat qualis esset ista salutatio', sound: 'koh-jee-TAH-baht KWAH-lees EHS-set EES-tah sah-loo-TAH-tsee-oh', gloss: 'she considered what sort of greeting this might be', note: 'g before i is j. ti before o is ts.' },
          { form: 'Ne timeas, Maria', sound: 'neh TEE-meh-ahs, mah-REE-ah', gloss: 'Do not fear, Mary' },
          { form: 'invenisti enim gratiam apud Deum', sound: 'in-veh-NEES-tee EH-neem GRAH-tsee-ahm AH-pood DEH-oom', gloss: 'for you have found grace with God', note: 'Keep enim.', href: '/lexicon/L0003' },
        ],
      },
      {
        title: 'cum audisset',
        body: 'The troubling comes after the hearing. cum with the pluperfect subjunctive puts that hearing just before. She was troubled at the saying, and she turned over what kind of greeting it was.',
        lines: [
          { form: 'Quæ cum audisset', sound: 'kweh koom ow-DEES-set', gloss: 'And when she had heard' },
          { form: 'turbata est in sermone ejus', sound: 'toor-BAH-tah est in ser-MOH-neh EH-yoos', gloss: 'she was troubled at his speech' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You will conceive in the womb, and you will bear a son, and you will call his name Jesus. Of his kingdom there will be no end.',
        lines: [
          { form: 'Ecce concipies in utero, et paries filium', sound: 'EHT-cheh kon-CHEE-pee-ehs in OO-teh-roh, et PAH-ree-ehs FEE-lee-oom', gloss: 'Behold, you will conceive in the womb, and you will bear a son', note: 'cc before e is t-ch. c before i is ch.', href: '/lexicon/L0032' },
          { form: 'et vocabis nomen ejus Jesum', sound: 'et voh-KAH-bees NOH-men EH-yoos YEH-soom', gloss: 'and you will call his name Jesus' },
          { form: 'et regni ejus non erit finis', sound: 'et REH-nyee EH-yoos non EH-reet FEE-nees', gloss: 'and of his kingdom there will be no end', note: 'gn is ny.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quæ cum audisset mean?', answer: 'And when she had heard. audisset is pluperfect subjunctive.' },
      { prompt: 'What does invenisti enim gratiam apud Deum mean?', answer: 'For you have found grace with God. enim means for.' },
      { prompt: 'What does et regni ejus non erit finis mean?', answer: 'And of his kingdom there will be no end.' },
    ],
  }
}

function iDoNotKnow(): CourseLesson {
  return {
    slug: 'luke-i-do-not-know',
    title: 'I do not know a man',
    aim: 'Hear quoniam with the indicative cognosco: her reason as a fact.',
    practices: ['quoniam virum non cognosco, since I do not know a man', 'superveniet, he will come upon'],
    passage: { reference: 'Luke 1:34–35', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Since',
        body: 'quoniam virum non cognosco gives her reason as a fact. cognosco is indicative. Bennett takes quoniam with the indicative for a reason stated as fact. The i in superveniet is stressed, so the t stays t.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Mary said to the angel: How will this happen, since I do not know a man? Keep autem. Say the line.',
        lines: [
          {
            form: 'Dixit autem Maria ad angelum: Quomodo fiet istud, quoniam virum non cognosco?',
            sound: 'DEEK-seet OW-tem mah-REE-ah ahd AHN-jeh-loom: KWOH-moh-doh FEE-et EES-tood, KWOH-nee-ahm VEE-room non ko-NYOH-skoh?',
            gloss: 'And Mary said to the angel: How will this happen, since I do not know a man?',
            note: 'gn is ny. g before e in angelum is j.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'superveniet is he will come upon. obumbrabit is he will overshadow. Ideoque is and therefore. nascetur is will be born. sc before e is sh.',
        lines: [
          { form: 'Spiritus Sanctus superveniet in te', sound: 'SPEE-ree-toos SAHNK-toos soo-per-VEH-nee-et in teh', gloss: 'The Holy Spirit will come upon you', note: 'The stressed i keeps t.', href: '/lexicon/L0015' },
          { form: 'virtus Altissimi obumbrabit tibi', sound: 'VEER-toos ahl-TEES-see-mee oh-boom-BRAH-beet TEE-bee', gloss: 'the power of the Most High will overshadow you' },
          { form: 'quod nascetur ex te sanctum', sound: 'kwod nah-SHEH-toor eks teh SAHNK-toom', gloss: 'the holy one who will be born of you', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'quoniam',
        body: 'She states the obstacle in the indicative. She does not know a man. The angel answers with what will come upon her, and with the name: he will be called the Son of God.',
        lines: [
          { form: 'quoniam virum non cognosco', sound: 'KWOH-nee-ahm VEE-room non ko-NYOH-skoh', gloss: 'since I do not know a man' },
          {
            form: 'vocabitur Filius Dei',
            sound: 'voh-KAH-bee-toor FEE-lee-oos DEH-ee',
            gloss: 'he will be called the Son of God',
            href: '/lexicon/L0032',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say her question, then the angel’s therefore.',
        lines: [
          { form: 'Quomodo fiet istud, quoniam virum non cognosco?', sound: 'KWOH-moh-doh FEE-et EES-tood, KWOH-nee-ahm VEE-room non ko-NYOH-skoh?', gloss: 'How will this happen, since I do not know a man?' },
          { form: 'Ideoque et quod nascetur ex te sanctum, vocabitur Filius Dei', sound: 'ee-deh-OH-kweh et kwod nah-SHEH-toor eks teh SAHNK-toom, voh-KAH-bee-toor FEE-lee-oos DEH-ee', gloss: 'And therefore the holy one who will be born of you will be called the Son of God', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quoniam virum non cognosco mean?', answer: 'Since I do not know a man. cognosco is indicative, her reason as a fact.' },
      { prompt: 'What does Spiritus Sanctus superveniet in te mean?', answer: 'The Holy Spirit will come upon you.' },
      { prompt: 'Why does superveniet keep a t sound before the last vowel?', answer: 'The i is stressed: VEH-nee-et. The ts sound is for an unstressed i.' },
    ],
  }
}

function letItBe(): CourseLesson {
  return {
    slug: 'luke-let-it-be',
    title: 'Let it be to me',
    aim: 'Hear fiat as let it be done.',
    practices: ['fiat mihi, let it be done to me', 'secundum verbum tuum, according to your word'],
    passage: { reference: 'Luke 1:36–38', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Let it be',
        body: 'fiat is present subjunctive. Mary is not describing a fact. She yields: let it be done to me. Allen and Greenough give the present subjunctive as a wish or command.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And behold, Elisabeth your kinswoman, she also has conceived a son in her old age. Say the line.',
        lines: [
          {
            form: 'Et ecce Elisabeth cognata tua, et ipsa concepit filium in senectute sua',
            sound: 'et EHT-cheh eh-lee-SAH-bet ko-NYAH-tah TOO-ah, et EEP-sah kon-CHEH-peet FEE-lee-oom in seh-nek-TOO-teh SOO-ah',
            gloss: 'And behold, Elisabeth your kinswoman, she also has conceived a son in her old age',
            note: 'cc before e is t-ch. gn is ny. c before e is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'hic mensis sextus is this is the sixth month. quæ vocatur sterilis is she who is called barren. omne verbum is every word.',
        lines: [
          { form: 'hic mensis sextus est illi', sound: 'heek MEN-sees SEKS-toos est EEL-lee', gloss: 'this is the sixth month for her' },
          { form: 'quæ vocatur sterilis', sound: 'kweh voh-KAH-toor STEH-ree-lees', gloss: 'she who is called barren' },
          {
            form: 'quia non erit impossibile apud Deum omne verbum',
            sound: 'KWEE-ah non EH-reet eem-pohs-SEE-bee-leh AH-pood DEH-oom OM-neh VER-boom',
            gloss: 'because nothing will be impossible with God, every word',
            href: '/lexicon/L0001',
          },
        ],
      },
      {
        title: 'fiat',
        body: 'Ecce ancilla Domini is behold the handmaid of the Lord. fiat mihi is let it be done to me. secundum verbum tuum is according to your word. The subjunctive is her yes.',
        lines: [
          { form: 'Ecce ancilla Domini', sound: 'EHT-cheh ahn-CHEEL-lah DOH-mee-nee', gloss: 'Behold the handmaid of the Lord', note: 'c before i is ch.', href: '/lexicon/L0019' },
          { form: 'fiat mihi secundum verbum tuum', sound: 'FEE-aht MEE-hee seh-KOON-doom VER-boom TOO-oom', gloss: 'let it be done to me according to your word' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And the angel departed from her. ab illa is from her.',
        lines: [
          { form: 'Dixit autem Maria: Ecce ancilla Domini: fiat mihi secundum verbum tuum', sound: 'DEEK-seet OW-tem mah-REE-ah: EHT-cheh ahn-CHEEL-lah DOH-mee-nee: FEE-aht MEE-hee seh-KOON-doom VER-boom TOO-oom', gloss: 'And Mary said: Behold the handmaid of the Lord: let it be done to me according to your word' },
          { form: 'Et discessit ab illa angelus', sound: 'et dee-SHES-seet ahb EEL-lah AHN-jeh-loos', gloss: 'And the angel departed from her', note: 'sc before e is sh.', href: '/lexicon/L0036' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does fiat mihi mean?', answer: 'Let it be done to me. fiat is subjunctive.' },
      { prompt: 'What does secundum verbum tuum mean?', answer: 'According to your word.' },
      { prompt: 'What does quia non erit impossibile apud Deum omne verbum mean?', answer: 'Because every word will not be impossible with God.' },
    ],
  }
}

function whenSheHeard(): CourseLesson {
  return {
    slug: 'luke-when-she-heard',
    title: 'When Elisabeth heard',
    aim: 'Hear ut audivit as when she heard, with the indicative.',
    practices: ['ut audivit, when she heard', 'Keep Exsurgens autem'],
    passage: { reference: 'Luke 1:39–42', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'When',
        body: 'ut audivit is when she heard. audivit is indicative. Allen and Greenough allow ut with the indicative for when. This is not the purpose ut of cognoscas.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Mary rose up in those days and went into the hill country with haste. Keep autem. Say the line.',
        lines: [
          {
            form: 'Exsurgens autem Maria in diebus illis, abiit in montana cum festinatione',
            sound: 'eks-SOOR-jens OW-tem mah-REE-ah in dee-EH-boos EEL-lees, AH-bee-eet in mohn-TAH-nah koom fehs-tee-nah-tsee-OH-neh',
            gloss: 'And Mary, rising up in those days, went into the hill country with haste',
            note: 'g before e is j. ti before o is ts.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'intravit is she entered. salutavit is she greeted. infans is the infant. exsultavit is leaped.',
        lines: [
          { form: 'in civitatem Juda', sound: 'in chee-vee-TAH-tem YOO-dah', gloss: 'into a city of Judah', note: 'c before i is ch.' },
          { form: 'intravit in domum Zachariæ', sound: 'in-TRAH-veet in DOH-moom dzah-kah-REE-eh', gloss: 'she entered the house of Zacharias' },
          { form: 'et salutavit Elisabeth', sound: 'et sah-loo-TAH-veet eh-lee-SAH-bet', gloss: 'and she greeted Elisabeth' },
          { form: 'exsultavit infans in utero ejus', sound: 'eks-sool-TAH-veet EEN-fahns in OO-teh-roh EH-yoos', gloss: 'the infant leaped in her womb' },
        ],
      },
      {
        title: 'ut audivit',
        body: 'ut audivit salutationem is when she heard the greeting. The verb is indicative, a time, not a purpose. Then Elisabeth was filled with the Holy Spirit.',
        lines: [
          {
            form: 'ut audivit salutationem Mariæ Elisabeth',
            sound: 'oot ow-DEE-veet sah-loo-tah-tsee-OH-nem mah-REE-eh eh-lee-SAH-bet',
            gloss: 'when Elisabeth heard the greeting of Mary',
            note: 'ti before o is ts.',
          },
          {
            form: 'et repleta est Spiritu Sancto Elisabeth',
            sound: 'et reh-PLEH-tah est SPEE-ree-too SAHNK-toh eh-lee-SAH-bet',
            gloss: 'and Elisabeth was filled with the Holy Spirit',
            href: '/lexicon/L0015',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'She cried out with a loud voice: Blessed are you among women, and blessed is the fruit of your womb.',
        lines: [
          { form: 'et exclamavit voce magna', sound: 'et eks-klah-MAH-veet VOH-cheh MAH-nyah', gloss: 'and she cried out with a loud voice', note: 'c before e is ch. gn is ny.' },
          { form: 'Benedicta tu inter mulieres', sound: 'beh-neh-DEEK-tah too IN-ter moo-lee-EH-rehs', gloss: 'Blessed are you among women' },
          { form: 'et benedictus fructus ventris tui', sound: 'et beh-neh-DEEK-toos FROOK-toos VEN-trees TOO-ee', gloss: 'and blessed is the fruit of your womb' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut audivit mean here?', answer: 'When she heard. audivit is indicative.' },
      { prompt: 'How is this ut different from ut cognoscas?', answer: 'ut audivit is when. ut cognoscas is in order that, with the subjunctive.' },
      { prompt: 'What does exsultavit infans in utero ejus mean?', answer: 'The infant leaped in her womb.' },
    ],
  }
}

function twoKindsOfUt(): CourseLesson {
  return {
    slug: 'luke-two-kinds-of-ut',
    title: 'That she should come',
    aim: 'Hear ut veniat as that she should come, beside ut facta est as when.',
    practices: ['ut veniat, that she should come', 'ut facta est, when it was made'],
    passage: { reference: 'Luke 1:43–45', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Two uses of ut',
        body: 'ut veniat is subjunctive: that the mother of my Lord should come to me. ut facta est, in the next verse, is indicative: when the voice was made. Allen and Greenough distinguish purpose ut with the subjunctive from temporal ut with the indicative.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And whence is this to me, that the mother of my Lord should come to me? Say the line.',
        lines: [
          {
            form: 'Et unde hoc mihi, ut veniat mater Domini mei ad me?',
            sound: 'et OON-deh ohk MEE-hee, oot VEH-nee-aht MAH-ter DOH-mee-nee MEH-ee ahd meh?',
            gloss: 'And whence is this to me, that the mother of my Lord should come to me?',
            href: '/lexicon/L0019',
          },
        ],
      },
      {
        title: 'The words',
        body: 'Keep enim. vox is the voice. in auribus meis is in my ears. in gaudio is in joy.',
        lines: [
          { form: 'Ecce enim', sound: 'EHT-cheh EH-neem', gloss: 'For behold', note: 'cc before e is t-ch. Keep enim.' },
          { form: 'vox salutationis tuæ', sound: 'voks sah-loo-tah-tsee-OH-nees TOO-eh', gloss: 'the voice of your greeting', note: 'ti before o is ts. æ is eh.' },
          { form: 'in auribus meis', sound: 'in OW-ree-boos MEH-ees', gloss: 'in my ears' },
          { form: 'exsultavit in gaudio infans', sound: 'eks-sool-TAH-veet in GOW-dee-oh EEN-fahns', gloss: 'the infant leaped for joy' },
        ],
      },
      {
        title: 'ut veniat and ut facta est',
        body: 'veniat is subjunctive, the coming she wonders at. facta est is indicative, the moment the voice reached her ears. Same ut, two verbs, two meanings.',
        lines: [
          { form: 'ut veniat mater Domini mei ad me', sound: 'oot VEH-nee-aht MAH-ter DOH-mee-nee MEH-ee ahd meh', gloss: 'that the mother of my Lord should come to me' },
          { form: 'ut facta est vox salutationis tuæ in auribus meis', sound: 'oot FAHK-tah est voks sah-loo-tah-tsee-OH-nees TOO-eh in OW-ree-boos MEH-ees', gloss: 'when the voice of your greeting was made in my ears' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And blessed is she who has believed, since the things said to her by the Lord will be fulfilled.',
        lines: [
          { form: 'Et beata, quæ credidisti', sound: 'et beh-AH-tah, kweh kreh-dee-DEES-tee', gloss: 'And blessed are you who have believed' },
          { form: 'quoniam perficientur ea, quæ dicta sunt tibi a Domino', sound: 'KWOH-nee-ahm per-fee-chee-EN-toor EH-ah, kweh DEEK-tah soont TEE-bee ah DOH-mee-noh', gloss: 'since the things which were said to you by the Lord will be fulfilled', note: 'c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut veniat mean in Elisabeth’s question?', answer: 'That she should come. veniat is subjunctive.' },
      { prompt: 'What does ut facta est vox salutationis tuæ mean?', answer: 'When the voice of your greeting was made. facta est is indicative.' },
      { prompt: 'What does Et beata, quæ credidisti mean?', answer: 'And blessed are you who have believed.' },
    ],
  }
}

function callMeBlessed(): CourseLesson {
  return {
    slug: 'luke-call-me-blessed',
    title: 'They will call me blessed',
    aim: 'Hear beatam me dicent as they will call me blessed, two objects.',
    practices: ['beatam me dicent, they will call me blessed', 'Magnificat anima mea Dominum, my soul magnifies the Lord'],
    passage: { reference: 'Luke 1:46–49', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'They will call me',
        body: 'dicent takes two objects. me is me. beatam is blessed. Allen and Greenough give two accusatives with verbs of calling. Keep ecce enim. The bracket some editions print before Magnificat is not a Latin word.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Mary said: My soul magnifies the Lord. Say the line.',
        lines: [
          {
            form: 'Et ait Maria: Magnificat anima mea Dominum',
            sound: 'et AH-eet mah-REE-ah: mah-NYEE-fee-kaht AH-nee-mah MEH-ah DOH-mee-noom',
            gloss: 'And Mary said: My soul magnifies the Lord',
            note: 'gn is ny.',
            href: '/lexicon/L0016',
          },
        ],
      },
      {
        title: 'The words',
        body: 'exsultavit is has rejoiced. salutari is saving, the God who saves. humilitatem is the low estate. ancillæ suæ is of his handmaid.',
        lines: [
          { form: 'exsultavit spiritus meus', sound: 'eks-sool-TAH-veet SPEE-ree-toos MEH-oos', gloss: 'my spirit has rejoiced', href: '/lexicon/L0015' },
          { form: 'in Deo salutari meo', sound: 'in DEH-oh sah-loo-TAH-ree MEH-oh', gloss: 'in God my Savior', href: '/lexicon/L0020' },
          { form: 'Quia respexit humilitatem ancillæ suæ', sound: 'KWEE-ah reh-SPEK-seet hoo-mee-lee-TAH-tem ahn-CHEEL-leh SOO-eh', gloss: 'Because he has looked on the low estate of his handmaid', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'beatam me',
        body: 'ecce enim ex hoc is for behold, from now. Do not drop enim. beatam and me are both objects of dicent. All generations will call me blessed.',
        lines: [
          { form: 'ecce enim ex hoc', sound: 'EHT-cheh EH-neem eks ohk', gloss: 'for behold, from now', note: 'Keep enim.' },
          { form: 'beatam me dicent omnes generationes', sound: 'beh-AH-tahm meh DEE-chent OM-nehs geh-neh-rah-tsee-OH-nehs', gloss: 'all generations will call me blessed', note: 'c before e is ch. ti before o is ts. g before e is j.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Because he who is mighty has done great things for me, and holy is his name.',
        lines: [
          { form: 'quia fecit mihi magna qui potens est', sound: 'KWEE-ah FEH-cheet MEE-hee MAH-nyah kwee POH-tens est', gloss: 'because he who is mighty has done great things for me', note: 'c before i is ch. gn is ny.', href: '/lexicon/L0019' },
          { form: 'et sanctum nomen ejus', sound: 'et SAHNK-toom NOH-men EH-yoos', gloss: 'and holy is his name', href: '/lexicon/L0033' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two objects in beatam me dicent?', answer: 'me, me, and beatam, blessed. They will call me blessed.' },
      { prompt: 'What does Magnificat anima mea Dominum mean?', answer: 'My soul magnifies the Lord. Dominum is the object.' },
      { prompt: 'Where is enim in ecce enim ex hoc?', answer: 'In second place, after ecce. It means for.' },
    ],
  }
}

function mindfulOfMercy(): CourseLesson {
  return {
    slug: 'luke-mindful-of-mercy',
    title: 'Mindful of his mercy',
    aim: 'Hear misericordiæ as genitive with recordatus.',
    practices: ['recordatus misericordiæ suæ, mindful of his mercy', 'timentibus eum, to those who fear him'],
    passage: { reference: 'Luke 1:50–55', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Mindful of',
        body: 'recordatus is from recordor, a deponent, having remembered. misericordiæ is genitive, of his mercy. Lewis and Short construe recordor with the genitive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And his mercy is from generation to generation, to those who fear him. Say the line.',
        lines: [
          {
            form: 'et misericordia ejus a progenie in progenies timentibus eum',
            sound: 'et mee-seh-ree-KOR-dee-ah EH-yoos ah proh-JEH-nee-eh in proh-JEH-nee-ehs tee-MEN-tee-boos EH-oom',
            gloss: 'and his mercy, from generation to generation, to those who fear him',
            note: 'g before e is j.',
            href: '/lexicon/L0004',
          },
        ],
      },
      {
        title: 'The words',
        body: 'The song speaks in finished acts. Fecit is he has done. dispersit is he has scattered. deposuit is he has put down. exaltavit is he has lifted up.',
        lines: [
          { form: 'Fecit potentiam in brachio suo', sound: 'FEH-cheet poh-TEN-tsee-ahm in BRAH-kee-oh SOO-oh', gloss: 'He has done a mighty thing with his arm', note: 'c before i is ch. ti before a is ts.' },
          { form: 'dispersit superbos mente cordis sui', sound: 'dee-SPER-seet soo-PER-bohs MEN-teh KOR-dees SOO-ee', gloss: 'he has scattered the proud in the thought of their heart' },
          { form: 'Deposuit potentes de sede', sound: 'deh-POH-soo-eet poh-TEN-tehs deh SEH-deh', gloss: 'he has put down the mighty from their seat' },
          { form: 'et exaltavit humiles', sound: 'et eks-ahl-TAH-veet HOO-mee-lehs', gloss: 'and he has lifted up the lowly' },
        ],
      },
      {
        title: 'recordatus',
        body: 'He has taken up Israel his servant, mindful of his mercy. misericordiæ suæ is what he remembered, in the genitive. sicut locutus est is as he spoke.',
        lines: [
          { form: 'Suscepit Israël puerum suum', sound: 'soos-SHEH-peet ees-rah-EL POO-eh-room SOO-oom', gloss: 'He has helped Israel his servant', note: 'sc before e is sh.' },
          { form: 'recordatus misericordiæ suæ', sound: 'reh-kor-DAH-toos mee-seh-ree-KOR-dee-eh SOO-eh', gloss: 'mindful of his mercy', note: 'æ is eh.', href: '/lexicon/L0004' },
          { form: 'sicut locutus est ad patres nostros', sound: 'SEE-koot loh-KOO-toos est ahd PAH-trehs NOHS-trohs', gloss: 'as he spoke to our fathers', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The hungry he has filled with good things, and the rich he has sent away empty. Say that, then the mercy.',
        lines: [
          { form: 'Esurientes implevit bonis: et divites dimisit inanes', sound: 'eh-soo-ree-EN-tehs eem-PLEH-veet BOH-nees: et DEE-vee-tehs dee-MEE-seet ee-NAH-nehs', gloss: 'The hungry he has filled with good things, and the rich he has sent away empty' },
          { form: 'Abraham et semini ejus in sæcula', sound: 'AH-brah-hahm et SEH-mee-nee EH-yoos in SEH-koo-lah', gloss: 'to Abraham and to his seed forever', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is misericordiæ with recordatus, and why?', answer: 'Genitive. recordor takes the genitive: mindful of his mercy.' },
      { prompt: 'What does timentibus eum mean?', answer: 'To those who fear him. timentibus is dative.' },
      { prompt: 'What does Esurientes implevit bonis mean?', answer: 'He has filled the hungry with good things. bonis is ablative.' },
    ],
  }
}

function calledJohn(): CourseLesson {
  return {
    slug: 'luke-called-john',
    title: 'He will be called John',
    aim: 'Hear vocabitur as he will be called, with Joannes as the name.',
    practices: ['vocabitur Joannes, he will be called John', 'Keep Mansit autem and Elisabeth autem'],
    passage: { reference: 'Luke 1:56–60', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He will be called',
        body: 'vocabitur is future passive. Joannes is the name, a predicate in the subject form. Allen and Greenough keep the predicate with a passive verb of calling in the nominative. Nequaquam is by no means.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Mary stayed with her about three months. Keep autem. Say the line.',
        lines: [
          {
            form: 'Mansit autem Maria cum illa quasi mensibus tribus',
            sound: 'MAHN-seet OW-tem mah-REE-ah koom EEL-lah KWAH-see MEN-see-boos TREE-boos',
            gloss: 'And Mary stayed with her about three months',
          },
        ],
      },
      {
        title: 'The words',
        body: 'impletum est tempus is the time was fulfilled. pariendi is of giving birth. peperit is she bore. vicini et cognati are neighbors and kinsmen.',
        lines: [
          { form: 'Elisabeth autem impletum est tempus pariendi', sound: 'eh-lee-SAH-bet OW-tem eem-PLEH-toom est TEM-poos pah-ree-EN-dee', gloss: 'And for Elisabeth the time of giving birth was fulfilled' },
          { form: 'et peperit filium', sound: 'et PEH-peh-reet FEE-lee-oom', gloss: 'and she bore a son', href: '/lexicon/L0032' },
          { form: 'quia magnificavit Dominus misericordiam suam cum illa', sound: 'KWEE-ah mah-nyee-fee-KAH-veet DOH-mee-noos mee-seh-ree-KOR-dee-ahm SOO-ahm koom EEL-lah', gloss: 'because the Lord has magnified his mercy with her', note: 'gn is ny.', href: '/lexicon/L0004' },
        ],
      },
      {
        title: 'vocabitur',
        body: 'On the eighth day they came to circumcise the child, and they were calling him by his father’s name, Zacharias. The mother answers: By no means, but he will be called John.',
        lines: [
          { form: 'vocabant eum nomine patris sui Zachariam', sound: 'voh-KAH-bahnt EH-oom NOH-mee-neh PAH-trees SOO-ee dzah-kah-REE-ahm', gloss: 'they were calling him by his father’s name, Zacharias', href: '/lexicon/L0031' },
          { form: 'Nequaquam, sed vocabitur Joannes', sound: 'neh-KWAH-kwahm, sed voh-KAH-bee-toor yoh-AHN-nehs', gloss: 'By no means, but he will be called John' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the mother’s answer, then the mercy the neighbors heard.',
        lines: [
          { form: 'Nequaquam, sed vocabitur Joannes', sound: 'neh-KWAH-kwahm, sed voh-KAH-bee-toor yoh-AHN-nehs', gloss: 'By no means, but he will be called John' },
          { form: 'et congratulabantur ei', sound: 'et kon-grah-too-LAH-bahn-toor EH-ee', gloss: 'and they rejoiced with her' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does vocabitur Joannes mean?', answer: 'He will be called John. vocabitur is future passive, and Joannes is the name.' },
      { prompt: 'What does Nequaquam mean?', answer: 'By no means.' },
      { prompt: 'What does Elisabeth autem impletum est tempus pariendi mean?', answer: 'And for Elisabeth the time of giving birth was fulfilled.' },
    ],
  }
}

function whatHeWanted(): CourseLesson {
  return {
    slug: 'luke-what-he-wanted',
    title: 'What he wanted him called',
    aim: 'Hear quem vellet as an indirect question: whom he wanted.',
    practices: ['quem vellet vocari eum, whom he wanted him to be called', 'Keep Innuebant autem'],
    passage: { reference: 'Luke 1:61–64', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Whom he wanted',
        body: 'quem vellet is an indirect question. vellet is subjunctive. Allen and Greenough put the subjunctive in an indirect question. vocari is to be called.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And they said to her: There is no one in your kindred who is called by this name. Say the line.',
        lines: [
          {
            form: 'Quia nemo est in cognatione tua, qui vocetur hoc nomine',
            sound: 'KWEE-ah NEH-moh est in ko-nyah-tsee-OH-neh TOO-ah, kwee voh-CHEH-toor ohk NOH-mee-neh',
            gloss: 'Because there is no one in your kindred who is called by this name',
            note: 'gn is ny. ti before o is ts. c before e is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'Innuebant is they were motioning. Keep autem. pugillarem is a writing tablet. scripsit dicens is he wrote, saying.',
        lines: [
          { form: 'Innuebant autem patri ejus', sound: 'EEN-noo-eh-bahnt OW-tem PAH-tree EH-yoos', gloss: 'And they were motioning to his father' },
          { form: 'postulans pugillarem scripsit', sound: 'POHS-too-lahns poo-jeel-LAH-rem SKREEP-seet', gloss: 'asking for a tablet, he wrote', note: 'g before i is j.' },
          { form: 'Joannes est nomen ejus', sound: 'yoh-AHN-nehs est NOH-men EH-yoos', gloss: 'John is his name' },
          { form: 'Et mirati sunt universi', sound: 'et mee-RAH-tee soont oo-nee-VER-see', gloss: 'And they all wondered' },
        ],
      },
      {
        title: 'quem vellet',
        body: 'They ask his father whom he wanted the child to be called. quem is the whom of that question. vellet is subjunctive because the question is reported, not asked in his own mouth on this line.',
        lines: [
          { form: 'quem vellet vocari eum', sound: 'kwem VEL-let voh-KAH-ree EH-oom', gloss: 'whom he wanted him to be called' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And at once his mouth was opened, and his tongue, and he spoke, blessing God. Keep autem.',
        lines: [
          { form: 'Joannes est nomen ejus', sound: 'yoh-AHN-nehs est NOH-men EH-yoos', gloss: 'John is his name' },
          {
            form: 'Apertum est autem illico os ejus, et lingua ejus',
            sound: 'ah-PER-toom est OW-tem EEL-lee-koh ohs EH-yoos, et LEEN-gwah EH-yoos',
            gloss: 'And at once his mouth was opened, and his tongue',
          },
          { form: 'et loquebatur benedicens Deum', sound: 'et loh-kweh-BAH-toor beh-neh-DEE-chens DEH-oom', gloss: 'and he spoke, blessing God', note: 'c before e is ch.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quem vellet vocari eum mean?', answer: 'Whom he wanted him to be called. vellet is subjunctive, an indirect question.' },
      { prompt: 'What did he write?', answer: 'Joannes est nomen ejus. John is his name.' },
      { prompt: 'What does Apertum est autem illico os ejus mean?', answer: 'And at once his mouth was opened.' },
    ],
  }
}

function heHasVisited(): CourseLesson {
  return {
    slug: 'luke-he-has-visited',
    title: 'Because he has visited',
    aim: 'Hear quia visitavit as because he has visited, a reason in the indicative.',
    practices: ['quia visitavit, because he has visited', 'Keep etenim'],
    passage: { reference: 'Luke 1:65–69', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'Because',
        body: 'quia visitavit states the reason as a fact. visitavit is indicative. Bennett takes quia with the indicative for a reason given as fact. etenim is for indeed. Lewis and Short give etenim as for, indeed.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And fear came on all their neighbors. Say the question they asked, and do not drop etenim.',
        lines: [
          {
            form: 'Quis, putas, puer iste erit? etenim manus Domini erat cum illo',
            sound: 'kwees, POO-tahs, POO-er EES-teh EH-reet? eh-TEH-neem MAH-noos DOH-mee-nee EH-raht koom EEL-loh',
            gloss: 'What, do you think, will this child be? for the hand of the Lord was with him',
            href: '/lexicon/L0019',
          },
        ],
      },
      {
        title: 'The words',
        body: 'factus est timor is fear came. divulgabantur is they were being spread abroad. posuerunt in corde suo is they laid them up in their heart. repletus est is he was filled.',
        lines: [
          { form: 'Et factus est timor super omnes vicinos eorum', sound: 'et FAHK-toos est TEE-mor SOO-per OM-nehs vee-CHEE-nohs eh-OH-room', gloss: 'And fear came on all their neighbors', note: 'c before i is ch.' },
          { form: 'divulgabantur omnia verba hæc', sound: 'dee-vool-GAH-bahn-toor OM-nee-ah VER-bah hek', gloss: 'all these words were being talked of', href: '/lexicon/L0001' },
          { form: 'posuerunt omnes qui audierant in corde suo', sound: 'poh-soo-EH-roont OM-nehs kwee ow-dee-EH-rahnt in KOR-deh SOO-oh', gloss: 'all who had heard laid them up in their heart' },
          { form: 'repletus est Spiritu Sancto', sound: 'reh-PLEH-toos est SPEE-ree-too SAHNK-toh', gloss: 'he was filled with the Holy Spirit', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'quia visitavit',
        body: 'Blessed be the Lord, the God of Israel, because he has visited and accomplished redemption for his people. quia introduces that reason. The verb is indicative.',
        lines: [
          {
            form: 'Benedictus Dominus Deus Israël, quia visitavit',
            sound: 'beh-neh-DEEK-toos DOH-mee-noos DEH-oos ees-rah-EL, KWEE-ah vee-see-TAH-veet',
            gloss: 'Blessed be the Lord, the God of Israel, because he has visited',
            href: '/lexicon/L0020',
          },
          { form: 'et fecit redemptionem plebis suæ', sound: 'et FEH-cheet reh-demp-tsee-OH-nem PLEH-bees SOO-eh', gloss: 'and he has accomplished redemption for his people', note: 'c before i is ch. ti before o is ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And he has raised up a horn of salvation for us in the house of David his servant.',
        lines: [
          {
            form: 'et erexit cornu salutis nobis',
            sound: 'et eh-REK-seet KOR-noo sah-LOO-tees NOH-bees',
            gloss: 'and he has raised up a horn of salvation for us',
            href: '/lexicon/L0024',
          },
          { form: 'in domo David pueri sui', sound: 'in DOH-moh DAH-veed POO-eh-ree SOO-ee', gloss: 'in the house of David his servant' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia visitavit mean?', answer: 'Because he has visited. visitavit is indicative, the reason as a fact.' },
      { prompt: 'What does etenim manus Domini erat cum illo mean?', answer: 'For the hand of the Lord was with him. etenim is for indeed.' },
      { prompt: 'What does cornu salutis mean?', answer: 'A horn of salvation. salutis is of salvation.' },
    ],
  }
}

function toShowMercy(): CourseLesson {
  return {
    slug: 'luke-to-show-mercy',
    title: 'To show mercy',
    aim: 'Hear ad faciendam misericordiam as in order to show mercy.',
    practices: ['ad faciendam misericordiam, to show mercy', 'ut serviamus, that we may serve'],
    passage: { reference: 'Luke 1:70–75', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'In order to',
        body: 'ad faciendam misericordiam is purpose. faciendam is a gerundive, and it matches misericordiam, feminine. Allen and Greenough use ad with the gerundive for to, in order to. ut serviamus is the same purpose in a clause: that we may serve.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'As he spoke through the mouth of his holy prophets, who have been from of old. Say the line.',
        lines: [
          {
            form: 'sicut locutum est per os sanctorum, qui a sæculo sunt, prophetarum ejus',
            sound: 'SEE-koot loh-KOO-toom est per ohs sahnk-TOH-room, kwee ah SEH-koo-loh soont, proh-feh-TAH-room EH-yoos',
            gloss: 'as he spoke through the mouth of his holy prophets, who have been from of old',
            note: 'æ is eh.',
            href: '/lexicon/L0033',
          },
        ],
      },
      {
        title: 'The words',
        body: 'salutem is salvation, the thing he raised up. inimicis is enemies. oderunt is they hate. memorari is to remember. testamenti is of his covenant.',
        lines: [
          { form: 'salutem ex inimicis nostris', sound: 'sah-LOO-tem eks ee-nee-MEE-chees NOHS-trees', gloss: 'salvation from our enemies', note: 'c before i is ch.', href: '/lexicon/L0024' },
          { form: 'et de manu omnium qui oderunt nos', sound: 'et deh MAH-noo OM-nee-oom kwee OH-deh-roont nohs', gloss: 'and from the hand of all who hate us' },
          { form: 'memorari testamenti sui sancti', sound: 'meh-moh-RAH-ree tehs-tah-MEN-tee SOO-ee SAHNK-tee', gloss: 'to remember his holy covenant', href: '/lexicon/L0013' },
        ],
      },
      {
        title: 'ad faciendam',
        body: 'ad with the gerundive says what the visit was for: to perform mercy with our fathers. faciendam agrees with misericordiam. Then the oath, that we, delivered from the hand of our enemies, might serve him without fear.',
        lines: [
          {
            form: 'ad faciendam misericordiam cum patribus nostris',
            sound: 'ahd fah-chee-EN-dahm mee-seh-ree-KOR-dee-ahm koom PAH-tree-boos NOHS-trees',
            gloss: 'to show mercy to our fathers',
            note: 'c before i is ch.',
            href: '/lexicon/L0004',
          },
          { form: 'ut sine timore, de manu inimicorum nostrorum liberati, serviamus illi', sound: 'oot SEE-neh tee-MOH-reh, deh MAH-noo ee-nee-mee-KOH-room nohs-TROH-room lee-beh-RAH-tee, ser-vee-AH-moos EEL-lee', gloss: 'that, delivered from the hand of our enemies, we may serve him without fear' },
        ],
      },
      {
        title: 'Say it again',
        body: 'In holiness and righteousness before him, all our days. justitia is righteousness.',
        lines: [
          { form: 'de manu inimicorum nostrorum liberati', sound: 'deh MAH-noo ee-nee-mee-KOH-room nohs-TROH-room lee-beh-RAH-tee', gloss: 'delivered from the hand of our enemies' },
          {
            form: 'in sanctitate et justitia coram ipso',
            sound: 'in sahnk-tee-TAH-teh et yoos-TEE-tsee-ah KOH-rahm EEP-soh',
            gloss: 'in holiness and righteousness before him',
            note: 'The unstressed ti before a in justitia is ts.',
            href: '/lexicon/L0006',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ad faciendam misericordiam mean?', answer: 'To show mercy. faciendam matches misericordiam.' },
      { prompt: 'What does ut sine timore serviamus illi mean?', answer: 'That without fear we may serve him.' },
      { prompt: 'Why is the ti in justitia a ts sound?', answer: 'The i is unstressed and stands before a vowel. justitia is yoos-TEE-tsee-ah.' },
    ],
  }
}

function theChildGrew(): CourseLesson {
  return {
    slug: 'luke-the-child-grew',
    title: 'And the child grew',
    aim: 'Hear crescebat as he kept growing, an action going on.',
    practices: ['Puer autem crescebat, and the child kept growing', 'præibis enim, for you will go before'],
    passage: { reference: 'Luke 1:76–80', href: luke1 },
    status: 'ready',
    notes: [
      {
        title: 'He kept growing',
        body: 'crescebat is imperfect. It names growth that went on, not a single finished act. Bennett treats the imperfect as action in progress. præibis enim keeps enim in second place: for you will go before.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And you, child, will be called the prophet of the Most High. Say the line, and keep enim in the next clause.',
        lines: [
          {
            form: 'Et tu puer, propheta Altissimi vocaberis: præibis enim ante faciem Domini',
            sound: 'et too POO-er, proh-FEH-tah ahl-TEES-see-mee voh-KAH-beh-rees: preh-EE-bees EH-neem AHN-teh FAH-chee-em DOH-mee-nee',
            gloss: 'And you, child, will be called the prophet of the Most High: for you will go before the face of the Lord',
            note: 'æ is eh. c before i is ch. Keep enim.',
            href: '/lexicon/L0019',
          },
        ],
      },
      {
        title: 'The words',
        body: 'parare vias ejus is to prepare his ways. ad dandam scientiam is to give knowledge. in remissionem is for the forgiveness. sc before i is sh.',
        lines: [
          { form: 'parare vias ejus', sound: 'pah-RAH-reh VEE-ahs EH-yoos', gloss: 'to prepare his ways' },
          { form: 'ad dandam scientiam salutis', sound: 'ahd DAHN-dahm shee-EN-tsee-ahm sah-LOO-tees', gloss: 'to give knowledge of salvation', note: 'sc before i is sh. ti before a is ts.', href: '/lexicon/L0024' },
          { form: 'in remissionem peccatorum eorum', sound: 'in reh-mees-see-OH-nem pek-kah-TOH-room eh-OH-room', gloss: 'for the forgiveness of their sins', href: '/lexicon/L0023' },
          { form: 'oriens ex alto', sound: 'OH-ree-ens eks AHL-toh', gloss: 'the dawn from on high' },
        ],
      },
      {
        title: 'crescebat',
        body: 'The chapter closes on a life, not a single day. Puer autem crescebat is and the child kept growing. confortabatur is he was being strengthened. He was in the deserts until the day of his showing to Israel.',
        lines: [
          { form: 'Puer autem crescebat', sound: 'POO-er OW-tem kreh-SHEH-baht', gloss: 'And the child kept growing', note: 'sc before e is sh. Keep autem.' },
          { form: 'et confortabatur spiritu', sound: 'et kon-for-tah-BAH-toor SPEE-ree-too', gloss: 'and he was being strengthened in spirit', href: '/lexicon/L0015' },
          { form: 'et erat in desertis usque in diem ostensionis suæ ad Israël', sound: 'et EH-raht in deh-SER-tees OOS-kweh in DEE-em ohs-ten-see-OH-nees SOO-eh ahd ees-rah-EL', gloss: 'and he was in the deserts until the day of his showing to Israel' },
        ],
      },
      {
        title: 'Say it again',
        body: 'To shine on those who sit in darkness and in the shadow of death, and to direct our feet into the way of peace.',
        lines: [
          { form: 'illuminare his qui in tenebris et in umbra mortis sedent', sound: 'eel-loo-mee-NAH-reh hees kwee in TEH-neh-brees et in OOM-brah MOR-tees SEH-dent', gloss: 'to shine on those who sit in darkness and in the shadow of death' },
          { form: 'ad dirigendos pedes nostros in viam pacis', sound: 'ahd dee-ree-JEN-dohs PEH-dehs NOHS-trohs in VEE-ahm PAH-chees', gloss: 'to direct our feet into the way of peace', note: 'g before e is j. c before i is ch.', href: '/lexicon/L0035' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Puer autem crescebat mean?', answer: 'And the child kept growing. crescebat is imperfect, growth going on.' },
      { prompt: 'Where does enim stand in præibis enim?', answer: 'After præibis. It means for.' },
      { prompt: 'Why is crescebat kreh-SHEH-baht?', answer: 'sc before e is sh.' },
    ],
  }
}

function theWholeWorld(): CourseLesson {
  return {
    slug: 'luke-the-whole-world',
    title: 'That the whole world be enrolled',
    aim: 'Hear ut describeretur as purpose: that the whole world should be enrolled.',
    practices: ['ut describeretur universus orbis, that the whole world should be enrolled', 'Keep Factum est autem'],
    passage: { reference: 'Luke 2:1–3', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'That it should be enrolled',
        body: 'ut describeretur is purpose, and the verb is passive: that it should be enrolled. Bennett treats ut with the subjunctive as purpose. Latin is a bridge, not the original of Luke. a Cæsare Augusto is from Cæsar Augustus. c before æ is ch.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And it happened in those days: a decree went out from Cæsar Augustus. Keep autem. Say the line.',
        lines: [
          {
            form: 'Factum est autem in diebus illis, exiit edictum a Cæsare Augusto',
            sound: 'FAHK-toom est OW-tem in dee-EH-boos EEL-lees, ek-SEE-eet eh-DEEK-toom ah CHEH-sah-reh ow-GOOS-toh',
            gloss: 'And it happened in those days, a decree went out from Cæsar Augustus',
            note: 'c before æ is ch. æ is eh.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'descriptio prima is the first enrollment. a præside is by the governor. profiterentur is they should register. singuli is each one.',
        lines: [
          { form: 'Hæc descriptio prima', sound: 'hek deh-SKREEP-tsee-oh PREE-mah', gloss: 'This first enrollment', note: 'ti before o is ts. æ is eh.' },
          { form: 'facta est a præside Syriæ Cyrino', sound: 'FAHK-tah est ah PREH-see-deh SEE-ree-eh kee-REE-noh', gloss: 'was made by Cyrinus, governor of Syria', note: 'æ is eh. c before y stays k.' },
          { form: 'ut profiterentur singuli', sound: 'oot proh-fee-teh-REN-toor SEEN-goo-lee', gloss: 'that they should each register' },
          { form: 'in suam civitatem', sound: 'in SOO-ahm chee-vee-TAH-tem', gloss: 'into his own city', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'ut describeretur',
        body: 'The decree’s purpose is passive. The whole world is the subject of describeretur. It is to be enrolled. universus orbis is the whole world.',
        lines: [
          { form: 'ut describeretur universus orbis', sound: 'oot deh-skree-beh-REH-toor oo-nee-VER-soos OR-bees', gloss: 'that the whole world should be enrolled' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And all were going, that they should register, each into his own city.',
        lines: [
          { form: 'ut describeretur universus orbis', sound: 'oot deh-skree-beh-REH-toor oo-nee-VER-soos OR-bees', gloss: 'that the whole world should be enrolled' },
          { form: 'et ibant omnes ut profiterentur singuli in suam civitatem', sound: 'et EE-bahnt OM-nehs oot proh-fee-teh-REN-toor SEEN-goo-lee in SOO-ahm chee-vee-TAH-tem', gloss: 'and all were going, that they should each register in his own city' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut describeretur universus orbis mean?', answer: 'That the whole world should be enrolled. The verb is passive subjunctive, the purpose of the decree.' },
      { prompt: 'What does a Cæsare Augusto mean?', answer: 'From Cæsar Augustus. a takes the ablative.' },
      { prompt: 'Why does Cæsare begin with ch?', answer: 'c before æ is ch, and æ is eh. CHEH-sah-reh.' },
    ],
  }
}

function betrothedToHim(): CourseLesson {
  return {
    slug: 'luke-betrothed-to-him',
    title: 'Betrothed to him',
    aim: 'Hear desponsata, uxore, and prægnante as ablative with Maria.',
    practices: ['cum Maria desponsata sibi uxore prægnante, with Mary, his betrothed wife, being with child', 'Keep Ascendit autem'],
    passage: { reference: 'Luke 2:4–5', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'With Mary',
        body: 'cum takes the ablative. Maria, desponsata, uxore, and prægnante are all ablative together. Allen and Greenough have an adjective agree with its noun in case. sibi is to him. quæ is nominative, the subject of vocatur. It is feminine singular with the city, and it does not take the accusative of civitatem.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And Joseph also went up from Galilee, out of the city of Nazareth. Keep autem. Say the line.',
        lines: [
          {
            form: 'Ascendit autem et Joseph a Galilæa de civitate Nazareth',
            sound: 'ah-SHEN-deet OW-tem et YOH-sef ah gah-lee-LEH-ah deh chee-vee-TAH-teh NAH-dzah-ret',
            gloss: 'And Joseph also went up from Galilee, from the city of Nazareth',
            note: 'sc before e is sh. æ is eh. c before i is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'in Judæam is into Judea. civitatem David is the city of David. quæ vocatur is which is called. eo quod esset is because he was.',
        lines: [
          { form: 'in Judæam', sound: 'in yoo-DEH-ahm', gloss: 'into Judea', note: 'æ is eh.' },
          { form: 'in civitatem David, quæ vocatur Bethlehem', sound: 'in chee-vee-TAH-tem DAH-veed, kweh voh-KAH-toor BET-leh-hem', gloss: 'into the city of David, which is called Bethlehem', note: 'th is t.' },
          { form: 'eo quod esset de domo et familia David', sound: 'EH-oh kwod EHS-set deh DOH-moh et fah-MEE-lee-ah DAH-veed', gloss: 'because he was of the house and family of David' },
        ],
      },
      {
        title: 'with Mary',
        body: 'cum Maria is with Mary, ablative. desponsata, betrothed, uxore, as wife, and prægnante, with child, take the same case. sibi is the one to whom she was betrothed. gn in prægnante is ny.',
        lines: [
          {
            form: 'ut profiteretur cum Maria desponsata sibi uxore prægnante',
            sound: 'oot proh-fee-teh-REH-toor koom mah-REE-ah deh-spon-SAH-tah SEE-bee ook-SOH-reh preh-NYAHN-teh',
            gloss: 'that he should register with Mary, his betrothed wife, being with child',
            note: 'gn is ny. æ is eh.',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the city, then the wife who went with him.',
        lines: [
          { form: 'in civitatem David, quæ vocatur Bethlehem', sound: 'in chee-vee-TAH-tem DAH-veed, kweh voh-KAH-toor BET-leh-hem', gloss: 'into the city of David, which is called Bethlehem' },
          { form: 'cum Maria desponsata sibi uxore prægnante', sound: 'koom mah-REE-ah deh-spon-SAH-tah SEE-bee ook-SOH-reh preh-NYAHN-teh', gloss: 'with Mary, his betrothed wife, being with child' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are desponsata, uxore, and prægnante, and why?', answer: 'Ablative, with Maria after cum.' },
      { prompt: 'What does sibi mean in desponsata sibi?', answer: 'To him. She was betrothed to him.' },
      { prompt: 'What case is quæ in quæ vocatur Bethlehem?', answer: 'Nominative. It is the subject of vocatur. It is feminine singular with the city, and it does not take the accusative of civitatem.' },
    ],
  }
}

function noPlace(): CourseLesson {
  return {
    slug: 'luke-no-place',
    title: 'There was no place',
    aim: 'Hear quia non erat as because there was not, a fact.',
    practices: ['quia non erat eis locus, because there was no place for them', 'Keep Factum est autem'],
    passage: { reference: 'Luke 2:6–7', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Because there was not',
        body: 'quia non erat states the reason as a fact. erat is indicative. Bennett takes quia with the indicative for a reason given as fact. eis is dative, for them. pannis is ablative, in cloths.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And it happened, while they were there, the days were fulfilled that she should give birth. Keep autem. Say the line.',
        lines: [
          {
            form: 'Factum est autem, cum essent ibi, impleti sunt dies ut pareret',
            sound: 'FAHK-toom est OW-tem, koom EHS-sent EE-bee, eem-PLEH-tee soont DEE-ehs oot pah-REH-ret',
            gloss: 'And it happened, while they were there, the days were fulfilled that she should give birth',
          },
        ],
      },
      {
        title: 'The words',
        body: 'peperit is she brought forth. primogenitum is firstborn. involvit is she wrapped. reclinavit is she laid. in præsepio is in a manger.',
        lines: [
          { form: 'peperit filium suum primogenitum', sound: 'PEH-peh-reet FEE-lee-oom SOO-oom pree-moh-JEH-nee-toom', gloss: 'she brought forth her firstborn son', note: 'g before e is j.', href: '/lexicon/L0032' },
          { form: 'pannis eum involvit', sound: 'PAHN-nees EH-oom in-VOL-veet', gloss: 'she wrapped him in cloths' },
          { form: 'reclinavit eum in præsepio', sound: 'reh-klee-NAH-veet EH-oom in preh-SEH-pee-oh', gloss: 'she laid him in a manger', note: 'æ is eh.' },
        ],
      },
      {
        title: 'quia non erat',
        body: 'The manger has a reason, given as a fact. quia non erat eis locus is because there was not a place for them. eis is for them. in diversorio is in the inn.',
        lines: [
          { form: 'quia non erat eis locus in diversorio', sound: 'KWEE-ah non EH-raht EH-ees LOH-koos in dee-ver-SOH-ree-oh', gloss: 'because there was no place for them in the inn' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the birth, then the reason.',
        lines: [
          { form: 'Et peperit filium suum primogenitum', sound: 'et PEH-peh-reet FEE-lee-oom SOO-oom pree-moh-JEH-nee-toom', gloss: 'And she brought forth her firstborn son' },
          { form: 'quia non erat eis locus in diversorio', sound: 'KWEE-ah non EH-raht EH-ees LOH-koos in dee-ver-SOH-ree-oh', gloss: 'because there was no place for them in the inn' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia non erat eis locus mean?', answer: 'Because there was no place for them. erat is indicative, and eis is for them.' },
      { prompt: 'What does pannis eum involvit mean?', answer: 'She wrapped him in cloths. pannis is ablative.' },
      { prompt: 'What does ut pareret mean?', answer: 'That she should give birth.' },
    ],
  }
}

function doNotFearPlural(): CourseLesson {
  return {
    slug: 'luke-do-not-be-afraid',
    title: 'Do not be afraid',
    aim: 'Hear Nolite timere as do not fear, said to more than one.',
    practices: ['Nolite timere, do not fear', 'Christus Dominus, Christ the Lord'],
    passage: { reference: 'Luke 2:8–12', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Do not, you all',
        body: 'Nolite timere tells more than one person not to fear. nolite takes the infinitive. Allen and Greenough give noli and nolite with the infinitive as the ordinary prohibition. Ne timeas, earlier, was to one man. Christus is KREE-stoos.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And there were shepherds in the same region, keeping watch. Say the line.',
        lines: [
          {
            form: 'Et pastores erant in regione eadem vigilantes, et custodientes vigilias noctis super gregem suum',
            sound: 'et pahs-TOH-rehs EH-rahnt in reh-jee-OH-neh eh-AH-dem vee-jee-LAHN-tehs, et koos-toh-dee-EN-tehs vee-JEE-lee-ahs NOK-tees SOO-per GREH-jem SOO-oom',
            gloss: 'And shepherds were in the same region, keeping the night watches over their flock',
            note: 'g before i or e is j.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'ecce angelus is behold, an angel. claritas is brightness. circumfulsit is shone around. timuerunt timore magno is they feared with a great fear. Keep ecce enim.',
        lines: [
          { form: 'Et ecce angelus Domini stetit juxta illos', sound: 'et EHT-cheh AHN-jeh-loos DOH-mee-nee STEH-teet YOOKS-tah EEL-lohs', gloss: 'And behold, an angel of the Lord stood by them', note: 'cc before e is t-ch. g before e is j.', href: '/lexicon/L0036' },
          { form: 'claritas Dei circumfulsit illos', sound: 'KLAH-ree-tahs DEH-ee cheer-koom-FOOL-seet EEL-lohs', gloss: 'the brightness of God shone around them', note: 'c before i is ch.', href: '/lexicon/L0020' },
          { form: 'timuerunt timore magno', sound: 'tee-moo-EH-roont tee-MOH-reh MAH-nyoh', gloss: 'they feared with a great fear', note: 'gn is ny.' },
          { form: 'ecce enim evangelizo vobis gaudium magnum', sound: 'EHT-cheh EH-neem eh-vahn-jeh-LEE-dzoh VOH-bees GOW-dee-oom MAH-nyoom', gloss: 'for behold, I bring you good news of great joy', note: 'Keep enim. g before e is j. z is dz.' },
        ],
      },
      {
        title: 'Nolite timere',
        body: 'The shepherds are more than one. Nolite timere is do not fear. Then the news: today a Savior has been born for you, who is Christ the Lord, in the city of David.',
        lines: [
          { form: 'Nolite timere', sound: 'noh-LEE-teh tee-MEH-reh', gloss: 'Do not fear' },
          {
            form: 'quia natus est vobis hodie Salvator, qui est Christus Dominus',
            sound: 'KWEE-ah NAH-toos est VOH-bees HOH-dee-eh sahl-VAH-tor, kwee est KREE-stoos DOH-mee-noos',
            gloss: 'because today a Savior has been born for you, who is Christ the Lord',
            note: 'ch in Christus is k.',
            href: '/lexicon/L0021',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'And this is a sign for you: you will find an infant wrapped in cloths, and laid in a manger.',
        lines: [
          { form: 'Et hoc vobis signum', sound: 'et ohk VOH-bees SEE-nyoom', gloss: 'And this is a sign for you', note: 'gn is ny.' },
          { form: 'invenietis infantem pannis involutum, et positum in præsepio', sound: 'in-veh-nee-EH-tees een-FAHN-tem PAHN-nees in-voh-LOO-toom, et POH-see-toom in preh-SEH-pee-oh', gloss: 'you will find an infant wrapped in cloths and laid in a manger', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nolite timere mean, and to how many?', answer: 'Do not fear. It is said to more than one, the shepherds.' },
      { prompt: 'How is Nolite timere different from Ne timeas?', answer: 'Nolite takes an infinitive and speaks to more than one. Ne timeas is subjunctive, to one person.' },
      { prompt: 'How is Christus pronounced?', answer: 'KREE-stoos. The ch is k.' },
    ],
  }
}

function ofGoodWill(): CourseLesson {
  return {
    slug: 'luke-of-good-will',
    title: 'People of good will',
    aim: 'Hear bonæ voluntatis as of good will, genitive with hominibus.',
    practices: ['hominibus bonæ voluntatis, to people of good will', 'Gloria in altissimis Deo, glory to God in the highest'],
    passage: { reference: 'Luke 2:13–15', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Of good will',
        body: 'hominibus is dative, to people. bonæ voluntatis is genitive, of good will. Allen and Greenough use the genitive to name the kind. Deo is dative, to God. The bracket some editions print around the song is not a Latin word.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And suddenly there was with the angel a multitude of the heavenly host. Say the line.',
        lines: [
          {
            form: 'Et subito facta est cum angelo multitudo militiæ cælestis',
            sound: 'et SOO-bee-toh FAHK-tah est koom AHN-jeh-loh mool-tee-TOO-doh mee-LEE-tsee-eh cheh-LES-tees',
            gloss: 'And suddenly there was with the angel a multitude of the heavenly host',
            note: 'g before e is j. ti before æ is ts. c before æ is ch. æ is eh.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'laudantium and dicentium are of those praising and saying, genitive plural. Gloria is glory. in altissimis is in the highest. pax is peace.',
        lines: [
          { form: 'laudantium Deum, et dicentium', sound: 'low-DAHN-tsee-oom DEH-oom, et dee-CHEN-tsee-oom', gloss: 'of those praising God and saying', note: 'ti before a vowel, unstressed, is ts. c before e is ch.', href: '/lexicon/L0020' },
          { form: 'Gloria in altissimis Deo', sound: 'GLOH-ree-ah in ahl-TEES-see-mees DEH-oh', gloss: 'Glory to God in the highest', href: '/lexicon/L0034' },
          { form: 'et in terra pax', sound: 'et in TER-rah pahks', gloss: 'and on earth peace', href: '/lexicon/L0035' },
        ],
      },
      {
        title: 'bonæ voluntatis',
        body: 'Peace is for people, hominibus. bonæ voluntatis tells what kind: of good will. bonæ is feminine genitive with voluntatis. æ is eh.',
        lines: [
          { form: 'pax hominibus bonæ voluntatis', sound: 'pahks hoh-MEE-nee-boos BOH-neh voh-loon-TAH-tees', gloss: 'peace to people of good will', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'When the angels had departed into heaven, the shepherds said to one another: Let us go over to Bethlehem and see this word.',
        lines: [
          { form: 'ut discesserunt ab eis angeli in cælum', sound: 'oot dee-shes-SEH-roont ahb EH-ees AHN-jeh-lee in CHEH-loom', gloss: 'when the angels departed from them into heaven', note: 'sc before e is sh. c before æ is ch.' },
          {
            form: 'Transeamus usque Bethlehem, et videamus hoc verbum',
            sound: 'trahn-seh-AH-moos OOS-kweh BET-leh-hem, et vee-deh-AH-moos ohk VER-boom',
            gloss: 'Let us go over to Bethlehem, and let us see this word',
            href: '/lexicon/L0001',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does hominibus bonæ voluntatis mean?', answer: 'To people of good will. hominibus is dative. bonæ voluntatis is genitive.' },
      { prompt: 'What case is Deo in Gloria in altissimis Deo?', answer: 'Dative. Glory to God.' },
      { prompt: 'What does Transeamus mean?', answer: 'Let us go over. It is a first-person plural subjunctive.' },
    ],
  }
}

function maryKept(): CourseLesson {
  return {
    slug: 'luke-mary-kept',
    title: 'Mary kept the words',
    aim: 'Hear conservabat as she kept on keeping the words.',
    practices: ['Maria autem conservabat, and Mary kept', 'Keep Videntes autem'],
    passage: { reference: 'Luke 2:16–20', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'She kept them',
        body: 'conservabat is imperfect. She did not keep the words in one finished moment. She went on keeping them, turning them over in her heart. Bennett treats the imperfect as action in progress.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And they came in haste, and found Mary, and Joseph, and the infant laid in a manger. Say the line.',
        lines: [
          {
            form: 'Et venerunt festinantes: et invenerunt Mariam, et Joseph, et infantem positum in præsepio',
            sound: 'et veh-NEH-roont fehs-tee-NAHN-tehs: et in-veh-NEH-roont mah-REE-ahm, et YOH-sef, et een-FAHN-tem POH-see-toom in preh-SEH-pee-oh',
            gloss: 'And they came in haste, and found Mary, and Joseph, and the infant laid in a manger',
            note: 'æ is eh.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'Videntes autem is and seeing. Keep autem. cognoverunt de verbo is they knew about the word. quod dictum erat is which had been said.',
        lines: [
          { form: 'Videntes autem', sound: 'vee-DEN-tehs OW-tem', gloss: 'And seeing' },
          { form: 'cognoverunt de verbo', sound: 'ko-nyoh-VEH-roont deh VER-boh', gloss: 'they made known the word', note: 'gn is ny.', href: '/lexicon/L0001' },
          { form: 'quod dictum erat illis de puero hoc', sound: 'kwod DEEK-toom EH-raht EEL-lees deh POO-eh-roh ohk', gloss: 'which had been told them about this child' },
          { form: 'mirati sunt', sound: 'mee-RAH-tee soont', gloss: 'they wondered' },
        ],
      },
      {
        title: 'conservabat',
        body: 'Maria autem conservabat omnia verba hæc is and Mary kept all these words. The imperfect says the keeping went on. conferens in corde suo is pondering them in her heart.',
        lines: [
          { form: 'Maria autem conservabat omnia verba hæc', sound: 'mah-REE-ah OW-tem kon-ser-VAH-baht OM-nee-ah VER-bah hek', gloss: 'And Mary kept all these words' },
          { form: 'conferens in corde suo', sound: 'kon-FEH-rens in KOR-deh SOO-oh', gloss: 'pondering them in her heart' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And the shepherds returned, glorifying and praising God for all they had heard and seen.',
        lines: [
          { form: 'Et reversi sunt pastores glorificantes et laudantes Deum', sound: 'et reh-VER-see soont pahs-TOH-rehs gloh-ree-fee-KAHN-tehs et low-DAHN-tehs DEH-oom', gloss: 'And the shepherds returned, glorifying and praising God', href: '/lexicon/L0020' },
          { form: 'in omnibus quæ audierant et viderant', sound: 'in OM-nee-boos kweh ow-dee-EH-rahnt et VEE-deh-rahnt', gloss: 'for all that they had heard and seen' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Maria autem conservabat omnia verba hæc mean?', answer: 'And Mary kept all these words. conservabat is imperfect, a keeping that went on.' },
      { prompt: 'What does conferens in corde suo mean?', answer: 'Pondering them in her heart.' },
      { prompt: 'Where does autem stand in Videntes autem?', answer: 'After Videntes. It is a light and or but.' },
    ],
  }
}

function beforeHeWasConceived(): CourseLesson {
  return {
    slug: 'luke-before-conceived',
    title: 'Before he was conceived',
    aim: 'Hear priusquam conciperetur as before he was conceived.',
    practices: ['priusquam in utero conciperetur, before he was conceived in the womb', 'vocatum est nomen ejus Jesus, his name was called Jesus'],
    passage: { reference: 'Luke 2:21–24', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Before',
        body: 'priusquam conciperetur is before he was conceived. conciperetur is subjunctive. Allen and Greenough put the subjunctive with priusquam when the before looks to an act still ahead at that time in the story. vocatum est is passive: the name was called.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And after eight days were completed, that the child should be circumcised, his name was called Jesus. Say the line.',
        lines: [
          {
            form: 'Et postquam consummati sunt dies octo, ut circumcideretur puer, vocatum est nomen ejus Jesus',
            sound: 'et POST-kwahm kon-soom-MAH-tee soont DEE-ehs OK-toh, oot cheer-koom-chee-deh-REH-toor POO-er, voh-KAH-toom est NOH-men EH-yoos YEH-soos',
            gloss: 'And after eight days were completed, that the child should be circumcised, his name was called Jesus',
            note: 'c before i is ch.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'ab angelo is by the angel. secundum legem is according to the law. tulerunt illum is they brought him. ut sisterent is that they should present.',
        lines: [
          { form: 'quod vocatum est ab angelo', sound: 'kwod voh-KAH-toom est ahb AHN-jeh-loh', gloss: 'which was named by the angel', note: 'g before e is j.', href: '/lexicon/L0036' },
          { form: 'secundum legem Moysi', sound: 'seh-KOON-doom LEH-jem MOH-ee-see', gloss: 'according to the law of Moses', note: 'g before e is j.', href: '/lexicon/L0017' },
          { form: 'tulerunt illum in Jerusalem', sound: 'TOO-leh-roont EEL-loom in yeh-roo-SAH-lem', gloss: 'they brought him to Jerusalem' },
          { form: 'ut sisterent eum Domino', sound: 'oot sees-TEH-rent EH-oom DOH-mee-noh', gloss: 'that they should present him to the Lord', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'priusquam',
        body: 'The name Jesus was given by the angel before he was conceived in the womb. priusquam marks that before. conciperetur is subjunctive.',
        lines: [
          { form: 'priusquam in utero conciperetur', sound: 'pree-OOS-kwahm in OO-teh-roh kon-chee-peh-REH-toor', gloss: 'before he was conceived in the womb', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'As it is written in the law of the Lord: every male who opens the womb shall be called holy to the Lord. And they were to give a sacrifice, a pair of turtledoves or two young pigeons.',
        lines: [
          { form: 'Quia omne masculinum adaperiens vulvam, sanctum Domino vocabitur', sound: 'KWEE-ah OM-neh mahs-koo-LEE-noom ah-dah-PEH-ree-ens VOOL-vahm, SAHNK-toom DOH-mee-noh voh-KAH-bee-toor', gloss: 'Because every male who opens the womb shall be called holy to the Lord', href: '/lexicon/L0033' },
          { form: 'par turturum, aut duos pullos columbarum', sound: 'pahr toor-TOO-room, owt DOO-ohs POOL-lohs koh-loom-BAH-room', gloss: 'a pair of turtledoves, or two young pigeons' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does priusquam in utero conciperetur mean?', answer: 'Before he was conceived in the womb. conciperetur is subjunctive.' },
      { prompt: 'What does vocatum est nomen ejus Jesus mean?', answer: 'His name was called Jesus. vocatum est is passive.' },
      { prompt: 'What does ut sisterent eum Domino mean?', answer: 'That they should present him to the Lord.' },
    ],
  }
}

function wouldNotSeeDeath(): CourseLesson {
  return {
    slug: 'luke-not-see-death',
    title: 'He would not see death',
    aim: 'Hear non visurum se mortem as that he would not see death.',
    practices: ['non visurum se mortem, that he would not see death', 'cui nomen Simeon, whose name was Simeon'],
    passage: { reference: 'Luke 2:25–28', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'That he would not see',
        body: 'non visurum se mortem is an accusative and a future infinitive. se is the one who would not see, and mortem is death, the object. Allen and Greenough put the subject of an infinitive in the accusative. nisi prius videret is unless he first saw, subjunctive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And behold, there was a man in Jerusalem whose name was Simeon. Say the line.',
        lines: [
          {
            form: 'Et ecce homo erat in Jerusalem, cui nomen Simeon',
            sound: 'et EHT-cheh HOH-moh EH-raht in yeh-roo-SAH-lem, kwee NOH-men see-meh-OHN',
            gloss: 'And behold, there was a man in Jerusalem whose name was Simeon',
            note: 'cc before e is t-ch. cui is kwee.',
            href: '/lexicon/L0037',
          },
        ],
      },
      {
        title: 'The words',
        body: 'justus et timoratus is righteous and devout. exspectans is waiting. consolationem is the consolation. Spiritus Sanctus erat in eo is the Holy Spirit was in him.',
        lines: [
          { form: 'homo iste justus, et timoratus', sound: 'HOH-moh EES-teh YOOS-toos, et tee-moh-RAH-toos', gloss: 'this man was righteous and devout' },
          { form: 'exspectans consolationem Israël', sound: 'eks-SPEK-tahns kon-soh-lah-tsee-OH-nem ees-rah-EL', gloss: 'waiting for the consolation of Israel', note: 'ti before o is ts.' },
          { form: 'Spiritus Sanctus erat in eo', sound: 'SPEE-ree-toos SAHNK-toos EH-raht in EH-oh', gloss: 'the Holy Spirit was in him', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'non visurum se',
        body: 'It had been answered to him by the Holy Spirit that he would not see death unless he first saw the Christ of the Lord. se is accusative, the subject of visurum. mortem is what he would not see.',
        lines: [
          { form: 'responsum acceperat a Spiritu Sancto', sound: 'reh-SPON-soom aht-CHEH-peh-raht ah SPEE-ree-too SAHNK-toh', gloss: 'he had received an answer from the Holy Spirit', note: 'cc before e is t-ch.' },
          {
            form: 'non visurum se mortem, nisi prius videret Christum Domini',
            sound: 'non vee-SOO-room seh MOR-tem, NEE-see PREE-oos vee-DEH-ret KREE-stoom DOH-mee-nee',
            gloss: 'that he would not see death unless he first saw the Christ of the Lord',
            note: 'ch in Christum is k.',
            href: '/lexicon/L0021',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'He came in the Spirit into the temple. And he took him into his arms and blessed God.',
        lines: [
          { form: 'Et cum inducerent puerum Jesum parentes ejus', sound: 'et koom in-doo-CHEH-rent POO-eh-room YEH-soom pah-REN-tehs EH-yoos', gloss: 'And when his parents brought in the child Jesus', note: 'c before e is ch.' },
          { form: 'et ipse accepit eum in ulnas suas: et benedixit Deum', sound: 'et EEP-seh aht-CHEH-peet EH-oom in OOL-nahs SOO-ahs: et beh-neh-DEEK-seet DEH-oom', gloss: 'and he took him into his arms, and blessed God', note: 'cc before e is t-ch.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non visurum se mortem mean?', answer: 'That he would not see death. se is the subject of the infinitive, accusative.' },
      { prompt: 'What does nisi prius videret Christum Domini mean?', answer: 'Unless he first saw the Christ of the Lord.' },
      { prompt: 'What does cui nomen Simeon mean?', answer: 'Whose name was Simeon. cui is dative.' },
    ],
  }
}

function nowYouDismiss(): CourseLesson {
  return {
    slug: 'luke-now-you-dismiss',
    title: 'Now you dismiss',
    aim: 'Hear Domine as the calling form, and quia viderunt as because they have seen.',
    practices: ['Domine, Lord, the form of address', 'quia viderunt oculi mei, because my eyes have seen'],
    passage: { reference: 'Luke 2:29–32', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Lord',
        body: 'Domine is the vocative, the form used in address. Allen and Greenough set the vocative apart from the subject form Dominus. quia viderunt gives the reason as a fact. viderunt is indicative.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Now you dismiss your servant, Lord, according to your word, in peace. Say the line.',
        lines: [
          {
            form: 'Nunc dimittis servum tuum Domine, secundum verbum tuum in pace',
            sound: 'noonk dee-MEET-tees SER-voom TOO-oom DOH-mee-neh, seh-KOON-doom VER-boom TOO-oom in PAH-cheh',
            gloss: 'Now you dismiss your servant, Lord, according to your word, in peace',
            note: 'c before e in pace is ch.',
            href: '/lexicon/L0001',
          },
        ],
      },
      {
        title: 'The words',
        body: 'oculi mei is my eyes. salutare tuum is your salvation. quod parasti is which you have prepared. ante faciem is before the face.',
        lines: [
          { form: 'quia viderunt oculi mei', sound: 'KWEE-ah vee-DEH-roont OH-koo-lee MEH-ee', gloss: 'because my eyes have seen' },
          { form: 'salutare tuum', sound: 'sah-loo-TAH-reh TOO-oom', gloss: 'your salvation' },
          { form: 'quod parasti ante faciem omnium populorum', sound: 'kwod pah-RAHS-tee AHN-teh FAH-chee-em OM-nee-oom poh-poo-LOH-room', gloss: 'which you have prepared before the face of all peoples', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Domine',
        body: 'He is speaking to the Lord, so the name is Domine, not Dominus. The reason follows with quia and the indicative: because my eyes have seen your salvation.',
        lines: [
          { form: 'servum tuum Domine', sound: 'SER-voom TOO-oom DOH-mee-neh', gloss: 'your servant, Lord' },
          { form: 'quia viderunt oculi mei salutare tuum', sound: 'KWEE-ah vee-DEH-roont OH-koo-lee MEH-ee sah-loo-TAH-reh TOO-oom', gloss: 'because my eyes have seen your salvation' },
        ],
      },
      {
        title: 'Say it again',
        body: 'A light for revelation to the nations, and the glory of your people Israel.',
        lines: [
          { form: 'lumen ad revelationem gentium', sound: 'LOO-men ahd reh-veh-lah-tsee-OH-nem JEN-tsee-oom', gloss: 'a light for revelation to the nations', note: 'ti before o is ts. g before e is j.' },
          { form: 'et gloriam plebis tuæ Israël', sound: 'et GLOH-ree-ahm PLEH-bees TOO-eh ees-rah-EL', gloss: 'and the glory of your people Israel', note: 'æ is eh.', href: '/lexicon/L0034' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the form Domine, not Dominus?', answer: 'He is addressing the Lord. Domine is the calling form.' },
      { prompt: 'What does quia viderunt oculi mei salutare tuum mean?', answer: 'Because my eyes have seen your salvation. viderunt is indicative.' },
      { prompt: 'What does lumen ad revelationem gentium mean?', answer: 'A light for revelation to the nations. gentium is of the nations.' },
    ],
  }
}

function aSword(): CourseLesson {
  return {
    slug: 'luke-a-sword',
    title: 'A sword will pass through',
    aim: 'Hear gladius as the subject: a sword will pass through your soul.',
    practices: ['pertransibit gladius, a sword will pass through', 'ut revelentur, that they may be revealed'],
    passage: { reference: 'Luke 2:33–35', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'The sword',
        body: 'animam is the object, your soul, placed first. gladius is the subject, a sword, placed after the verb. pertransibit agrees with gladius. Allen and Greenough have the verb agree with its subject. ut revelentur is purpose: that thoughts may be revealed.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And his father and mother were wondering at the things which were said about him. Say the line.',
        lines: [
          {
            form: 'Et erat pater ejus et mater mirantes super his quæ dicebantur de illo',
            sound: 'et EH-raht PAH-ter EH-yoos et MAH-ter mee-RAHN-tehs SOO-per hees kweh dee-cheh-BAHN-toor deh EEL-loh',
            gloss: 'And his father and mother were wondering at the things which were said about him',
            note: 'c before e is ch.',
            href: '/lexicon/L0031',
          },
        ],
      },
      {
        title: 'The words',
        body: 'benedixit illis is he blessed them, dative. positus est hic is this one is set. in ruinam is for the fall. in resurrectionem is for the rising. cui contradicetur is which will be spoken against.',
        lines: [
          { form: 'benedixit illis Simeon', sound: 'beh-neh-DEEK-seet EEL-lees see-meh-OHN', gloss: 'Simeon blessed them' },
          { form: 'Ecce positus est hic in ruinam et in resurrectionem multorum in Israël', sound: 'EHT-cheh POH-see-toos est heek in roo-EE-nahm et in reh-soor-rek-tsee-OH-nem mool-TOH-room in ees-rah-EL', gloss: 'Behold, this one is set for the fall and rising of many in Israel', note: 'cc before e is t-ch. ti before o is ts.' },
          { form: 'in signum cui contradicetur', sound: 'in SEE-nyoom kwee kon-trah-dee-CHEH-toor', gloss: 'for a sign which will be spoken against', note: 'gn is ny. cui is kwee. c before e is ch.' },
        ],
      },
      {
        title: 'gladius',
        body: 'The object comes first: tuam ipsius animam, your own soul. The verb is pertransibit, will pass through. The subject comes last: gladius, a sword. ut revelentur gives the purpose, that thoughts out of many hearts may be revealed.',
        lines: [
          {
            form: 'et tuam ipsius animam pertransibit gladius',
            sound: 'et TOO-ahm eep-SEE-oos AH-nee-mahm per-trahn-SEE-beet GLAH-dee-oos',
            gloss: 'and a sword will pass through your own soul',
            href: '/lexicon/L0016',
          },
          { form: 'ut revelentur ex multis cordibus cogitationes', sound: 'oot reh-veh-LEN-toor eks MOOL-tees KOR-dee-boos koh-jee-tah-tsee-OH-nehs', gloss: 'that thoughts out of many hearts may be revealed', note: 'g before i is j. ti before o is ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the sword, then the purpose.',
        lines: [
          { form: 'tuam ipsius animam pertransibit gladius', sound: 'TOO-ahm eep-SEE-oos AH-nee-mahm per-trahn-SEE-beet GLAH-dee-oos', gloss: 'a sword will pass through your own soul' },
          { form: 'ut revelentur ex multis cordibus cogitationes', sound: 'oot reh-veh-LEN-toor eks MOOL-tees KOR-dee-boos koh-jee-tah-tsee-OH-nehs', gloss: 'that thoughts out of many hearts may be revealed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of pertransibit?', answer: 'gladius, a sword. animam is the object, your soul.' },
      { prompt: 'What does ut revelentur cogitationes mean?', answer: 'That thoughts may be revealed. It is purpose.' },
      { prompt: 'What does in signum cui contradicetur mean?', answer: 'For a sign which will be spoken against. cui is dative.' },
    ],
  }
}

function byFasts(): CourseLesson {
  return {
    slug: 'luke-by-fasts',
    title: 'By fasts and prayers',
    aim: 'Hear jejuniis et obsecrationibus as ablative: by fasts and prayers.',
    practices: ['jejuniis et obsecrationibus serviens, serving by fasts and prayers', 'quæ non discedebat, who did not depart'],
    passage: { reference: 'Luke 2:36–38', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'By fasts',
        body: 'jejuniis and obsecrationibus are ablative. They name the means of her serving. Allen and Greenough treat that ablative as means. quæ agrees with hæc, Anna, who did not depart from the temple.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And there was Anna, a prophetess, daughter of Phanuel, of the tribe of Asher. Say the line.',
        lines: [
          {
            form: 'Et erat Anna prophetissa, filia Phanuel, de tribu Aser',
            sound: 'et EH-raht AHN-nah proh-feh-TEES-sah, FEE-lee-ah fah-noo-EL, deh TREE-boo AH-ser',
            gloss: 'And there was Anna, a prophetess, daughter of Phanuel, of the tribe of Asher',
          },
        ],
      },
      {
        title: 'The words',
        body: 'processerat is she had advanced. vixerat is she had lived. annis septem is for seven years. a virginitate sua is from her virginity. vidua is a widow.',
        lines: [
          { form: 'hæc processerat in diebus multis', sound: 'hek proh-CHEHS-seh-raht in dee-EH-boos MOOL-tees', gloss: 'she was far advanced in many days', note: 'c before e is ch. æ is eh.' },
          { form: 'et vixerat cum viro suo annis septem', sound: 'et VEEK-seh-raht koom VEE-roh SOO-oh AHN-nees SEP-tem', gloss: 'and she had lived with her husband seven years' },
          { form: 'a virginitate sua', sound: 'ah veer-jee-nee-TAH-teh SOO-ah', gloss: 'from her virginity', note: 'g before i is j.' },
          { form: 'vidua usque ad annos octoginta quatuor', sound: 'VEE-doo-ah OOS-kweh ahd AHN-nohs ok-toh-JEEN-tah KWAH-too-or', gloss: 'a widow up to eighty-four years', note: 'g before i is j.' },
        ],
      },
      {
        title: 'jejuniis',
        body: 'quæ non discedebat de templo is who did not depart from the temple. jejuniis et obsecrationibus are how she served, by fasts and by prayers. nocte ac die is by night and by day.',
        lines: [
          { form: 'quæ non discedebat de templo', sound: 'kweh non dee-sheh-DEH-baht deh TEM-ploh', gloss: 'who did not depart from the temple', note: 'sc before e is sh.' },
          { form: 'jejuniis et obsecrationibus serviens nocte ac die', sound: 'yeh-YOO-nee-ees et ob-seh-krah-tsee-OH-nee-boos SER-vee-ens NOK-teh ahk DEE-eh', gloss: 'serving by fasts and prayers night and day', note: 'ti before o is ts.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And she, coming up at that very hour, gave thanks to the Lord, and spoke of him to all who were waiting for the redemption of Israel.',
        lines: [
          { form: 'ipsa hora superveniens, confitebatur Domino', sound: 'EEP-sah HOH-rah soo-per-VEH-nee-ens, kon-fee-teh-BAH-toor DOH-mee-noh', gloss: 'coming up at that very hour, she gave thanks to the Lord', href: '/lexicon/L0019' },
          { form: 'loquebatur de illo omnibus, qui exspectabant redemptionem Israël', sound: 'loh-kweh-BAH-toor deh EEL-loh OM-nee-boos, kwee eks-spek-TAH-bahnt reh-demp-tsee-OH-nem ees-rah-EL', gloss: 'she spoke of him to all who were waiting for the redemption of Israel', note: 'ti before o is ts.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are jejuniis and obsecrationibus, and what do they mean?', answer: 'Ablative. By fasts and by prayers, the means of her serving.' },
      { prompt: 'What does quæ non discedebat de templo mean?', answer: 'Who did not depart from the temple. quæ is Anna.' },
      { prompt: 'Why is discedebat dee-sheh-DEH-baht?', answer: 'sc before e is sh.' },
    ],
  }
}

function twelveYears(): CourseLesson {
  return {
    slug: 'luke-twelve-years',
    title: 'Twelve years old',
    aim: 'Hear annorum duodecim as genitive: of twelve years.',
    practices: ['annorum duodecim, twelve years old', 'Keep Puer autem'],
    passage: { reference: 'Luke 2:39–42', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'Of twelve years',
        body: 'annorum duodecim is a genitive of description. He had become of twelve years, that is, twelve years old. Allen and Greenough use the genitive of quality for age. plenus sapientia is full of wisdom, and sapientia is ablative with plenus.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And when they had completed everything according to the law of the Lord, they returned into Galilee. Say the line.',
        lines: [
          {
            form: 'Et ut perfecerunt omnia secundum legem Domini, reversi sunt in Galilæam',
            sound: 'et oot per-feh-CHEH-roont OM-nee-ah seh-KOON-doom LEH-jem DOH-mee-nee, reh-VER-see soont in gah-lee-LEH-ahm',
            gloss: 'And when they had completed everything according to the law of the Lord, they returned into Galilee',
            note: 'c before e is ch. g before e is j. æ is eh.',
            href: '/lexicon/L0017',
          },
        ],
      },
      {
        title: 'The words',
        body: 'Puer autem crescebat is and the child kept growing. Keep autem. plenus sapientia is full of wisdom. gratia Dei is the grace of God. ibant is they used to go.',
        lines: [
          { form: 'Puer autem crescebat', sound: 'POO-er OW-tem kreh-SHEH-baht', gloss: 'And the child kept growing', note: 'sc before e is sh.' },
          { form: 'confortabatur plenus sapientia', sound: 'kon-for-tah-BAH-toor PLEH-noos sah-pee-EN-tsee-ah', gloss: 'he was growing strong, full of wisdom', note: 'ti before a is ts.' },
          { form: 'et gratia Dei erat in illo', sound: 'et GRAH-tsee-ah DEH-ee EH-raht in EEL-loh', gloss: 'and the grace of God was upon him', href: '/lexicon/L0003' },
          { form: 'in die solemni Paschæ', sound: 'in DEE-eh soh-LEM-nee PAHS-keh', gloss: 'at the solemn day of the Passover', note: 'æ is eh.' },
        ],
      },
      {
        title: 'annorum duodecim',
        body: 'cum factus esset is when he had become. annorum duodecim does not say twelve with a number alone. The genitive says of twelve years. ascendentibus illis is an ablative absolute: they going up.',
        lines: [
          { form: 'Et cum factus esset annorum duodecim', sound: 'et koom FAHK-toos EHS-set ahn-NOH-room doo-OH-deh-cheem', gloss: 'And when he was twelve years old', note: 'c before i is ch.' },
          { form: 'ascendentibus illis Jerosolymam', sound: 'ah-shen-DEN-tee-boos EEL-lees yeh-roh-SOH-lee-mahm', gloss: 'as they were going up to Jerusalem', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say his age, then the grace that was on him.',
        lines: [
          { form: 'cum factus esset annorum duodecim', sound: 'koom FAHK-toos EHS-set ahn-NOH-room doo-OH-deh-cheem', gloss: 'when he was twelve years old' },
          { form: 'et gratia Dei erat in illo', sound: 'et GRAH-tsee-ah DEH-ee EH-raht in EEL-loh', gloss: 'and the grace of God was upon him', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does annorum duodecim mean, and what case is it?', answer: 'Twelve years old. It is genitive, of twelve years.' },
      { prompt: 'What case is sapientia in plenus sapientia?', answer: 'Ablative. plenus takes the ablative: full of wisdom.' },
      { prompt: 'What does ut perfecerunt mean here?', answer: 'When they had completed. perfecerunt is indicative.' },
    ],
  }
}

function daysCompleted(): CourseLesson {
  return {
    slug: 'luke-days-completed',
    title: 'The days completed',
    aim: 'Hear consummatis diebus as an ablative absolute: the days having been completed.',
    practices: ['consummatis diebus, when the days were completed', 'Keep Existimantes autem'],
    passage: { reference: 'Luke 2:43–47', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'The days completed',
        body: 'consummatis diebus is an ablative absolute. The phrase has its own noun and participle, and it sets the time: the days having been completed. Allen and Greenough treat the ablative absolute as a subordinate clause with no word tying it to the main verb.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And when the days were completed, as they were returning, the boy Jesus stayed behind in Jerusalem. Say the line.',
        lines: [
          {
            form: 'consummatisque diebus, cum redirent, remansit puer Jesus in Jerusalem',
            sound: 'kon-soom-MAH-tees-kweh dee-EH-boos, koom reh-DEE-rent, reh-MAHN-seet POO-er YEH-soos in yeh-roo-SAH-lem',
            gloss: 'and when the days were completed, as they returned, the boy Jesus remained in Jerusalem',
          },
        ],
      },
      {
        title: 'The words',
        body: 'non cognoverunt is they did not know. Existimantes autem is and supposing. Keep autem. illum esse is that he was. in comitatu is in the company. iter diei is a day’s journey.',
        lines: [
          { form: 'et non cognoverunt parentes ejus', sound: 'et non ko-nyoh-VEH-roont pah-REN-tehs EH-yoos', gloss: 'and his parents did not know it', note: 'gn is ny.' },
          { form: 'Existimantes autem illum esse in comitatu', sound: 'eks-ees-tee-MAHN-tehs OW-tem EEL-loom EHS-seh in koh-mee-TAH-too', gloss: 'And supposing him to be in the company' },
          { form: 'venerunt iter diei', sound: 'veh-NEH-roont EE-ter dee-EH-ee', gloss: 'they went a day’s journey' },
          { form: 'requirebant eum inter cognatos et notos', sound: 'reh-kwee-REH-bahnt EH-oom IN-ter ko-NYAH-tohs et NOH-tohs', gloss: 'they looked for him among kinsmen and acquaintances', note: 'gn is ny.' },
        ],
      },
      {
        title: 'consummatis diebus',
        body: 'consummatis matches diebus. Both are ablative. The -que on consummatis is and. The main clause is remansit puer Jesus. The days being over is the setting, not the subject of remansit.',
        lines: [
          { form: 'consummatisque diebus', sound: 'kon-soom-MAH-tees-kweh dee-EH-boos', gloss: 'and the days having been completed', note: 'que on consummatis is and.' },
          { form: 'remansit puer Jesus in Jerusalem', sound: 'reh-MAHN-seet POO-er YEH-soos in yeh-roo-SAH-lem', gloss: 'the boy Jesus remained in Jerusalem' },
        ],
      },
      {
        title: 'Say it again',
        body: 'After three days they found him in the temple, sitting in the midst of the teachers, hearing them and asking them questions. And all who heard him were astonished.',
        lines: [
          { form: 'post triduum invenerunt illum in templo sedentem in medio doctorum', sound: 'post TREE-doo-oom in-veh-NEH-roont EEL-loom in TEM-ploh seh-DEN-tem in MEH-dee-oh dok-TOH-room', gloss: 'after three days they found him in the temple, sitting in the midst of the teachers' },
          { form: 'audientem illos, et interrogantem eos', sound: 'ow-dee-EN-tem EEL-lohs, et in-ter-roh-GAHN-tem EH-ohs', gloss: 'hearing them, and asking them questions' },
          { form: 'Stupebant autem omnes qui eum audiebant', sound: 'STOO-peh-bahnt OW-tem OM-nehs kwee EH-oom ow-dee-EH-bahnt', gloss: 'And all who heard him were astonished' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is consummatis diebus?', answer: 'An ablative absolute: the days having been completed.' },
      { prompt: 'What does Existimantes autem illum esse in comitatu mean?', answer: 'And supposing him to be in the company. illum esse is accusative and infinitive.' },
      { prompt: 'What do sedentem, audientem, and interrogantem agree with?', answer: 'illum, him. They are accusative, the boy they found.' },
    ],
  }
}

function itIsNecessary(): CourseLesson {
  return {
    slug: 'luke-it-is-necessary',
    title: 'It is necessary',
    aim: 'Hear oportet me esse as it is necessary that I be.',
    practices: ['oportet me esse, it is necessary that I be', 'Fili, son, the form of address'],
    passage: { reference: 'Luke 2:48–52', href: luke2 },
    status: 'ready',
    notes: [
      {
        title: 'That I be',
        body: 'oportet takes the infinitive. me is the subject of esse, so me is accusative. Allen and Greenough put the subject of an infinitive in the accusative. in his quæ Patris mei sunt is in the things that are my Father’s. Patris mei is genitive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And seeing him, they were amazed. And his mother said to him: Son, why have you done this to us? Fili is the calling form. Say the line.',
        lines: [
          {
            form: 'Et videntes admirati sunt. Et dixit mater ejus ad illum: Fili, quid fecisti nobis sic?',
            sound: 'et vee-DEN-tehs ahd-mee-RAH-tee soont. et DEEK-seet MAH-ter EH-yoos ahd EEL-loom: FEE-lee, kweed feh-CHEES-tee NOH-bees seek?',
            gloss: 'And seeing him, they were amazed. And his mother said to him: Son, why have you done thus to us?',
            note: 'c before i is ch.',
            href: '/lexicon/L0032',
          },
        ],
      },
      {
        title: 'The words',
        body: 'ecce is behold. dolentes is sorrowing. quærebamus is we were looking. Quid est quod is why is it that. nesciebatis is you did not know. sc before i is sh.',
        lines: [
          { form: 'ecce pater tuus et ego dolentes quærebamus te', sound: 'EHT-cheh PAH-ter TOO-oos et EH-goh doh-LEN-tehs kweh-reh-BAH-moos teh', gloss: 'behold, your father and I, sorrowing, were looking for you', note: 'cc before e is t-ch.', href: '/lexicon/L0031' },
          { form: 'Quid est quod me quærebatis?', sound: 'kweed est kwod meh kweh-reh-BAH-tees?', gloss: 'Why is it that you were looking for me?' },
          { form: 'nesciebatis', sound: 'neh-shee-eh-BAH-tees', gloss: 'you did not know', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'oportet me esse',
        body: 'quia introduces what they did not know. oportet me esse is it is necessary that I be. me is accusative because it is the subject of the infinitive. The place is in his quæ Patris mei sunt, in the things that are my Father’s.',
        lines: [
          {
            form: 'nesciebatis quia in his quæ Patris mei sunt, oportet me esse?',
            sound: 'neh-shee-eh-BAH-tees KWEE-ah in hees kweh PAH-trees MEH-ee soont, oh-POR-tet meh EHS-seh?',
            gloss: 'did you not know that I must be in the things that are my Father’s?',
            href: '/lexicon/L0031',
          },
        ],
      },
      {
        title: 'Say it again',
        body: 'And they did not understand the word. And he went down with them and was subject to them. And Jesus advanced in wisdom, and age, and grace.',
        lines: [
          { form: 'Et ipsi non intellexerunt verbum quod locutus est ad eos', sound: 'et EEP-see non in-tel-lek-SEH-roont VER-boom kwod loh-KOO-toos est ahd EH-ohs', gloss: 'And they did not understand the word which he spoke to them', href: '/lexicon/L0001' },
          { form: 'Et descendit cum eis, et venit Nazareth: et erat subditus illis', sound: 'et deh-SHEN-deet koom EH-ees, et VEH-neet NAH-dzah-ret: et EH-raht SOOB-dee-toos EEL-lees', gloss: 'And he went down with them, and came to Nazareth, and was subject to them', note: 'sc before e is sh.' },
          { form: 'Et Jesus proficiebat sapientia, et ætate, et gratia apud Deum et homines', sound: 'et YEH-soos proh-fee-chee-EH-baht sah-pee-EN-tsee-ah, et eh-TAH-teh, et GRAH-tsee-ah AH-pood DEH-oom et HOH-mee-nehs', gloss: 'And Jesus advanced in wisdom, and age, and grace with God and people', note: 'c before i is ch. æ is eh. ti before a is ts.', href: '/lexicon/L0003' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does oportet me esse mean, and why is it me?', answer: 'It is necessary that I be. me is accusative, the subject of the infinitive esse.' },
      { prompt: 'What does in his quæ Patris mei sunt mean?', answer: 'In the things that are my Father’s. Patris mei is genitive.' },
      { prompt: 'Why is the form Fili, not Filius?', answer: 'She is speaking to him. Fili is the calling form.' },
    ],
  }
}

export const lukeReaderLessons: CourseLesson[] = [
  thingsFulfilled(),
  thatYouMayKnow(),
  aPriestNamed(),
  bothRighteous(),
  theCourse(),
  doNotFear(),
  heWillBeGreat(),
  howShallIKnow(),
  aVision(),
  fullOfGrace(),
  whenSheHadHeard(),
  iDoNotKnow(),
  letItBe(),
  whenSheHeard(),
  twoKindsOfUt(),
  callMeBlessed(),
  mindfulOfMercy(),
  calledJohn(),
  whatHeWanted(),
  heHasVisited(),
  toShowMercy(),
  theChildGrew(),
  theWholeWorld(),
  betrothedToHim(),
  noPlace(),
  doNotFearPlural(),
  ofGoodWill(),
  maryKept(),
  beforeHeWasConceived(),
  wouldNotSeeDeath(),
  nowYouDismiss(),
  aSword(),
  byFasts(),
  twelveYears(),
  daysCompleted(),
  itIsNecessary(),
]
