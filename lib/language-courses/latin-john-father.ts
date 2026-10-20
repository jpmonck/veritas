import type { CourseLesson } from './types'

const john5 = '/word/read?book=John&chapter=5&translation=VUL'

function allJudgment(): CourseLesson {
  return {
    slug: 'all-judgment',
    title: 'All judgment to the Son',
    aim: 'Hear Filio as to the Son, after dedit.',
    practices: ['dedit Filio, he gave to the Son', 'omne judicium, all judgment'],
    passage: { reference: 'John 5:19–23', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'To the Son',
        body: 'Filio is to the Son. dedit Filio is he gave to the Son. The Father has given all judgment to the Son, so that all may honor the Son as they honor the Father.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Son can do nothing of himself, except what he sees the Father doing. Whatever the Father does, the Son also does likewise. Say that.',
        lines: [
          { form: 'non potest Filius a se facere quidquam', sound: 'non POH-test FEE-lee-oos ah seh FAH-cheh-reh KWEED-kwahm', gloss: 'the Son can do nothing of himself', note: 'c before e is ch.', href: '/lexicon/L0032' },
          { form: 'quæcumque enim ille fecerit, hæc et Filius similiter facit', sound: 'kweh-KOOM-kweh EH-neem EEL-leh FEH-cheh-reet, ek et FEE-lee-oos see-MEE-lee-ter FAH-cheet', gloss: 'whatever he does, these the Son also does likewise' },
        ],
      },
      {
        title: 'The words',
        body: 'The Father loves the Son and shows him everything he himself does. As the Father raises the dead and gives life, so the Son also gives life to whom he will.',
        lines: [
          { form: 'Pater enim diligit Filium', sound: 'PAH-ter EH-neem DEE-lee-jeet FEE-lee-oom', gloss: 'For the Father loves the Son', note: 'g before i is j.', href: '/lexicon/L0031' },
          { form: 'majora his demonstrabit ei opera', sound: 'mah-YOH-rah hees deh-mon-STRAH-beet EH-ee OH-peh-rah', gloss: 'he will show him greater works than these' },
          { form: 'Pater suscitat mortuos, et vivificat', sound: 'PAH-ter SOOS-shee-taht MOR-too-ohs, et vee-vee-FEE-kaht', gloss: 'the Father raises the dead, and gives life', note: 'sc before i is sh.' },
          { form: 'quos vult, vivificat', sound: 'kwohs voolt, vee-vee-FEE-kaht', gloss: 'to whom he will, he gives life' },
        ],
      },
      {
        title: 'To the Son',
        body: 'The Father judges no one. He has given all judgment to the Son. Filio is to the Son. judicium is judgment, the object.',
        lines: [
          { form: 'Neque enim Pater judicat quemquam', sound: 'NEH-kweh EH-neem PAH-ter YOO-dee-kaht KWEM-kwahm', gloss: 'For the Father judges no one' },
          { form: 'omne judicium dedit Filio', sound: 'OM-neh yoo-DEE-chee-oom DEH-deet FEE-lee-oh', gloss: 'he has given all judgment to the Son', note: 'c before i is ch, not ts.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The purpose is that all may honor the Son, just as they honor the Father. Whoever does not honor the Son does not honor the Father who sent him.',
        lines: [
          { form: 'ut omnes honorificent Filium', sound: 'oot OM-nehs hoh-noh-REE-fee-chent FEE-lee-oom', gloss: 'that all may honor the Son', note: 'c before e is ch.' },
          { form: 'sicut honorificant Patrem', sound: 'SEE-koot hoh-noh-REE-fee-kahnt PAH-trem', gloss: 'just as they honor the Father', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Filio in dedit Filio?', answer: 'To the Son. He has given all judgment to the Son.' },
      { prompt: 'What does omne judicium dedit Filio mean?', answer: 'He has given all judgment to the Son.' },
      { prompt: 'Why is judicium yoo-DEE-chee-oom, and not a ts sound?', answer: 'c before i is ch. The ts sound is ti before a vowel.' },
    ],
  }
}

function passedIntoLife(): CourseLesson {
  return {
    slug: 'passed-into-life',
    title: 'He has passed into life',
    aim: 'Hear audient as they will hear, and audierint as those who have heard.',
    practices: ['audient, they will hear', 'qui audierint, vivent, those who have heard will live'],
    passage: { reference: 'John 5:24–29', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'Will hear, have heard',
        body: 'audient is they will hear, a future. audierint is they have heard, looking at the hearing as done. vivent is they will live. Whoever hears my word and believes him who sent me has eternal life, and has passed from death into life.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Whoever hears my word and believes him who sent me has eternal life, and does not come into judgment, but has passed from death into life. Say it.',
        lines: [
          { form: 'qui verbum meum audit', sound: 'kwee VER-boom MEH-oom OW-deet', gloss: 'whoever hears my word', href: '/lexicon/L0001' },
          { form: 'et credit ei qui misit me', sound: 'et KREH-deet EH-ee kwee MEE-seet meh', gloss: 'and believes him who sent me' },
          { form: 'transiit a morte in vitam', sound: 'TRAHN-see-eet ah MOR-teh in VEE-tahm', gloss: 'has passed from death into life' },
        ],
      },
      {
        title: 'The words',
        body: 'As the Father has life in himself, so he has given the Son to have life in himself. He has given him authority to execute judgment, because he is the Son of Man.',
        lines: [
          { form: 'habet vitam æternam', sound: 'HAH-bet VEE-tahm eh-TER-nahm', gloss: 'has eternal life', note: 'æ is eh.' },
          { form: 'in judicium non venit', sound: 'in yoo-DEE-chee-oom non VEH-neet', gloss: 'does not come into judgment', note: 'c before i is ch.' },
          { form: 'habere vitam in semetipso', sound: 'hah-BEH-reh VEE-tahm in seh-meh-TEEP-soh', gloss: 'to have life in himself' },
          { form: 'Filius hominis est', sound: 'FEE-lee-oos HOH-mee-nees est', gloss: 'he is the Son of Man', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Those who have heard',
        body: 'The hour is coming, and now is, when the dead will hear the voice of the Son of God. audient is they will hear. qui audierint is those who have heard. vivent is they will live.',
        lines: [
          { form: 'mortui audient vocem Filii Dei', sound: 'MOR-too-ee ow-DEE-ent VOH-chem FEE-lee-ee DEH-ee', gloss: 'the dead will hear the voice of the Son of God', href: '/lexicon/L0020' },
          { form: 'qui audierint, vivent', sound: 'kwee ow-DEE-eh-reent, VEE-vent', gloss: 'those who have heard will live' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Do not marvel at this. Those who have done good will come forth to the resurrection of life, and those who have done evil to the resurrection of judgment.',
        lines: [
          { form: 'qui audierint, vivent', sound: 'kwee ow-DEE-eh-reent, VEE-vent', gloss: 'those who have heard will live' },
          { form: 'procedent qui bona fecerunt, in resurrectionem vitæ', sound: 'proh-CHEH-dent kwee BOH-nah feh-CHEH-roont, in reh-soor-rek-tsee-OH-nem VEE-teh', gloss: 'those who have done good will come forth to the resurrection of life', note: 'c before e is ch. ti before a vowel is ts. æ is eh.' },
          { form: 'qui vero mala egerunt, in resurrectionem judicii', sound: 'kwee VEH-roh MAH-lah eh-JEH-roont, in reh-soor-rek-tsee-OH-nem yoo-DEE-chee-ee', gloss: 'those who have done evil, to the resurrection of judgment', note: 'g before e is j.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between audient and audierint?', answer: 'audient is they will hear. audierint is those who have heard. Then vivent, they will live.' },
      { prompt: 'What does qui audierint, vivent mean?', answer: 'Those who have heard will live.' },
      { prompt: 'What does transiit a morte in vitam mean?', answer: 'Has passed from death into life.' },
    ],
  }
}

function thatYouMayBeSaved(): CourseLesson {
  return {
    slug: 'that-you-may-be-saved',
    title: 'That you may be saved',
    aim: 'Hear salvi sitis as that you may be saved. salvi matches vos.',
    practices: ['ut vos salvi sitis, that you may be saved', 'salvi matches vos'],
    passage: { reference: 'John 5:30–35', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'That you may be saved',
        body: 'salvi matches vos. sitis is you may be. ut vos salvi sitis is that you may be saved. He says these things for that purpose. John was a burning and shining lamp.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I can do nothing of myself. As I hear, I judge, and my judgment is just, because I do not seek my own will. Say that.',
        lines: [
          { form: 'Non possum ego a meipso facere quidquam', sound: 'non POHS-soom EH-goh ah meh-EEP-soh FAH-cheh-reh KWEED-kwahm', gloss: 'I can do nothing of myself', note: 'c before e is ch.' },
          { form: 'judicium meum justum est', sound: 'yoo-DEE-chee-oom MEH-oom YOO-stoom est', gloss: 'my judgment is just', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'If I bear witness about myself, my witness is not true. There is another who bears witness about me. You sent to John, and he bore witness to the truth.',
        lines: [
          { form: 'testimonium meum non est verum', sound: 'teh-stee-MOH-nee-oom MEH-oom non est VEH-room', gloss: 'my witness is not true' },
          { form: 'perhibuit veritati', sound: 'per-hee-BOO-eet veh-ree-TAH-tee', gloss: 'he bore witness to the truth', href: '/lexicon/L0018' },
          { form: 'lucerna ardens et lucens', sound: 'loo-CHER-nah AR-dens et LOO-chens', gloss: 'a burning and shining lamp', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Saved',
        body: 'I do not receive witness from a man. I say these things so that you may be saved. salvi matches vos. Both are masculine plural, the subject form.',
        lines: [
          { form: 'non ab homine testimonium accipio', sound: 'non ahb HOH-mee-neh teh-stee-MOH-nee-oom aht-CHEE-pee-oh', gloss: 'I do not receive witness from a man', note: 'cc before i is t-ch.', href: '/lexicon/L0037' },
          { form: 'ut vos salvi sitis', sound: 'oot vohs SAHL-vee SEE-tees', gloss: 'that you may be saved' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He was a burning and shining lamp, and you were willing to rejoice for an hour in his light.',
        lines: [
          { form: 'hæc dico ut vos salvi sitis', sound: 'ek DEE-koh oot vohs SAHL-vee SEE-tees', gloss: 'I say these things that you may be saved' },
          { form: 'Ille erat lucerna ardens et lucens', sound: 'EEL-leh EH-rat loo-CHER-nah AR-dens et LOO-chens', gloss: 'He was a burning and shining lamp' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut vos salvi sitis mean?', answer: 'That you may be saved.' },
      { prompt: 'Which word does salvi match?', answer: 'vos. You, plural.' },
      { prompt: 'How do you say lucens?', answer: 'LOO-chens. c before e is ch. Shining.' },
    ],
  }
}

function youSearchTheScriptures(): CourseLesson {
  return {
    slug: 'you-search-the-scriptures',
    title: 'You search the Scriptures',
    aim: 'Hear habere after putatis as you think that you have.',
    practices: ['putatis habere, you think that you have', 'habere is to have'],
    passage: { reference: 'John 5:36–40', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'You think that you have',
        body: 'putatis is you think, the main verb. habere is to have. You think that in them you have eternal life. Scrutamini is you search. The same form is also the command, Search. The quia, because you think, reads it as you search.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The works the Father gave him to finish bear witness that the Father sent him. You have never heard the Father’s voice, nor seen his form, and you do not have his word abiding in you. Say the word.',
        lines: [
          { form: 'testimonium perhibent de me, quia Pater misit me', sound: 'teh-stee-MOH-nee-oom per-HEE-bent deh meh, KWEE-ah PAH-ter MEE-seet meh', gloss: 'they bear witness about me, that the Father sent me', href: '/lexicon/L0031' },
          { form: 'verbum ejus non habetis in vobis manens', sound: 'VER-boom EH-yoos non hah-BEH-tees in VOH-bees MAH-nens', gloss: 'you do not have his word abiding in you', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'The words',
        body: 'You do not believe the one he sent. The Scriptures bear witness about him. You are not willing to come to him that you may have life.',
        lines: [
          { form: 'huic vos non creditis', sound: 'HOO-eek vohs non KREH-dee-tees', gloss: 'you do not believe him' },
          { form: 'Scripturas', sound: 'skreep-TOO-rahs', gloss: 'the Scriptures' },
          { form: 'non vultis venire ad me', sound: 'non VOOL-tees veh-NEE-reh ahd meh', gloss: 'you are not willing to come to me' },
          { form: 'ut vitam habeatis', sound: 'oot VEE-tahm hah-BEH-ah-tees', gloss: 'that you may have life' },
        ],
      },
      {
        title: 'To have',
        body: 'putatis is you think. habere is to have, the to-form inside that thought. The life is the object: vitam æternam. in ipsis is in them, the Scriptures.',
        lines: [
          { form: 'Scrutamini Scripturas', sound: 'skroo-TAH-mee-nee skreep-TOO-rahs', gloss: 'You search the Scriptures', note: 'sc before r stays sk.' },
          { form: 'putatis in ipsis vitam æternam habere', sound: 'poo-TAH-tees in EEP-sees VEE-tahm eh-TER-nahm hah-BEH-reh', gloss: 'you think that in them you have eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the search and the life they think they have. The same Scriptures bear witness about him.',
        lines: [
          { form: 'quia vos putatis in ipsis vitam æternam habere', sound: 'KWEE-ah vohs poo-TAH-tees in EEP-sees VEE-tahm eh-TER-nahm hah-BEH-reh', gloss: 'because you think that in them you have eternal life' },
          { form: 'illæ sunt quæ testimonium perhibent de me', sound: 'EEL-leh soont kweh teh-stee-MOH-nee-oom per-HEE-bent deh meh', gloss: 'those are what bear witness about me', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in putatis in ipsis vitam æternam habere?', answer: 'putatis. You think. habere is to have, inside that thought.' },
      { prompt: 'What does putatis habere mean here?', answer: 'You think that you have. Eternal life, in the Scriptures.' },
      { prompt: 'How can Scrutamini be read?', answer: 'You search. The same form is also the command, Search. Because you think, the line reads as you search.' },
    ],
  }
}

function ifYouBelievedMoses(): CourseLesson {
  return {
    slug: 'if-you-believed-moses',
    title: 'If you believed Moses',
    aim: 'Hear crederetis as if you believed, and you would believe.',
    practices: ['si crederetis Moysi, if you believed Moses', 'crederetis et mihi, you would believe me also'],
    passage: { reference: 'John 5:41–47', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'If you believed',
        body: 'crederetis is if you believed, and you would believe. It is a present that is not so. Moysi is to Moses, the form this verb takes, and mihi is to me. He does not receive glory from men. You do not have the love of God in you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I have come in my Father’s name, and you do not receive me. If another comes in his own name, you will receive him. Say that.',
        lines: [
          { form: 'Ego veni in nomine Patris mei, et non accipitis me', sound: 'EH-goh VEH-nee in NOH-mee-neh PAH-trees MEH-ee, et non aht-CHEE-pee-tees meh', gloss: 'I have come in the name of my Father, and you do not receive me', note: 'cc before i is t-ch.', href: '/lexicon/L0031' },
          { form: 'si alius venerit in nomine suo, illum accipietis', sound: 'see AH-lee-oos VEH-neh-reet in NOH-mee-neh SOO-oh, EEL-loom aht-chee-pee-EH-tees', gloss: 'if another comes in his own name, you will receive him' },
        ],
      },
      {
        title: 'The words',
        body: 'I do not receive glory from men. I know you, that you do not have the love of God in you. Do not think that I am going to accuse you before the Father. Moses is the one who accuses you.',
        lines: [
          { form: 'Claritatem ab hominibus non accipio', sound: 'klah-ree-TAH-tem ahb hoh-MEE-nee-boos non aht-CHEE-pee-oh', gloss: 'I do not receive glory from men' },
          { form: 'dilectionem Dei non habetis in vobis', sound: 'dee-lek-tsee-OH-nem DEH-ee non hah-BEH-tees in VOH-bees', gloss: 'you do not have the love of God in you', note: 'ti before a vowel is ts.', href: '/lexicon/L0030' },
          { form: 'gloriam ab invicem accipitis', sound: 'GLOH-ree-ahm ahb IN-vee-chem aht-CHEE-pee-tees', gloss: 'you receive glory from one another', href: '/lexicon/L0034' },
          { form: 'accusaturus sim vos apud Patrem', sound: 'ahk-koo-sah-TOO-roos seem vohs AH-pood PAH-trem', gloss: 'that I am going to accuse you before the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'You would believe',
        body: 'crederetis is the would-form for a present that is not so. If you believed Moses, you would perhaps believe me also. Moysi is to Moses. mihi is to me.',
        lines: [
          { form: 'Si enim crederetis Moysi', sound: 'see EH-neem kreh-deh-REH-tees MOH-ee-see', gloss: 'For if you believed Moses', note: 'Moysi is to Moses, the form credo takes.' },
          { form: 'crederetis forsitan et mihi', sound: 'kreh-deh-REH-tees FOR-see-tahn et MEE-hee', gloss: 'you would perhaps believe me also' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He wrote about me. If you do not believe his writings, how will you believe my words?',
        lines: [
          { form: 'de me enim ille scripsit', sound: 'deh meh EH-neem EEL-leh SKREEP-seet', gloss: 'for he wrote about me' },
          { form: 'Si autem illius litteris non creditis, quomodo verbis meis credetis?', sound: 'see OW-tem EEL-lee-oos LIT-teh-rees non KREH-dee-tees, KWOH-moh-doh VER-bees MEH-ees kreh-DEH-tees', gloss: 'But if you do not believe his writings, how will you believe my words?', href: '/lexicon/L0001' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does crederetis mean in Si enim crederetis Moysi?', answer: 'If you believed. A present that is not so. Then, you would believe me also.' },
      { prompt: 'What form is Moysi here?', answer: 'To Moses. The form credo takes, as mihi is to me.' },
      { prompt: 'How do you say dilectionem?', answer: 'dee-lek-tsee-OH-nem. ti before a vowel is ts. Love.' },
    ],
  }
}

export const fatherLessons: CourseLesson[] = [
  allJudgment(),
  passedIntoLife(),
  thatYouMayBeSaved(),
  youSearchTheScriptures(),
  ifYouBelievedMoses(),
]
