import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function beginningOfTheGospel(): CourseLesson {
  return {
    slug: 'syn-beginning-of-the-gospel',
    title: 'The beginning of the gospel',
    aim: 'Hear the genitive τοῦ εὐαγγελίου as what this beginning belongs to.',
    practices: ['The genitive τοῦ εὐαγγελίου', 'A second genitive, Ἰησοῦ Χριστοῦ'],
    passage: { reference: 'Mark 1:1', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of the gospel',
        body: 'ἀρχή names the beginning. The genitive τοῦ εὐαγγελίου tells what it is the beginning of. Ἰησοῦ Χριστοῦ is a second genitive, and it tells whose gospel this is. The line has no finite verb. The case ending does the work.',
      },
    ],
    steps: [
      {
        title: 'The beginning of the gospel',
        body: 'Read the two words that carry the line. The article τοῦ and the ending -ου mark the genitive.',
        lines: [
          { form: 'Ἀρχὴ τοῦ εὐαγγελίου', sound: 'ar-KHAY too yoo-ang-ghe-LEE-oo', gloss: 'The beginning of the gospel', note: 'Genitive: of the gospel.', href: '/lexicon/G2098' },
        ],
      },
      {
        title: 'Whose gospel',
        body: 'Ἰησοῦ Χριστοῦ is genitive as well. It does not start a new sentence. It names the one whose gospel the book is opening.',
        lines: [
          { form: 'Ἰησοῦ Χριστοῦ', sound: 'ee-ay-SOO khris-TOO', gloss: 'of Jesus Christ', note: 'A second genitive.', href: '/lexicon/G2424' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is εὐαγγελίου, and what does it tell?', answer: 'Genitive. It tells what the beginning is the beginning of: the gospel.' },
      { prompt: 'What does Ἰησοῦ Χριστοῦ add?', answer: 'Whose gospel it is. The name is genitive: of Jesus Christ.' },
    ],
  }
}

function whoWillPrepare(): CourseLesson {
  return {
    slug: 'syn-who-will-prepare',
    title: 'Who will prepare your way',
    aim: 'Keep the verb inside the relative ὃς from becoming the main verb.',
    practices: ['ὃς κατασκευάσει is inside the relative', 'ἀποστέλλω carries the quoted sentence'],
    passage: { reference: 'Mark 1:2–3', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative does not take the sentence',
        body: 'γέγραπται introduces the quotation: it stands written. Inside the quotation, ἀποστέλλω is the verb, I send. κατασκευάσει sits inside ὃς, who will prepare. A verb inside a relative is not the main verb. The participles and commands in the next line belong to the cry, not to ἀποστέλλω.',
      },
    ],
    steps: [
      {
        title: 'As it is written',
        body: 'γέγραπται is perfect: it stands written. That is the verb of the opening clause. The quotation starts at ἰδού.',
        lines: [
          { form: 'Καθὼς γέγραπται ἐν τῷ Ἠσαΐᾳ τῷ προφήτῃ', sound: 'ka-THOCE GHEG-rap-tahee en to ay-sa-EE-a to pro-FAY-tay', gloss: 'As it is written in Isaiah the prophet', note: 'γέγραπται is the verb of this clause.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'I send my messenger',
        body: 'ἀποστέλλω carries the quoted sentence. The clause with ὃς only tells which messenger: the one who will prepare the way. κατασκευάσει is future, and it is not the main verb.',
        lines: [
          { form: 'Ἰδοὺ ἐγὼ ἀποστέλλω τὸν ἄγγελόν μου πρὸ προσώπου σου', sound: 'ee-DOO e-GO a-pos-TEL-lo ton ANG-ghe-lon moo PRO pro-SO-poo soo', gloss: 'Behold, I send my messenger before your face', note: 'ἀποστέλλω is the verb of this sentence.', href: '/lexicon/G649' },
          { form: 'ὃς κατασκευάσει τὴν ὁδόν σου', sound: 'HOS ka-tas-kyoo-A-see tayn ho-DON soo', gloss: 'who will prepare your way', note: 'Inside the relative. Not the main verb.', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ὃς κατασκευάσει, which verb is the main verb of that quoted sentence?', answer: 'ἀποστέλλω, I send. κατασκευάσει is inside the relative ὃς.' },
      { prompt: 'What does γέγραπται do in the opening clause?', answer: 'It is the verb of that clause: it stands written.' },
      { prompt: 'Is κατασκευάσει the main verb?', answer: 'No. It sits inside ὃς.' },
    ],
  }
}

function theOneWhoBaptizes(): CourseLesson {
  return {
    slug: 'syn-the-one-who-baptizes',
    title: 'The one who baptizes',
    aim: 'Hear ὁ βαπτίζων as a participle with the article, a name for the man.',
    practices: ['ὁ βαπτίζων names John', 'ἐγένετο is the main verb'],
    passage: { reference: 'Mark 1:4–6', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Article and participle',
        body: 'A participle with the article can name a person. ὁ βαπτίζων is the one who baptizes. It is not the main verb. In verse 4 the main verb is ἐγένετο, John came. κηρύσσων is a second participle, preaching. It tells what he was doing. It does not take the sentence.',
      },
    ],
    steps: [
      {
        title: 'John came',
        body: 'ἐγένετο is the main verb. The two participles hang on John. One names him. The other tells the work.',
        lines: [
          { form: 'ἐγένετο Ἰωάννης ὁ βαπτίζων ἐν τῇ ἐρήμῳ καὶ κηρύσσων', sound: 'e-GHE-ne-to ee-o-AN-nace ho bap-TEE-dzon en TAY e-RAY-mo kahee kay-ROOS-son', gloss: 'John came, the one baptizing in the wilderness and preaching', note: 'ὁ βαπτίζων is article plus participle. ἐγένετο is the main verb.', href: '/lexicon/G907' },
        ],
      },
      {
        title: 'He was clothed',
        body: 'ἦν is the main verb of this line. ἐνδεδυμένος is a participle: clothed. It describes John. It is not a second main verb.',
        lines: [
          { form: 'καὶ ἦν ὁ Ἰωάννης ἐνδεδυμένος τρίχας καμήλου', sound: 'kahee ayn ho ee-o-AN-nace en-de-doo-ME-nos TREE-khas ka-MAY-loo', gloss: 'And John was clothed with camel’s hair', note: 'ἦν is the main verb.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 4, which verb is the main verb?', answer: 'ἐγένετο. John came.' },
      { prompt: 'What does ὁ βαπτίζων do in the sentence?', answer: 'It names him: the one who baptizes. The article makes the participle a name. It is not the main verb.' },
      { prompt: 'In verse 6, what is ἐνδεδυμένος?', answer: 'A participle, clothed. ἦν is the main verb.' },
    ],
  }
}

function strongerThanI(): CourseLesson {
  return {
    slug: 'syn-stronger-than-i',
    title: 'One stronger than I',
    aim: 'Hear μου after ἰσχυρότερος as a genitive of comparison.',
    practices: ['ἰσχυρότερός μου, stronger than I', 'εἰμί stays inside the relative οὗ'],
    passage: { reference: 'Mark 1:7–8', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Than I',
        body: 'A comparative such as ἰσχυρότερος, stronger, often takes a genitive for the English than. μου is of me, and here it means than I. It is not the subject. ἔρχεται is the main verb of the announcement: he is coming. εἰμί sits inside οὗ, of whom I am not worthy. A verb inside a relative is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'He is coming',
        body: 'The announcement is a present verb, ἔρχεται. The genitive μου belongs with stronger, not with the verb.',
        lines: [
          { form: 'Ἔρχεται ὁ ἰσχυρότερός μου ὀπίσω μου', sound: 'ER-khe-tahee ho is-khoo-RO-te-ros moo o-PEE-so moo', gloss: 'There comes one stronger than I after me', note: 'μου is genitive: than I.', href: '/lexicon/G2478' },
        ],
      },
      {
        title: 'Of whom I am not worthy',
        body: 'οὗ opens a relative clause. εἰμί is inside it. The infinitive λῦσαι tells the act he is not worthy to do. Neither one is the main verb of ἔρχεται.',
        lines: [
          { form: 'οὗ οὐκ εἰμὶ ἱκανὸς κύψας λῦσαι τὸν ἱμάντα τῶν ὑποδημάτων αὐτοῦ', sound: 'hoo ook ee-MEE hee-ka-NOS KOO-psas LOO-sahee ton hee-MAN-ta ton hoo-po-day-MA-ton ow-TOO', gloss: 'of whom I am not worthy, stooping, to untie the strap of his sandals', note: 'εἰμί is inside the relative.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is μου genitive after ἰσχυρότερος?', answer: 'Comparison. Stronger than I. μου is not the subject.' },
      { prompt: 'Which verb carries Ἔρχεται ὁ ἰσχυρότερός μου?', answer: 'ἔρχεται. He is coming.' },
      { prompt: 'Where does εἰμί sit?', answer: 'Inside the relative οὗ. It is not the main verb.' },
    ],
  }
}

function asHeCameUp(): CourseLesson {
  return {
    slug: 'syn-as-he-came-up',
    title: 'As he came up, he saw',
    aim: 'Keep the participle ἀναβαίνων from replacing the main verb εἶδεν.',
    practices: ['ἀναβαίνων sets the time', 'εἶδεν is the main verb'],
    passage: { reference: 'Mark 1:9–11', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle sets the scene',
        body: 'ἀναβαίνων is a participle: coming up. It tells when he saw. The main verb is εἶδεν, he saw. σχιζομένους agrees with the heavens, the thing seen. καταβαῖνον agrees with the Spirit. Those participles describe what he saw. They are not the main verb.',
      },
    ],
    steps: [
      {
        title: 'He saw',
        body: 'The sentence arrives at εἶδεν. Everything before it in the participle is the setting.',
        lines: [
          { form: 'ἀναβαίνων ἐκ τοῦ ὕδατος εἶδεν σχιζομένους τοὺς οὐρανοὺς', sound: 'a-na-BAHEE-non ek too HOO-da-tos EE-den skhee-dzo-ME-nooce tooce oo-ra-NOOCE', gloss: 'coming up out of the water, he saw the heavens being torn open', note: 'εἶδεν is the main verb. ἀναβαίνων is a participle.', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'The Spirit descending',
        body: 'καταβαῖνον is a participle with the Spirit, the second thing he saw. ὡς περιστεράν tells the likeness. The main verb is still εἶδεν.',
        lines: [
          { form: 'τὸ πνεῦμα ὡς περιστερὰν καταβαῖνον εἰς αὐτόν', sound: 'to PNYOO-ma hos pe-ris-te-RAN ka-ta-BAHEE-non ice ow-TON', gloss: 'the Spirit descending on him like a dove', note: 'A participle with τὸ πνεῦμα, not a new main verb.', href: '/lexicon/G4151' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 10, which verb is the main verb?', answer: 'εἶδεν, he saw.' },
      { prompt: 'What does ἀναβαίνων do?', answer: 'It is a participle. It tells the setting: as he was coming up. It is not the main verb.' },
      { prompt: 'What does σχιζομένους agree with?', answer: 'τοὺς οὐρανούς, the heavens. It describes what he saw.' },
    ],
  }
}

function theSpiritDrivesHimOut(): CourseLesson {
  return {
    slug: 'syn-the-spirit-drives-him-out',
    title: 'The Spirit drives him out',
    aim: 'Hear ἐκβάλλει as a present verb in a past story.',
    practices: ['The present ἐκβάλλει in narrative', 'ἦν for the forty days that follow'],
    passage: { reference: 'Mark 1:12–13', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A present in a past scene',
        body: 'ἐκβάλλει is present: he drives out. The story around it is past. Mark uses the present to set the act in front of you. The English of the story is drove him out. In the next verse ἦν is a real past: he was in the wilderness. πειραζόμενος is a participle with that ἦν, being tempted. It is not a second main verb.',
      },
    ],
    steps: [
      {
        title: 'Immediately the Spirit drives him out',
        body: 'The word order puts the Spirit before the verb, and αὐτόν, him, before the verb as well. The ending of ἐκβάλλει still tells you the verb is he drives out. The object is αὐτόν.',
        lines: [
          { form: 'Καὶ εὐθὺς τὸ πνεῦμα αὐτὸν ἐκβάλλει εἰς τὴν ἔρημον', sound: 'kahee yoo-THOOS to PNYOO-ma ow-TON ek-BAL-lee ice tayn E-ray-mon', gloss: 'And immediately the Spirit drives him out into the wilderness', note: 'Present tense. The story’s English is drove him out.', href: '/lexicon/G1544' },
        ],
      },
      {
        title: 'He was there forty days',
        body: 'ἦν returns to a past state. πειραζόμενος adds being tempted. The angels’ verb, διηκόνουν, is the main verb of its own clause: they were ministering to him.',
        lines: [
          { form: 'καὶ ἦν ἐν τῇ ἐρήμῳ τεσσεράκοντα ἡμέρας πειραζόμενος ὑπὸ τοῦ Σατανᾶ', sound: 'kahee ayn en TAY e-RAY-mo tes-se-RA-kon-ta hay-ME-ras pee-ra-DZO-me-nos hoo-PO too sa-ta-NA', gloss: 'And he was in the wilderness forty days, being tempted by Satan', note: 'ἦν is the main verb. πειραζόμενος is a participle.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐκβάλλει, and what is the English of the story?', answer: 'Present: he drives out. The story’s English is drove him out.' },
      { prompt: 'Which word is the object of ἐκβάλλει?', answer: 'αὐτόν, him. It stands before the verb. The ending, not the position, marks the object.' },
      { prompt: 'In verse 13, what is πειραζόμενος?', answer: 'A participle, being tempted. ἦν is the main verb of that clause.' },
    ],
  }
}

function afterJohnWasArrested(): CourseLesson {
  return {
    slug: 'syn-after-john-was-arrested',
    title: 'After John was arrested',
    aim: 'Hear μετὰ τὸ παραδοθῆναι as an infinitive with the article, not the main verb.',
    practices: ['μετὰ τό plus the infinitive', 'πεπλήρωται stays inside ὅτι'],
    passage: { reference: 'Mark 1:14–15', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'After the arrest',
        body: 'τό with an infinitive lets the infinitive act as a noun. μετὰ τὸ παραδοθῆναι is after the handing over, after John was arrested. παραδοθῆναι is not the main verb. ἦλθεν is: Jesus came. In the next verse πεπλήρωται and ἤγγικεν sit inside ὅτι, the content of what he was saying. A verb inside ὅτι is not the main verb of the sentence. λέγων is a participle.',
      },
    ],
    steps: [
      {
        title: 'After John was arrested',
        body: 'The article τό makes the infinitive something μετά can govern. The narrative verb comes later.',
        lines: [
          { form: 'μετὰ δὲ τὸ παραδοθῆναι τὸν Ἰωάννην ἦλθεν ὁ Ἰησοῦς', sound: 'me-TA de to pa-ra-do-THAY-nahee ton ee-o-AN-nayn AYL-then ho ee-ay-SOOS', gloss: 'Now after John was arrested, Jesus came', note: 'ἦλθεν is the main verb. παραδοθῆναι is an infinitive.', href: '/lexicon/G3860' },
        ],
      },
      {
        title: 'Saying that the time is fulfilled',
        body: 'ὅτι introduces what he was saying. The two perfect verbs are inside that clause. The commands μετανοεῖτε and πιστεύετε are the appeal inside the speech. They are not the narrative verb.',
        lines: [
          { form: 'λέγων ὅτι Πεπλήρωται ὁ καιρὸς καὶ ἤγγικεν ἡ βασιλεία τοῦ θεοῦ', sound: 'LE-gon HO-tee pep-LAY-ro-tahee ho kahee-ROS kahee AYNG-ghee-ken hay ba-see-LEE-a too the-OO', gloss: 'saying, The time is fulfilled, and the kingdom of God is at hand', note: 'Both verbs are inside ὅτι.', href: '/lexicon/G3754' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 14?', answer: 'ἦλθεν, Jesus came. παραδοθῆναι is an infinitive.' },
      { prompt: 'Why is παραδοθῆναι not the main verb?', answer: 'It is an infinitive. μετὰ τό makes it after the arrest.' },
      { prompt: 'Where do πεπλήρωται and ἤγγικεν sit?', answer: 'Inside ὅτι. They are not the main verb of the sentence.' },
    ],
  }
}

function theyLeftTheNets(): CourseLesson {
  return {
    slug: 'syn-they-left-the-nets',
    title: 'They left the nets and followed',
    aim: 'Hear the participle ἀφέντες as the act that goes with the main verb ἠκολούθησαν.',
    practices: ['ἀφέντες is a participle', 'ἠκολούθησαν is the main verb'],
    passage: { reference: 'Mark 1:16–18', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Leaving, they followed',
        body: 'ἀφέντες is an aorist participle: having left, they left. The main verb is ἠκολούθησαν, they followed. The participle names the act that goes with the following. It does not finish the sentence. In the line before, εἶδεν is the main verb, he saw, and ἀμφιβάλλοντας is a participle with the brothers, casting a net.',
      },
    ],
    steps: [
      {
        title: 'He saw them casting',
        body: 'εἶδεν is the main verb. ἀμφιβάλλοντας tells what Simon and Andrew were doing. It agrees with them. It is not the main verb. ἦσαν is the verb of the γάρ clause: for they were fishermen.',
        lines: [
          { form: 'εἶδεν Σίμωνα καὶ Ἀνδρέαν τὸν ἀδελφὸν Σίμωνος ἀμφιβάλλοντας ἐν τῇ θαλάσσῃ', sound: 'EE-den SEE-mo-na kahee and-RE-an ton a-del-FON SEE-mo-nos am-fee-BAL-lon-tas en TAY tha-LAS-say', gloss: 'he saw Simon and Andrew the brother of Simon casting a net in the sea', note: 'εἶδεν is the main verb.', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'They followed',
        body: 'εὐθύς, immediately, is Mark’s pace word. The participle comes first, then the main verb.',
        lines: [
          { form: 'καὶ εὐθὺς ἀφέντες τὰ δίκτυα ἠκολούθησαν αὐτῷ', sound: 'kahee yoo-THOOS a-FEN-tes ta DIK-too-a ay-ko-LOO-thay-san ow-TO', gloss: 'And immediately they left their nets and followed him', note: 'ἠκολούθησαν is the main verb. ἀφέντες is a participle.', href: '/lexicon/G190' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 18, which verb is the main verb?', answer: 'ἠκολούθησαν, they followed.' },
      { prompt: 'What is ἀφέντες?', answer: 'An aorist participle: they left the nets. It does not replace the main verb.' },
      { prompt: 'In verse 16, where does ἦσαν sit?', answer: 'In the γάρ clause: for they were fishermen. εἶδεν is the main verb of he saw.' },
    ],
  }
}

function heWasTeaching(): CourseLesson {
  return {
    slug: 'syn-he-was-teaching',
    title: 'He was teaching them',
    aim: 'Hear ἦν διδάσκων as one idea: he was teaching.',
    practices: ['ἦν with a participle', 'ἔχων is a second participle, with ὡς'],
    passage: { reference: 'Mark 1:21–22', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Was teaching',
        body: 'ἦν plus a present participle can say an ongoing past. ἦν διδάσκων is he was teaching. The participle does not start a new sentence. It completes ἦν. ἔχων is another participle, with ὡς: as one who has authority. The main verb of that explanation is ἦν.',
      },
    ],
    steps: [
      {
        title: 'They were astonished',
        body: 'ἐξεπλήσσοντο is the main verb of the first clause: they were astonished. The γάρ clause gives the reason.',
        lines: [
          { form: 'καὶ ἐξεπλήσσοντο ἐπὶ τῇ διδαχῇ αὐτοῦ', sound: 'kahee e-xep-LAYS-son-to e-PEE TAY dee-da-KHAY ow-TOO', gloss: 'And they were astonished at his teaching', href: '/lexicon/G1605' },
        ],
      },
      {
        title: 'For he was teaching them',
        body: 'Read ἦν and διδάσκων together. ὡς ἐξουσίαν ἔχων is the manner: as one having authority. The scribes are the contrast, joined by καί.',
        lines: [
          { form: 'ἦν γὰρ διδάσκων αὐτοὺς ὡς ἐξουσίαν ἔχων καὶ οὐχ ὡς οἱ γραμματεῖς', sound: 'ayn gar dee-DAS-kon ow-TOOCE hos e-xoo-SEE-an E-khon kahee ookh hos hoy gram-ma-TICE', gloss: 'for he was teaching them as one who had authority, and not as the scribes', note: 'ἦν διδάσκων is he was teaching.', href: '/lexicon/G1321' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἦν διδάσκων mean as one idea?', answer: 'He was teaching. The participle completes ἦν.' },
      { prompt: 'Is διδάσκων a separate main verb?', answer: 'No. It belongs with ἦν.' },
      { prompt: 'What is ἔχων?', answer: 'A participle: having authority. It is the manner, with ὡς.' },
    ],
  }
}

function whenEveningHadCome(): CourseLesson {
  return {
    slug: 'syn-when-evening-had-come',
    title: 'When evening had come',
    aim: 'Hear Ὀψίας γενομένης as a genitive absolute, with its own subject.',
    practices: ['A genitive participle with a genitive subject', 'ᾔδεισαν stays inside ὅτι'],
    passage: { reference: 'Mark 1:32–34', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A small clause in the genitive',
        body: 'Ὀψίας γενομένης has its subject in the genitive, evening, and its participle in the genitive, having come. That pair is a genitive absolute. It sets the time. It is not the main verb. The main verb is ἔφερον, they brought. Later, ᾔδεισαν sits inside ὅτι. Here ὅτι means because: he would not let the demons speak, because they knew him. A verb inside ὅτι is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'When evening had come',
        body: 'The genitive pair comes first. Then the time clause with ὅτε repeats the same moment. The sentence arrives at ἔφερον.',
        lines: [
          { form: 'Ὀψίας δὲ γενομένης, ὅτε ἔδυ ὁ ἥλιος, ἔφερον πρὸς αὐτὸν', sound: 'o-PSEE-as de ghe-no-ME-nays HO-te E-doo ho HAY-lee-os E-fe-ron PROS ow-TON', gloss: 'That evening, when the sun had set, they brought to him', note: 'ἔφερον is the main verb. The genitive pair is not.', href: '/lexicon/G5342' },
        ],
      },
      {
        title: 'Because they knew him',
        body: 'ἤφιεν is the main verb of this clause: he would not permit. λαλεῖν is an infinitive, to speak. ᾔδεισαν is inside ὅτι.',
        lines: [
          { form: 'καὶ οὐκ ἤφιεν λαλεῖν τὰ δαιμόνια, ὅτι ᾔδεισαν αὐτόν', sound: 'kahee ook AY-fee-en la-LIN ta dahee-MO-nee-a HO-tee AY-dee-san ow-TON', gloss: 'and he would not permit the demons to speak, because they knew him', note: 'ᾔδεισαν is inside ὅτι.', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of γενομένης?', answer: 'ὀψίας, evening. Both are genitive. This is a genitive absolute.' },
      { prompt: 'Which verb is the main verb of verse 32?', answer: 'ἔφερον, they brought.' },
      { prompt: 'Why is ᾔδεισαν not the main verb?', answer: 'It sits inside ὅτι, because they knew him. ἤφιεν is the main verb of that clause.' },
    ],
  }
}

function soThatIMayPreach(): CourseLesson {
  return {
    slug: 'syn-so-that-i-may-preach',
    title: 'So that I may preach',
    aim: 'Hear ἵνα κηρύξω as purpose: in order that I may preach.',
    practices: ['ἵνα with a subjunctive for purpose', 'ἄγωμεν is the main verb'],
    passage: { reference: 'Mark 1:38–39', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that',
        body: 'ἵνα is purpose when it means in order that. ἄγωμεν is the main verb: let us go. κηρύξω sits inside ἵνα, so that I may preach there also. It is not the main verb. ἐξῆλθον is the verb of the γάρ clause, for that is why I came out. It is not the verb of the ἵνα.',
      },
    ],
    steps: [
      {
        title: 'Let us go',
        body: 'The hortatory subjunctive ἄγωμεν carries the appeal. The ἵνα clause tells the purpose of the going.',
        lines: [
          { form: 'Ἄγωμεν ἀλλαχοῦ εἰς τὰς ἐχομένας κωμοπόλεις, ἵνα καὶ ἐκεῖ κηρύξω', sound: 'A-go-men al-la-KHOO ice tas e-kho-ME-nas ko-mo-PO-lis HEE-na kahee e-KEE kay-ROO-xo', gloss: 'Let us go on to the next towns, so that I may preach there also', note: 'Purpose. κηρύξω is inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'For that is why I came out',
        body: 'γάρ gives the reason in its own clause. ἐξῆλθον is the verb of that reason. It does not pull κηρύξω out of the ἵνα.',
        lines: [
          { form: 'εἰς τοῦτο γὰρ ἐξῆλθον', sound: 'ice TOO-to gar e-XAYL-thon', gloss: 'for that is why I came out', note: 'The verb of the γάρ clause.', href: '/lexicon/G1831' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα κηρύξω express?', answer: 'Purpose: in order that I may preach there also.' },
      { prompt: 'Which verb is the main verb of the appeal?', answer: 'ἄγωμεν, let us go. κηρύξω is inside ἵνα.' },
      { prompt: 'Where does ἐξῆλθον sit?', answer: 'In the γάρ clause. It is not the verb of the ἵνα.' },
    ],
  }
}

function ifYouWill(): CourseLesson {
  return {
    slug: 'syn-if-you-will',
    title: 'If you will',
    aim: 'Hear θέλῃς inside ἐάν as the if-clause, and δύνασαι as the main verb.',
    practices: ['ἐάν with the subjunctive', 'δύνασαι is not inside ἐάν'],
    passage: { reference: 'Mark 1:40–42', href: read('Mark', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'If you will, you can',
        body: 'ἐάν introduces a condition. θέλῃς is subjunctive inside it: if you are willing. A verb inside ἐάν is not the main verb. δύνασαι is the main verb of what the man says: you can. καθαρίσαι is an infinitive, to make clean. ὅτι only introduces his words. The narrative verb ἔρχεται is present in a past scene: a leper comes to him.',
      },
    ],
    steps: [
      {
        title: 'A leper comes',
        body: 'ἔρχεται is present. The story’s English is came. The participles παρακαλῶν and λέγων tell how he comes. They are not the main verb.',
        lines: [
          { form: 'Καὶ ἔρχεται πρὸς αὐτὸν λεπρὸς παρακαλῶν αὐτὸν', sound: 'kahee ER-khe-tahee PROS ow-TON lep-ROS pa-ra-ka-LON ow-TON', gloss: 'And a leper came to him, imploring him', note: 'ἔρχεται is present. The story’s English is came.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'If you will, you can',
        body: 'Find the if, then the main verb. The infinitive tells what he can do.',
        lines: [
          { form: 'Ἐὰν θέλῃς δύνασαί με καθαρίσαι', sound: 'e-AN THE-lace DOO-na-sahee me ka-tha-REE-sahee', gloss: 'If you will, you can make me clean', note: 'θέλῃς is inside ἐάν. δύνασαι is the main verb.', href: '/lexicon/G1437' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is inside ἐάν?', answer: 'θέλῃς, if you are willing. It is not the main verb.' },
      { prompt: 'Which verb is the main verb of the man’s words?', answer: 'δύνασαι, you can. καθαρίσαι is an infinitive.' },
      { prompt: 'What tense is ἔρχεται, and what is the story’s English?', answer: 'Present. The story’s English is came.' },
    ],
  }
}

function soThatYouMayKnow(): CourseLesson {
  return {
    slug: 'syn-so-that-you-may-know',
    title: 'So that you may know',
    aim: 'Hear ἵνα δὲ εἰδῆτε as purpose, and keep ἔχει inside ὅτι.',
    practices: ['ἵνα as in order that you may know', 'The sentence breaks off, and λέγει resumes the story'],
    passage: { reference: 'Mark 2:10–12', href: read('Mark', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'An unfinished purpose',
        body: 'ἵνα here means in order that. εἰδῆτε sits inside it: so that you may know. ἔχει sits inside ὅτι: that the Son of Man has authority. Neither verb is free to be the main verb. Mark does not finish the purpose sentence. He turns, and λέγει τῷ παραλυτικῷ picks the story up. λέγει is not inside the ἵνα or the ὅτι.',
      },
    ],
    steps: [
      {
        title: 'So that you may know',
        body: 'Read the ἵνα and stop before the dash. The authority line is what they are to know, and it is inside ὅτι.',
        lines: [
          { form: 'ἵνα δὲ εἰδῆτε ὅτι ἐξουσίαν ἔχει ὁ υἱὸς τοῦ ἀνθρώπου', sound: 'HEE-na de ee-DAY-te HO-tee e-xoo-SEE-an E-khee ho hwee-OS too anth-RO-poo', gloss: 'But that you may know that the Son of Man has authority', note: 'Purpose. εἰδῆτε is inside ἵνα. ἔχει is inside ὅτι.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'He says to the paralytic',
        body: 'The dash in the text marks the break. λέγει is present. The story’s English is he said. The command that follows is a new address.',
        lines: [
          { form: 'λέγει τῷ παραλυτικῷ', sound: 'LE-ghee to pa-ra-loo-tee-KO', gloss: 'he said to the paralytic', note: 'Not inside ἵνα or ὅτι.', href: '/lexicon/G3004' },
          { form: 'Σοὶ λέγω, ἔγειρε ἆρον τὸν κράβαττόν σου καὶ ὕπαγε εἰς τὸν οἶκόν σου', sound: 'soy LE-go E-ghee-re A-ron ton KRA-bat-ton soo kahee HOO-pa-ghe ice ton OY-kon soo', gloss: 'I say to you, rise, pick up your bed, and go home', note: 'Commands. λέγω is the verb of the address.', href: '/lexicon/G3004' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα δὲ εἰδῆτε express?', answer: 'Purpose: in order that you may know.' },
      { prompt: 'Where does ἔχει sit?', answer: 'Inside ὅτι. It is not the main verb.' },
      { prompt: 'What does Mark do after the purpose clause?', answer: 'He breaks off and λέγει to the paralytic. λέγει is not inside the ἵνα.' },
    ],
  }
}

function thoseWhoAreWell(): CourseLesson {
  return {
    slug: 'syn-those-who-are-well',
    title: 'Those who are well',
    aim: 'Hear οἱ ἰσχύοντες as a participle with the article, the subject of ἔχουσιν.',
    practices: ['Article plus participle as a name for a group', 'The verbs of the saying sit inside ὅτι'],
    passage: { reference: 'Mark 2:16–17', href: read('Mark', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The ones who are strong',
        body: 'οἱ ἰσχύοντες is article plus participle: those who are well. οἱ κακῶς ἔχοντες is the same shape: those who are sick. They are subjects, not main verbs. ἔχουσιν is the main verb of the statement: they have no need. That whole statement sits inside ὅτι, the content of what Jesus says. The narrative verb is λέγει.',
      },
    ],
    steps: [
      {
        title: 'He says to them',
        body: 'λέγει is present. The story’s English is he said. ὅτι opens the saying. ἀκούσας is a participle: when he heard.',
        lines: [
          { form: 'καὶ ἀκούσας ὁ Ἰησοῦς λέγει αὐτοῖς', sound: 'kahee a-KOO-sas ho ee-ay-SOOS LE-ghee ow-TOICE', gloss: 'And when Jesus heard it, he said to them', note: 'λέγει is the narrative verb. ἀκούσας is a participle.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Those who are well have no need',
        body: 'Find the subjects first. They are participles with the article. Then read the verb that they govern.',
        lines: [
          { form: 'Οὐ χρείαν ἔχουσιν οἱ ἰσχύοντες ἰατροῦ ἀλλ’ οἱ κακῶς ἔχοντες', sound: 'oo KHREE-an E-khoo-sin hoy is-KHOO-on-tes ee-at-ROO all hoy ka-KOCE E-khon-tes', gloss: 'Those who are well have no need of a physician, but those who are sick', note: 'ἔχουσιν is the verb. The participles are the subjects. ἰατροῦ is genitive: of a physician.', href: '/lexicon/G2480' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is οἱ ἰσχύοντες?', answer: 'Article plus participle: those who are well. It is the subject, not the main verb.' },
      { prompt: 'Which verb do those subjects govern?', answer: 'ἔχουσιν, they have. That statement is inside ὅτι.' },
      { prompt: 'What case is ἰατροῦ?', answer: 'Genitive: need of a physician.' },
    ],
  }
}

function whatIsNotLawful(): CourseLesson {
  return {
    slug: 'syn-what-is-not-lawful',
    title: 'What is not lawful',
    aim: 'Keep ἔξεστιν inside the relative ὃ.',
    practices: ['ὃ οὐκ ἔξεστιν is a relative clause', 'ποιοῦσιν is the main verb of the question'],
    passage: { reference: 'Mark 2:23–24', href: read('Mark', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative limits what they are doing',
        body: 'The question is τί ποιοῦσιν, what are they doing? ποιοῦσιν is the main verb. ὃ οὐκ ἔξεστιν is a relative clause on that what: which is not lawful. ἔξεστιν sits inside ὃ. A verb inside a relative is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Look, why are they doing',
        body: 'ἴδε calls for attention. The question itself is τί ποιοῦσιν. τοῖς σάββασιν is dative: on the Sabbath.',
        lines: [
          { form: 'Ἴδε τί ποιοῦσιν τοῖς σάββασιν ὃ οὐκ ἔξεστιν', sound: 'EE-de TEE poy-OO-sin TOICE SAB-ba-sin ho ook E-xes-tin', gloss: 'Look, why are they doing what is not lawful on the Sabbath', note: 'ποιοῦσιν is the main verb. ἔξεστιν is inside ὃ.', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the question?', answer: 'ποιοῦσιν, they are doing.' },
      { prompt: 'Why is ἔξεστιν not the main verb?', answer: 'It sits inside the relative ὃ, what is not lawful.' },
    ],
  }
}

function lordOfTheSabbath(): CourseLesson {
  return {
    slug: 'syn-lord-of-the-sabbath',
    title: 'Lord of the Sabbath',
    aim: 'Let the article, not the word order, show that the Son of Man is the subject.',
    practices: ['κύριος has no article, so it is the predicate', 'ὁ υἱός has the article, so it is the subject'],
    passage: { reference: 'Mark 2:27–28', href: read('Mark', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Word order is a hint',
        body: 'κύριός ἐστιν ὁ υἱὸς τοῦ ἀνθρώπου puts lord first. The article decides the subject. ὁ υἱός has the article, so the Son of Man is the subject. κύριος has none, so it tells what he is: lord. τοῦ σαββάτου is genitive, of the Sabbath. ὥστε introduces the result of the saying. ἐστιν is the main verb.',
      },
    ],
    steps: [
      {
        title: 'The Sabbath was made for man',
        body: 'ἐγένετο is the main verb. διά with the accusative is for. The second half denies the reverse.',
        lines: [
          { form: 'Τὸ σάββατον διὰ τὸν ἄνθρωπον ἐγένετο καὶ οὐχ ὁ ἄνθρωπος διὰ τὸ σάββατον', sound: 'to SAB-ba-ton dee-A ton ANTH-ro-pon e-GHE-ne-to kahee ookh ho ANTH-ro-pos dee-A to SAB-ba-ton', gloss: 'The Sabbath was made for man, not man for the Sabbath', note: 'ἐγένετο is the main verb.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'So the Son of Man is lord',
        body: 'Read the article before you decide the subject. Lord stands first and is still the predicate.',
        lines: [
          { form: 'ὥστε κύριός ἐστιν ὁ υἱὸς τοῦ ἀνθρώπου καὶ τοῦ σαββάτου', sound: 'HOS-te KOO-ree-os ES-tin ho hwee-OS too anth-RO-poo kahee too sab-BA-too', gloss: 'so the Son of Man is lord even of the Sabbath', note: 'ὁ υἱός is the subject. κύριος is the predicate. τοῦ σαββάτου is genitive.', href: '/lexicon/G2962' },
        ],
      },
    ],
    checks: [
      { prompt: 'In κύριός ἐστιν ὁ υἱός, which noun is the subject?', answer: 'ὁ υἱὸς τοῦ ἀνθρώπου. It has the article. κύριος tells what he is.' },
      { prompt: 'Does standing first make κύριος the subject?', answer: 'No. The article on ὁ υἱός marks the subject.' },
      { prompt: 'What case is τοῦ σαββάτου?', answer: 'Genitive: of the Sabbath.' },
    ],
  }
}

function inOrderToAccuse(): CourseLesson {
  return {
    slug: 'syn-in-order-to-accuse',
    title: 'In order to accuse him',
    aim: 'Hear ἵνα κατηγορήσωσιν as purpose: in order that they might accuse him.',
    practices: ['ἵνα as in order that', 'παρετήρουν is the main verb'],
    passage: { reference: 'Mark 3:1–2', href: read('Mark', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'They watched, so that they might accuse',
        body: 'παρετήρουν is the main verb: they were watching him. ἵνα κατηγορήσωσιν means in order that they might accuse him. The subjunctive sits inside ἵνα, so it is not the main verb. θεραπεύσει sits inside εἰ, whether he would heal him. That verb is not the main verb either.',
      },
    ],
    steps: [
      {
        title: 'They watched him',
        body: 'The imperfect παρετήρουν is a past ongoing watch. The εἰ clause is the question in their watching.',
        lines: [
          { form: 'καὶ παρετήρουν αὐτὸν εἰ τοῖς σάββασιν θεραπεύσει αὐτόν, ἵνα κατηγορήσωσιν αὐτοῦ', sound: 'kahee pa-re-TAY-roon ow-TON ee TOICE SAB-ba-sin the-ra-PYOO-see ow-TON HEE-na ka-tay-go-RAY-so-sin ow-TOO', gloss: 'And they watched him, to see whether he would heal him on the Sabbath, so that they might accuse him', note: 'Purpose. κατηγορήσωσιν is inside ἵνα. παρετήρουν is the main verb.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα κατηγορήσωσιν express?', answer: 'Purpose: in order that they might accuse him.' },
      { prompt: 'Which verb is the main verb?', answer: 'παρετήρουν, they were watching.' },
      { prompt: 'Where does θεραπεύσει sit?', answer: 'Inside εἰ, whether he would heal. It is not the main verb.' },
    ],
  }
}

function thatTheyMightBeWithHim(): CourseLesson {
  return {
    slug: 'syn-that-they-might-be-with-him',
    title: 'That they might be with him',
    aim: 'Hear both ἵνα clauses as purpose after ἐποίησεν.',
    practices: ['ἵνα ὦσιν, so that they might be with him', 'ἵνα ἀποστέλλῃ, so that he might send them'],
    passage: { reference: 'Mark 3:13–15', href: read('Mark', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'He appointed them for a purpose',
        body: 'ἐποίησεν is the main verb: he appointed twelve. The two ἵνα clauses tell the purpose: so that they might be with him, and so that he might send them to preach. ὦσιν and ἀποστέλλῃ sit inside ἵνα. They are not the main verb. κηρύσσειν and ἔχειν are infinitives, not main verbs. In the line before, ἤθελεν sits inside the relative οὕς, those whom he wanted.',
      },
    ],
    steps: [
      {
        title: 'He appointed twelve',
        body: 'The purpose is doubled, and both halves use ἵνα. The infinitive κηρύσσειν tells what the sending is for, still without becoming the main verb.',
        lines: [
          { form: 'καὶ ἐποίησεν δώδεκα, οὓς καὶ ἀποστόλους ὠνόμασεν, ἵνα ὦσιν μετ’ αὐτοῦ καὶ ἵνα ἀποστέλλῃ αὐτοὺς κηρύσσειν', sound: 'kahee e-POY-ay-sen DO-de-ka hoos kahee a-po-STO-loos o-NO-ma-sen HEE-na O-sin met ow-TOO kahee HEE-na a-pos-TEL-lay ow-TOOCE kay-ROOS-sin', gloss: 'And he appointed twelve, whom he also named apostles, so that they might be with him and so that he might send them out to preach', note: 'Both ἵνα clauses are purpose. ἐποίησεν is the main verb.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'Whom he wanted',
        body: 'The relative comes first in the scene. Its verb stays inside the relative.',
        lines: [
          { form: 'καὶ προσκαλεῖται οὓς ἤθελεν αὐτός', sound: 'kahee pros-ka-LEE-tahee HOOS AY-the-len ow-TOS', gloss: 'and called to him those whom he desired', note: 'ἤθελεν is inside οὕς. προσκαλεῖται is present. The story’s English is called.', href: '/lexicon/G4341' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two ἵνα clauses express?', answer: 'Purpose: so that they might be with him, and so that he might send them.' },
      { prompt: 'Which verb is the main verb of he appointed twelve?', answer: 'ἐποίησεν. ὦσιν and ἀποστέλλῃ are inside ἵνα.' },
      { prompt: 'Where does ἤθελεν sit?', answer: 'Inside the relative οὕς. It is not the main verb.' },
    ],
  }
}

function ifAKingdomIsDivided(): CourseLesson {
  return {
    slug: 'syn-if-a-kingdom-is-divided',
    title: 'If a kingdom is divided',
    aim: 'Hear μερισθῇ inside ἐάν, and δύναται as the main verb.',
    practices: ['ἐάν with the subjunctive', 'The main verb is in the then-clause'],
    passage: { reference: 'Mark 3:24–26', href: read('Mark', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The if is not the main verb',
        body: 'ἐὰν μερισθῇ is if it is divided. μερισθῇ is subjunctive inside ἐάν, so it is not the main verb. δύναται, or δυνήσεται, is the main verb: it cannot stand. Verse 26 changes the shape to εἰ with the indicative ἀνέστη, if Satan has risen up. That verb is inside εἰ. The main verb of that sentence is still δύναται.',
      },
    ],
    steps: [
      {
        title: 'If a kingdom is divided',
        body: 'The subjunctive marks the if. The present δύναται is what follows.',
        lines: [
          { form: 'καὶ ἐὰν βασιλεία ἐφ’ ἑαυτὴν μερισθῇ, οὐ δύναται σταθῆναι ἡ βασιλεία ἐκείνη', sound: 'kahee e-AN ba-see-LEE-a ef he-ow-TAYN me-ris-THAY oo DOO-na-tahee sta-THAY-nahee hay ba-see-LEE-a e-KEE-nay', gloss: 'If a kingdom is divided against itself, that kingdom cannot stand', note: 'μερισθῇ is inside ἐάν. δύναται is the main verb.', href: '/lexicon/G1437' },
        ],
      },
      {
        title: 'If Satan has risen up',
        body: 'εἰ with an indicative is a different if. The verb inside εἰ is still not the main verb of the sentence.',
        lines: [
          { form: 'καὶ εἰ ὁ Σατανᾶς ἀνέστη ἐφ’ ἑαυτὸν καὶ ἐμερίσθη, οὐ δύναται στῆναι', sound: 'kahee ee ho sa-ta-NAS a-NES-tay ef he-ow-TON kahee e-me-RIS-thay oo DOO-na-tahee STAY-nahee', gloss: 'And if Satan has risen up against himself and is divided, he cannot stand', note: 'ἀνέστη is inside εἰ. δύναται is the main verb.', href: '/lexicon/G1487' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 24, which verb is the main verb?', answer: 'δύναται, it cannot stand. μερισθῇ is inside ἐάν.' },
      { prompt: 'What mood is μερισθῇ, and why?', answer: 'Subjunctive, because it stands in the ἐάν clause.' },
      { prompt: 'In verse 26, where does ἀνέστη sit?', answer: 'Inside εἰ. The main verb is δύναται.' },
    ],
  }
}

function whoeverDoesTheWill(): CourseLesson {
  return {
    slug: 'syn-whoever-does-the-will',
    title: 'Whoever does the will of God',
    aim: 'Keep ποιήσῃ inside ὃς ἄν, and hear ἐστίν as the main verb.',
    practices: ['A relative clause of whoever', 'οὗτος resumes the person, and ἐστίν is the verb'],
    passage: { reference: 'Mark 3:33–35', href: read('Mark', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Whoever, this one is',
        body: 'ὃς ἂν ποιήσῃ is whoever does. ποιήσῃ is subjunctive inside the relative. A verb inside a relative is not the main verb. οὗτος points back to that person, and ἐστίν is the main verb: this one is my brother and sister and mother. The question in verse 33 has its own verb, ἐστιν, who is my mother?',
      },
    ],
    steps: [
      {
        title: 'Who is my mother?',
        body: 'The question is a full clause. τίς is the predicate question. ἡ μήτηρ is the subject, with the article.',
        lines: [
          { form: 'Τίς ἐστιν ἡ μήτηρ μου καὶ οἱ ἀδελφοί μου', sound: 'TIS ES-tin hay MAY-tayr moo kahee hoy a-del-FOY moo', gloss: 'Who are my mother and my brothers?', note: 'ἐστιν is the verb of the question.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Whoever does the will of God',
        body: 'The relative names the person. The main clause starts at οὗτος.',
        lines: [
          { form: 'ὃς γὰρ ἂν ποιήσῃ τὸ θέλημα τοῦ θεοῦ, οὗτος ἀδελφός μου καὶ ἀδελφὴ καὶ μήτηρ ἐστίν', sound: 'HOS gar an poy-AY-say to THE-lay-ma too the-OO HOO-tos a-del-FOS moo kahee a-del-FAY kahee MAY-tayr es-TIN', gloss: 'For whoever does the will of God, he is my brother and sister and mother', note: 'ποιήσῃ is inside the relative. ἐστίν is the main verb.', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 35?', answer: 'ἐστίν. This one is my brother and sister and mother.' },
      { prompt: 'Why is ποιήσῃ not the main verb?', answer: 'It sits inside ὃς ἄν, whoever does.' },
      { prompt: 'What does οὗτος do?', answer: 'It points back to the person the relative named, and it is the subject of ἐστίν.' },
    ],
  }
}

function soThatTheyMaySee(): CourseLesson {
  return {
    slug: 'syn-so-that-they-may-see',
    title: 'So that they may see',
    aim: 'Hear the ἵνα of verse 12 as so that, and keep its verbs off the main verb.',
    practices: ['ἵνα as so that', 'γίνεται is the main verb of that clause'],
    passage: { reference: 'Mark 4:11–12', href: read('Mark', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'So that they may see and not perceive',
        body: 'To those outside, everything happens in parables. γίνεται is the main verb of that clause. ἵνα βλέποντες βλέπωσιν καὶ μὴ ἴδωσιν means so that, seeing, they may see and not perceive. The verbs inside ἵνα are not the main verb. μήποτε ἐπιστρέψωσιν is a further clause, lest they should turn. It is not the main verb either. The earlier clause has its own verb, δέδοται: to you the secret has been given.',
      },
    ],
    steps: [
      {
        title: 'To you it has been given',
        body: 'δέδοται is the main verb of the first saying. ὑμῖν, to you, stands first. The secret is the subject.',
        lines: [
          { form: 'Ὑμῖν τὸ μυστήριον δέδοται τῆς βασιλείας τοῦ θεοῦ', sound: 'hoo-MIN to moos-TAY-ree-on DE-do-tahee tays ba-see-LEE-as too the-OO', gloss: 'To you has been given the secret of the kingdom of God', note: 'δέδοται is the main verb.', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'So that they may not perceive',
        body: 'The ἵνα quotes the purpose in Isaiah’s line. Quote the forms as they stand: βλέπωσιν and ἀκούωσιν.',
        lines: [
          { form: 'ἐκείνοις δὲ τοῖς ἔξω ἐν παραβολαῖς τὰ πάντα γίνεται, ἵνα βλέποντες βλέπωσιν καὶ μὴ ἴδωσιν', sound: 'e-KEE-noice de TOICE E-xo en pa-ra-bo-LAHEECE ta PAN-ta GHEE-ne-tahee HEE-na BLE-pon-tes BLE-po-sin kahee may EE-do-sin', gloss: 'but for those outside everything is in parables, so that they may indeed see but not perceive', note: 'γίνεται is the main verb. ἴδωσιν is inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does this ἵνα express?', answer: 'So that: in order that they may see and not perceive.' },
      { prompt: 'Which verb is the main verb of the clause about those outside?', answer: 'γίνεται. Everything happens in parables.' },
      { prompt: 'Why is ἴδωσιν not the main verb?', answer: 'It sits inside ἵνα.' },
    ],
  }
}

function whoThenIsThis(): CourseLesson {
  return {
    slug: 'syn-who-then-is-this',
    title: 'Who then is this',
    aim: 'Hear ὅτι in the disciples’ question as that, and keep ὑπακούει inside it.',
    practices: ['ὅτι as that, not because', 'ἐστιν is the main verb'],
    passage: { reference: 'Mark 4:39–41', href: read('Mark', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'That even the wind obeys',
        body: 'Τίς ἄρα οὗτός ἐστιν asks who this is. ἐστιν is the main verb. ὅτι καὶ ὁ ἄνεμος καὶ ἡ θάλασσα ὑπακούει αὐτῷ means that even the wind and the sea obey him. This ὅτι is that, the content of the wonder, not because. ὑπακούει sits inside ὅτι, so it is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'He rebuked the wind',
        body: 'ἐπετίμησεν is the main verb. διεγερθείς is a participle: he woke and rebuked. The commands to the sea are σιώπα and πεφίμωσο.',
        lines: [
          { form: 'καὶ διεγερθεὶς ἐπετίμησεν τῷ ἀνέμῳ καὶ εἶπεν τῇ θαλάσσῃ· Σιώπα, πεφίμωσο', sound: 'kahee dee-e-gher-THICE e-pe-TEE-may-sen to a-NE-mo kahee EE-pen TAY tha-LAS-say see-O-pa pe-FEE-mo-so', gloss: 'And he awoke and rebuked the wind and said to the sea, Peace, be still', note: 'ἐπετίμησεν is the main verb. διεγερθείς is a participle.', href: '/lexicon/G2008' },
        ],
      },
      {
        title: 'Who then is this',
        body: 'The question’s verb is ἐστιν. The ὅτι clause tells what makes them ask. It does not supply a new main verb.',
        lines: [
          { form: 'Τίς ἄρα οὗτός ἐστιν ὅτι καὶ ὁ ἄνεμος καὶ ἡ θάλασσα ὑπακούει αὐτῷ', sound: 'TIS A-ra HOO-tos ES-tin HO-tee kahee ho A-ne-mos kahee hay THA-las-sa hoo-pa-KOO-ee ow-TO', gloss: 'Who then is this, that even the wind and the sea obey him?', note: 'ἐστιν is the main verb. ὑπακούει is inside ὅτι.', href: '/lexicon/G3754' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the disciples’ question, which verb is the main verb?', answer: 'ἐστιν, who is this.' },
      { prompt: 'What does ὅτι mean here?', answer: 'That, not because: that even the wind and the sea obey him.' },
      { prompt: 'Why is ὑπακούει not the main verb?', answer: 'It sits inside ὅτι.' },
    ],
  }
}

function thatYouLayYourHands(): CourseLesson {
  return {
    slug: 'syn-that-you-lay-your-hands',
    title: 'That you lay your hands on her',
    aim: 'Hear the first ἵνα as the content of the plea, and the second as purpose.',
    practices: ['ἵνα ἐπιθῇς gives what he asks', 'ἵνα σωθῇ means in order that she may be saved'],
    passage: { reference: 'Mark 5:22–24', href: read('Mark', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Not every ἵνα is purpose',
        body: 'παρακαλεῖ is the main verb: he implores him. The first ἵνα, ἵνα ἐλθὼν ἐπιθῇς, gives the content of the plea: that you come and lay your hands on her. It does not mean he implored in order that. The second ἵνα, ἵνα σωθῇ καὶ ζήσῃ, does mean in order that she may be saved and live. ἐπιθῇς, σωθῇ, and ζήσῃ are all inside ἵνα. None of them is the main verb. ἔχει, she is at the point of death, sits inside ὅτι, the words he speaks.',
      },
    ],
    steps: [
      {
        title: 'He implores him',
        body: 'παρακαλεῖ and ἔρχεται are present. The story’s English is past. λέγων ὅτι introduces the speech.',
        lines: [
          { form: 'καὶ παρακαλεῖ αὐτὸν πολλὰ λέγων ὅτι Τὸ θυγάτριόν μου ἐσχάτως ἔχει', sound: 'kahee pa-ra-ka-LEE ow-TON pol-LA LE-gon HO-tee to thoo-GAT-ree-on moo es-KHA-toce E-khee', gloss: 'and implored him earnestly, saying, My little daughter is at the point of death', note: 'παρακαλεῖ is the main verb. ἔχει is inside ὅτι.', href: '/lexicon/G3870' },
        ],
      },
      {
        title: 'Two uses of ἵνα',
        body: 'Read the first ἵνα as the thing he asks. Read the second as the purpose of the laying on of hands.',
        lines: [
          { form: 'ἵνα ἐλθὼν ἐπιθῇς τὰς χεῖρας αὐτῇ ἵνα σωθῇ καὶ ζήσῃ', sound: 'HEE-na el-THON e-pee-THACE tas KHEE-ras ow-TAY HEE-na so-THAY kahee DZAY-say', gloss: 'Come and lay your hands on her, so that she may be made well and live', note: 'The first ἵνα is the content of the plea. The second is purpose.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'παρακαλεῖ, he implores. The ἵνα verbs are not.' },
      { prompt: 'What does the first ἵνα express?', answer: 'The content of the plea: that you lay your hands on her. Not the purpose of the imploring.' },
      { prompt: 'What does ἵνα σωθῇ express?', answer: 'Purpose: in order that she may be saved and live.' },
    ],
  }
}

function whoTouchedMe(): CourseLesson {
  return {
    slug: 'syn-who-touched-me',
    title: 'Who touched me',
    aim: 'Hear the genitive after ἥψατο as the person and the thing touched.',
    practices: ['ἅπτομαι takes a genitive', 'τίς is the subject, and ἥψατο is the main verb'],
    passage: { reference: 'Mark 5:30–34', href: read('Mark', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Touched takes the genitive',
        body: 'ἥψατο does not take an accusative for the person touched. μου is genitive: who touched me. τῶν ἱματίων is genitive as well: of my garments. τίς is the subject. ἥψατο is the main verb. In the answer, ἡ πίστις σου σέσωκέν σε, your faith has made you well. There σου is genitive with faith, of you, and σε is the accusative object of the verb.',
      },
    ],
    steps: [
      {
        title: 'Who touched my garments',
        body: 'The genitives are the object of touch. The participle ἐπιγνούς tells that he knew. ἔλεγεν is the narrative verb of he was saying.',
        lines: [
          { form: 'Τίς μου ἥψατο τῶν ἱματίων', sound: 'TIS moo HAY-psa-to ton hee-ma-TEE-on', gloss: 'Who touched my garments?', note: 'μου and τῶν ἱματίων are genitive with ἥψατο.', href: '/lexicon/G680' },
        ],
      },
      {
        title: 'Your faith has made you well',
        body: 'Here the object σε is accusative, because σῴζω takes an accusative. σου stays genitive with πίστις.',
        lines: [
          { form: 'Θυγάτηρ, ἡ πίστις σου σέσωκέν σε', sound: 'thoo-GA-tayr hay PIS-tis soo SE-so-ken se', gloss: 'Daughter, your faith has made you well', note: 'σου is genitive with faith. σε is the object.', href: '/lexicon/G4982' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is μου genitive in τίς μου ἥψατο?', answer: 'ἥψατο takes a genitive for the one who is touched.' },
      { prompt: 'Which word is the subject of ἥψατο?', answer: 'τίς, who.' },
      { prompt: 'In σέσωκέν σε, what case is σε?', answer: 'Accusative. It is the object. σου with πίστις is a different genitive: your faith.' },
    ],
  }
}

function heChargedThem(): CourseLesson {
  return {
    slug: 'syn-he-charged-them',
    title: 'He charged them to take nothing',
    aim: 'Hear ἵνα after a command or a proclamation as the content, not the purpose.',
    practices: ['παρήγγειλεν ἵνα, he charged that', 'ἐκήρυξαν ἵνα, they proclaimed that'],
    passage: { reference: 'Mark 6:7–12', href: read('Mark', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The content of the order',
        body: 'ἵνα is purpose only when it means in order that. After παρήγγειλεν, he charged, ἵνα μηδὲν αἴρωσιν gives what he charged: that they take nothing. After ἐκήρυξαν, they proclaimed, ἵνα μετανοῶσιν gives what they proclaimed: that people should repent. αἴρωσιν and μετανοῶσιν sit inside ἵνα. The main verbs are παρήγγειλεν and ἐκήρυξαν.',
      },
    ],
    steps: [
      {
        title: 'He charged them',
        body: 'The ἵνα does not tell why he gave the charge. It tells the charge itself.',
        lines: [
          { form: 'καὶ παρήγγειλεν αὐτοῖς ἵνα μηδὲν αἴρωσιν εἰς ὁδὸν εἰ μὴ ῥάβδον μόνον', sound: 'kahee pa-RAYNG-ghee-len ow-TOICE HEE-na may-DEN AHEE-ro-sin ice ho-DON ee may HRAB-don MO-non', gloss: 'And he charged them to take nothing for their journey except a staff', note: 'Content of the charge. αἴρωσιν is inside ἵνα.', href: '/lexicon/G3853' },
        ],
      },
      {
        title: 'They proclaimed that people should repent',
        body: 'The same shape follows the preaching. The ἵνα is what was preached.',
        lines: [
          { form: 'Καὶ ἐξελθόντες ἐκήρυξαν ἵνα μετανοῶσιν', sound: 'kahee e-xel-THON-tes e-KAY-roo-xan HEE-na me-ta-no-O-sin', gloss: 'So they went out and proclaimed that people should repent', note: 'Content. μετανοῶσιν is inside ἵνα. ἐκήρυξαν is the main verb.', href: '/lexicon/G2784' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 8, what does ἵνα αἴρωσιν express?', answer: 'The content of the charge: that they take nothing. Not the purpose of the charging.' },
      { prompt: 'Which verb is the main verb of verse 8?', answer: 'παρήγγειλεν. αἴρωσιν is inside ἵνα.' },
      { prompt: 'In verse 12, what does ἵνα μετανοῶσιν express?', answer: 'The content of the proclamation: that people should repent. ἐκήρυξαν is the main verb.' },
    ],
  }
}

function sendThemAway(): CourseLesson {
  return {
    slug: 'syn-send-them-away',
    title: 'Send them away to buy',
    aim: 'Hear ἵνα ἀγοράσωσιν as purpose: send them away in order that they may buy.',
    practices: ['ἵνα as in order that after a command', 'ἀπόλυσον is the main verb'],
    passage: { reference: 'Mark 6:34–36', href: read('Mark', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'This ἵνα is purpose',
        body: 'ἀπόλυσον is the imperative, the main verb: send them away. ἵνα ἀγοράσωσιν means in order that they may buy themselves something to eat. ἀγοράσωσιν sits inside ἵνα, so it is not the main verb. ἀπελθόντες is a participle inside that purpose: going away. In verse 34, ἦσαν sits inside ὅτι, because they were like sheep. ἐσπλαγχνίσθη is the main verb of that clause.',
      },
    ],
    steps: [
      {
        title: 'Because they were like sheep',
        body: 'ὅτι here is because. The verb inside it is not the main verb of he had compassion.',
        lines: [
          { form: 'καὶ ἐσπλαγχνίσθη ἐπ’ αὐτοὺς ὅτι ἦσαν ὡς πρόβατα μὴ ἔχοντα ποιμένα', sound: 'kahee esp-langkh-NIS-thay ep ow-TOOCE HO-tee AY-san hos PRO-ba-ta may E-khon-ta poy-ME-na', gloss: 'and he had compassion on them, because they were like sheep without a shepherd', note: 'ἦσαν is inside ὅτι.', href: '/lexicon/G4697' },
        ],
      },
      {
        title: 'So that they may buy',
        body: 'The command is the main verb. The ἵνα tells the purpose of sending them.',
        lines: [
          { form: 'ἀπόλυσον αὐτούς, ἵνα ἀπελθόντες εἰς τοὺς κύκλῳ ἀγροὺς καὶ κώμας ἀγοράσωσιν ἑαυτοῖς τί φάγωσιν', sound: 'a-PO-loo-son ow-TOOS HEE-na a-pel-THON-tes ice tooce KOOK-lo ag-ROOCE kahee KO-mas a-go-RA-so-sin he-ow-TOICE TEE FA-go-sin', gloss: 'Send them away to go into the surrounding countryside and villages and buy themselves something to eat', note: 'Purpose. ἀγοράσωσιν is inside ἵνα. ἀπόλυσον is the main verb.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα ἀγοράσωσιν express?', answer: 'Purpose: in order that they may buy.' },
      { prompt: 'Which verb is the main verb of that request?', answer: 'ἀπόλυσον, send them away.' },
      { prompt: 'In verse 34, where does ἦσαν sit?', answer: 'Inside ὅτι, because they were like sheep. It is not the main verb.' },
    ],
  }
}

function nothingOutside(): CourseLesson {
  return {
    slug: 'syn-nothing-outside',
    title: 'Nothing outside a person',
    aim: 'Keep δύναται inside the relative ὃ.',
    practices: ['ὃ δύναται κοινῶσαι is a relative clause', 'ἐστιν is the main verb'],
    passage: { reference: 'Mark 7:14–15', href: read('Mark', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'What is able to defile',
        body: 'οὐδέν ἐστιν is the main clause: nothing is outside a person. ἐστιν is the main verb. ὃ δύναται κοινῶσαι αὐτόν is a relative: which is able to defile him. δύναται sits inside ὃ. A verb inside a relative is not the main verb. κοινῶσαι is an infinitive with δύναται.',
      },
    ],
    steps: [
      {
        title: 'Hear me',
        body: 'The two imperatives call the crowd. The saying follows.',
        lines: [
          { form: 'Ἀκούσατέ μου πάντες καὶ σύνετε', sound: 'a-KOO-sa-te moo PAN-tes kahee SOO-ne-te', gloss: 'Hear me, all of you, and understand', note: 'Two commands.', href: '/lexicon/G191' },
        ],
      },
      {
        title: 'There is nothing outside',
        body: 'The relative narrows the nothing. Its verb stays inside the relative.',
        lines: [
          { form: 'οὐδέν ἐστιν ἔξωθεν τοῦ ἀνθρώπου εἰσπορευόμενον εἰς αὐτὸν ὃ δύναται κοινῶσαι αὐτόν', sound: 'oo-DEN ES-tin E-xo-then too anth-RO-poo is-po-ryoo-O-me-non ice ow-TON ho DOO-na-tahee koy-NO-sahee ow-TON', gloss: 'There is nothing outside a person that by going into him can defile him', note: 'ἐστιν is the main verb. δύναται is inside ὃ.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the saying?', answer: 'ἐστιν. Nothing is outside a person.' },
      { prompt: 'Why is δύναται not the main verb?', answer: 'It sits inside the relative ὃ.' },
      { prompt: 'What is κοινῶσαι?', answer: 'An infinitive with δύναται: to defile. It is not the main verb.' },
    ],
  }
}

function tellNoOne(): CourseLesson {
  return {
    slug: 'syn-tell-no-one',
    title: 'Tell no one',
    aim: 'Hear ἵνα μηδενὶ λέγωσιν as the content of the charge, not its purpose.',
    practices: ['ἐπετίμησεν ἵνα, he charged that', 'λέγωσιν is inside ἵνα'],
    passage: { reference: 'Mark 8:29–30', href: read('Mark', 8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'What he charged',
        body: 'Peter’s confession is its own sentence: σὺ εἶ ὁ Χριστός. εἶ is the verb. Then ἐπετίμησεν is the main verb of the warning. ἵνα μηδενὶ λέγωσιν gives the content of the charge: that they tell no one about him. It does not mean he rebuked them in order that. λέγωσιν sits inside ἵνα.',
      },
    ],
    steps: [
      {
        title: 'You are the Christ',
        body: 'σύ is the subject. ὁ Χριστός, with the article, tells who he is. εἶ is the verb of this sentence.',
        lines: [
          { form: 'Σὺ εἶ ὁ Χριστός', sound: 'soo ee ho khris-TOS', gloss: 'You are the Christ', note: 'εἶ is the verb.', href: '/lexicon/G5547' },
        ],
      },
      {
        title: 'He charged them',
        body: 'The ἵνα is what they are charged to do. The main verb is the charging.',
        lines: [
          { form: 'καὶ ἐπετίμησεν αὐτοῖς ἵνα μηδενὶ λέγωσιν περὶ αὐτοῦ', sound: 'kahee e-pe-TEE-may-sen ow-TOICE HEE-na may-de-NEE LE-go-sin pe-REE ow-TOO', gloss: 'And he strictly charged them to tell no one about him', note: 'Content of the charge. λέγωσιν is inside ἵνα.', href: '/lexicon/G2008' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα λέγωσιν express?', answer: 'The content of the charge: that they tell no one. Not the purpose of the rebuke.' },
      { prompt: 'Which verb is the main verb of verse 30?', answer: 'ἐπετίμησεν. λέγωσιν is inside ἵνα.' },
      { prompt: 'In Σὺ εἶ ὁ Χριστός, which word is the subject?', answer: 'σύ. ὁ Χριστός tells who he is.' },
    ],
  }
}

function theSonOfManMust(): CourseLesson {
  return {
    slug: 'syn-the-son-of-man-must',
    title: 'The Son of Man must suffer',
    aim: 'Hear the infinitives with δεῖ, and keep δεῖ itself inside ὅτι.',
    practices: ['δεῖ plus an infinitive', 'ἤρξατο is the narrative main verb'],
    passage: { reference: 'Mark 8:31', href: read('Mark', 8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Must, and then the infinitive',
        body: 'ἤρξατο is the main verb: he began to teach them. ὅτι introduces what he taught. δεῖ sits inside that ὅτι: that the Son of Man must suffer. A verb inside ὅτι is not the main verb. παθεῖν, ἀποδοκιμασθῆναι, ἀποκτανθῆναι, and ἀναστῆναι are infinitives with δεῖ. An infinitive is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'He began to teach them that',
        body: 'The narrative verb is ἤρξατο. The content of the teaching starts at ὅτι.',
        lines: [
          { form: 'Καὶ ἤρξατο διδάσκειν αὐτοὺς ὅτι δεῖ τὸν υἱὸν τοῦ ἀνθρώπου πολλὰ παθεῖν', sound: 'kahee AYR-xa-to dee-DAS-kin ow-TOOCE HO-tee DEE ton hwee-ON too anth-RO-poo pol-LA pa-THIN', gloss: 'And he began to teach them that the Son of Man must suffer many things', note: 'ἤρξατο is the main verb. δεῖ is inside ὅτι. παθεῖν is an infinitive.', href: '/lexicon/G1163' },
        ],
      },
      {
        title: 'And be killed, and rise',
        body: 'Each infinitive continues δεῖ. None of them becomes the main verb.',
        lines: [
          { form: 'καὶ ἀποδοκιμασθῆναι ὑπὸ τῶν πρεσβυτέρων καὶ τῶν ἀρχιερέων καὶ τῶν γραμματέων καὶ ἀποκτανθῆναι καὶ μετὰ τρεῖς ἡμέρας ἀναστῆναι', sound: 'kahee a-po-do-kee-mas-THAY-nahee hoo-PO ton pres-boo-TE-ron kahee ton ar-khee-e-RE-on kahee ton gram-ma-TE-on kahee a-pok-tan-THAY-nahee kahee me-TA TRICE hay-ME-ras a-nas-TAY-nahee', gloss: 'and be rejected by the elders and the chief priests and the scribes and be killed, and after three days rise', note: 'Infinitives with δεῖ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'ἤρξατο, he began.' },
      { prompt: 'Where does δεῖ sit?', answer: 'Inside ὅτι. It is not the main verb.' },
      { prompt: 'What is παθεῖν?', answer: 'An infinitive with δεῖ: to suffer. It is not the main verb.' },
    ],
  }
}

function itIsGoodThatWeAreHere(): CourseLesson {
  return {
    slug: 'syn-it-is-good-to-be-here',
    title: 'It is good for us to be here',
    aim: 'Hear εἶναι as an infinitive, the thing that is good, not the main verb.',
    practices: ['καλόν ἐστιν ἡμᾶς εἶναι', 'The accusative ἡμᾶς is the subject of the infinitive'],
    passage: { reference: 'Mark 9:5–7', href: read('Mark', 9) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The infinitive is the subject of good',
        body: 'ἐστιν is the main verb: it is good. εἶναι is the infinitive: to be here. That infinitive is what is good. It is not the main verb. ἡμᾶς is accusative, the subject of the infinitive: for us to be here. ποιήσωμεν is a separate hortatory command: let us make. In the voice from the cloud, οὗτός ἐστιν is a new sentence, and ἐστιν is its verb.',
      },
    ],
    steps: [
      {
        title: 'It is good',
        body: 'The infinitive phrase is the thing called good. The main verb is short.',
        lines: [
          { form: 'καλόν ἐστιν ἡμᾶς ὧδε εἶναι', sound: 'ka-LON ES-tin hay-MAS HO-de EE-nahee', gloss: 'It is good that we are here', note: 'ἐστιν is the main verb. εἶναι is an infinitive. ἡμᾶς is its subject.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'This is my beloved Son',
        body: 'A new sentence. The demonstrative is the subject. The command ἀκούετε is separate.',
        lines: [
          { form: 'Οὗτός ἐστιν ὁ υἱός μου ὁ ἀγαπητός, ἀκούετε αὐτοῦ', sound: 'HOO-tos ES-tin ho hwee-OS moo ho a-ga-pay-TOS a-KOO-e-te ow-TOO', gloss: 'This is my beloved Son; listen to him', note: 'ἐστιν is the verb of this sentence.', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of it is good?', answer: 'ἐστιν. εἶναι is an infinitive.' },
      { prompt: 'What case is ἡμᾶς, and why?', answer: 'Accusative. It is the subject of the infinitive εἶναι.' },
      { prompt: 'In the voice from the cloud, which word is the subject?', answer: 'οὗτος. This one is my beloved Son.' },
    ],
  }
}

function whatMustIDo(): CourseLesson {
  return {
    slug: 'syn-what-must-i-do',
    title: 'What must I do to inherit',
    aim: 'Hear ἵνα κληρονομήσω as purpose: in order that I may inherit.',
    practices: ['The question’s verb is ποιήσω', 'κληρονομήσω stays inside ἵνα'],
    passage: { reference: 'Mark 10:17', href: read('Mark', 10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that I may inherit',
        body: 'τί ποιήσω is what shall I do. ποιήσω is a deliberative subjunctive, and it is the main verb of the question. ἵνα ζωὴν αἰώνιον κληρονομήσω means in order that I may inherit eternal life. κληρονομήσω sits inside ἵνα, so it is not the main verb. The genitive absolute at the head of the verse, ἐκπορευομένου αὐτοῦ, sets the scene. It is not the main verb either.',
      },
    ],
    steps: [
      {
        title: 'What shall I do',
        body: 'The purpose hangs on the question. Eternal life is the object of the inheriting, inside the ἵνα.',
        lines: [
          { form: 'τί ποιήσω ἵνα ζωὴν αἰώνιον κληρονομήσω', sound: 'TEE poy-AY-so HEE-na dzo-AYN ahee-O-nee-on klay-ro-no-MAY-so', gloss: 'What must I do to inherit eternal life?', note: 'Purpose. ποιήσω is the main verb. κληρονομήσω is inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα κληρονομήσω express?', answer: 'Purpose: in order that I may inherit eternal life.' },
      { prompt: 'Which verb is the main verb of the question?', answer: 'ποιήσω, what shall I do.' },
      { prompt: 'Is the genitive ἐκπορευομένου αὐτοῦ the main verb?', answer: 'No. It is a genitive absolute at the head of the verse. The question’s verb is ποιήσω.' },
    ],
  }
}

function heWouldNotAllow(): CourseLesson {
  return {
    slug: 'syn-he-would-not-allow',
    title: 'He would not allow anyone to carry',
    aim: 'Hear ἵνα after ἤφιεν as the content of what he would not allow.',
    practices: ['οὐκ ἤφιεν ἵνα, he would not allow that', 'διενέγκῃ is inside ἵνα'],
    passage: { reference: 'Mark 11:15–16', href: read('Mark', 11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Allow that, not in order that',
        body: 'ἤφιεν is the main verb: he would not permit. ἵνα τις διενέγκῃ gives the content of the refusal: that anyone should carry a vessel through the temple. It does not mean he refused in order that. διενέγκῃ sits inside ἵνα. In the verse before, ἤρξατο is the main verb of he began to drive out, and τοὺς πωλοῦντας is a participle with the article: those who were selling.',
      },
    ],
    steps: [
      {
        title: 'Those who were selling',
        body: 'The article and the participle name the people. ἤρξατο is the main verb.',
        lines: [
          { form: 'ἤρξατο ἐκβάλλειν τοὺς πωλοῦντας καὶ τοὺς ἀγοράζοντας ἐν τῷ ἱερῷ', sound: 'AYR-xa-to ek-BAL-lin tooce po-LOON-tas kahee tooce a-go-RA-dzon-tas en to hee-e-RO', gloss: 'he began to drive out those who sold and those who bought in the temple', note: 'τοὺς πωλοῦντας is article plus participle.', href: '/lexicon/G4453' },
        ],
      },
      {
        title: 'He would not allow',
        body: 'The ἵνα tells what was not allowed. The main verb is the imperfect ἤφιεν.',
        lines: [
          { form: 'καὶ οὐκ ἤφιεν ἵνα τις διενέγκῃ σκεῦος διὰ τοῦ ἱεροῦ', sound: 'kahee ook AY-fee-en HEE-na tis dee-e-NENG-kay SKYOO-os dee-A too hee-e-ROO', gloss: 'and he would not allow anyone to carry anything through the temple', note: 'Content. διενέγκῃ is inside ἵνα.', href: '/lexicon/G863' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα διενέγκῃ express?', answer: 'The content of what he would not allow. Not the purpose of the refusing.' },
      { prompt: 'Which verb is the main verb of verse 16?', answer: 'ἤφιεν. διενέγκῃ is inside ἵνα.' },
      { prompt: 'What is τοὺς πωλοῦντας?', answer: 'Article plus participle: those who were selling. It is the object of ἐκβάλλειν, not the main verb.' },
    ],
  }
}

function ifWeSayFromHeaven(): CourseLesson {
  return {
    slug: 'syn-if-we-say-from-heaven',
    title: 'If we say, From heaven',
    aim: 'Hear εἴπωμεν inside ἐάν, and ἐρεῖ as the main verb of the then-clause.',
    practices: ['ἐάν with the subjunctive', 'The main verb is ἐρεῖ, he will say'],
    passage: { reference: 'Mark 11:31', href: read('Mark', 11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'If we say, he will say',
        body: 'ἐὰν εἴπωμεν is if we say. εἴπωμεν is subjunctive inside ἐάν, so it is not the main verb. ἐρεῖ is the main verb of the then-clause: he will say. The question διὰ τί οὐκ ἐπιστεύσατε is what he will say. ἐπιστεύσατε sits inside that question, not in the ἐάν.',
      },
    ],
    steps: [
      {
        title: 'If we say',
        body: 'The condition comes first. The future ἐρεῖ is what they fear will follow.',
        lines: [
          { form: 'ἐὰν εἴπωμεν· Ἐξ οὐρανοῦ, ἐρεῖ· Διὰ τί οὖν οὐκ ἐπιστεύσατε αὐτῷ', sound: 'e-AN EE-po-men ex oo-ra-NOO e-REE dee-A TEE oon ook e-pis-TYOO-sa-te ow-TO', gloss: 'If we say, From heaven, he will say, Why then did you not believe him?', note: 'εἴπωμεν is inside ἐάν. ἐρεῖ is the main verb.', href: '/lexicon/G1437' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is inside ἐάν?', answer: 'εἴπωμεν, if we say. It is not the main verb.' },
      { prompt: 'Which verb is the main verb of the then-clause?', answer: 'ἐρεῖ, he will say.' },
      { prompt: 'Where does ἐπιστεύσατε sit?', answer: 'Inside the question that ἐρεῖ introduces. It is not the verb of the ἐάν.' },
    ],
  }
}

function greaterThanThese(): CourseLesson {
  return {
    slug: 'syn-greater-than-these',
    title: 'Greater than these',
    aim: 'Hear τούτων after μείζων as a genitive of comparison.',
    practices: ['μείζων τούτων, greater than these', 'ἔστιν is the main verb'],
    passage: { reference: 'Mark 12:30–31', href: read('Mark', 12) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Than these',
        body: 'μείζων is a comparative, greater. τούτων is genitive: than these. The genitive is the comparison, not the subject. ἄλλη ἐντολή is the subject: another commandment. ἔστιν is the main verb. There is no other commandment greater than these. The futures ἀγαπήσεις in the two commands are the verbs of those quoted commands.',
      },
    ],
    steps: [
      {
        title: 'You shall love',
        body: 'ἀγαπήσεις is future, and it carries the command. The genitives τῆς καρδίας and the rest tell the measure: from the whole of each.',
        lines: [
          { form: 'καὶ ἀγαπήσεις κύριον τὸν θεόν σου ἐξ ὅλης τῆς καρδίας σου', sound: 'kahee a-ga-PAY-sice KOO-ree-on ton the-ON soo ex HO-lace tays kar-DEE-as soo', gloss: 'And you shall love the Lord your God with all your heart', note: 'ἀγαπήσεις is the verb of the command.', href: '/lexicon/G25' },
        ],
      },
      {
        title: 'No other commandment is greater',
        body: 'The comparative stands first. The genitive τούτων is than these. The subject comes later.',
        lines: [
          { form: 'μείζων τούτων ἄλλη ἐντολὴ οὐκ ἔστιν', sound: 'MEE-dzon TOO-ton AL-lay en-to-LAY ook ES-tin', gloss: 'There is no other commandment greater than these', note: 'τούτων is genitive: than these. ἔστιν is the main verb.', href: '/lexicon/G3187' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is τούτων genitive?', answer: 'Comparison. Greater than these. It is not the subject.' },
      { prompt: 'Which word is the subject of ἔστιν?', answer: 'ἄλλη ἐντολή, another commandment.' },
      { prompt: 'Which verb carries ἀγαπήσεις κύριον?', answer: 'ἀγαπήσεις. It is the verb of the command.' },
    ],
  }
}

function theOneWhoEndures(): CourseLesson {
  return {
    slug: 'syn-the-one-who-endures',
    title: 'The one who endures',
    aim: 'Hear ὁ ὑπομείνας as a participle with the article, the one who endures.',
    practices: ['Article plus participle as the subject', 'σωθήσεται is the main verb'],
    passage: { reference: 'Mark 13:13', href: read('Mark', 13) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The one who endures to the end',
        body: 'ὁ ὑπομείνας is article plus participle: the one who has endured. It names the person. It is not the main verb. οὗτος picks that person up again, and σωθήσεται is the main verb: this one will be saved. The first clause of the verse has its own verb, ἔσεσθε: you will be hated.',
      },
    ],
    steps: [
      {
        title: 'You will be hated',
        body: 'ἔσεσθε is the main verb of the warning. διὰ τὸ ὄνομά μου is for my name’s sake.',
        lines: [
          { form: 'καὶ ἔσεσθε μισούμενοι ὑπὸ πάντων διὰ τὸ ὄνομά μου', sound: 'kahee E-ses-the mee-SOO-me-noy hoo-PO PAN-ton dee-A to O-no-ma moo', gloss: 'And you will be hated by all for my name’s sake', note: 'ἔσεσθε is the main verb. μισούμενοι is a participle with it.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The one who endures',
        body: 'The participle with the article is the person. The future passive is the main verb.',
        lines: [
          { form: 'ὁ δὲ ὑπομείνας εἰς τέλος οὗτος σωθήσεται', sound: 'ho de hoo-po-MEE-nas ice TE-los HOO-tos so-THAY-se-tahee', gloss: 'But the one who endures to the end will be saved', note: 'σωθήσεται is the main verb. ὁ ὑπομείνας is the subject.', href: '/lexicon/G5278' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ὁ ὑπομείνας?', answer: 'Article plus participle: the one who endures. It is not the main verb.' },
      { prompt: 'Which verb is the main verb of that clause?', answer: 'σωθήσεται, will be saved.' },
      { prompt: 'What does οὗτος do?', answer: 'It resumes the one who endures, as the subject of σωθήσεται.' },
    ],
  }
}

function removeThisCup(): CourseLesson {
  return {
    slug: 'syn-remove-this-cup',
    title: 'That this hour might pass',
    aim: 'Hear both ἵνα clauses as the content of a prayer, not as in order that.',
    practices: ['He prayed that the hour might pass', 'Pray that you may not enter into temptation'],
    passage: { reference: 'Mark 14:35–38', href: read('Mark', 14) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'What the prayer asks',
        body: 'In verse 35, προσηύχετο is the main verb: he prayed. ἵνα παρέλθῃ gives the content of the prayer: that the hour might pass. It does not mean he prayed in order that. ἐστιν sits inside εἰ δυνατόν, if it is possible. In verse 38 the imperatives γρηγορεῖτε and προσεύχεσθε are the main verbs. ἵνα μὴ ἔλθητε completes the prayer: pray that you may not enter into temptation. That ἵνα is content, the same job as in verse 35. ἔλθητε sits inside it, so it is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'He prayed that the hour might pass',
        body: 'The ἵνα tells what he prayed. The εἰ clause sits inside that request.',
        lines: [
          { form: 'καὶ προσηύχετο ἵνα εἰ δυνατόν ἐστιν παρέλθῃ ἀπ’ αὐτοῦ ἡ ὥρα', sound: 'kahee pros-AYOO-khe-to HEE-na ee doo-na-TON ES-tin pa-REL-thay ap ow-TOO hay HO-ra', gloss: 'and prayed that, if it were possible, the hour might pass from him', note: 'Content of the prayer. παρέλθῃ is inside ἵνα. ἐστιν is inside εἰ.', href: '/lexicon/G4336' },
        ],
      },
      {
        title: 'Pray that you may not enter',
        body: 'The commands come first. The ἵνα tells what they are to pray, not a purpose standing outside the prayer.',
        lines: [
          { form: 'γρηγορεῖτε καὶ προσεύχεσθε, ἵνα μὴ ἔλθητε εἰς πειρασμόν', sound: 'gray-go-REE-te kahee pro-SYOO-khes-the HEE-na may EL-thay-te ice pee-ras-MON', gloss: 'Watch and pray that you may not enter into temptation', note: 'Content of the prayer. ἔλθητε is inside ἵνα. The imperatives are the main verbs.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 35, what does ἵνα παρέλθῃ express?', answer: 'The content of the prayer: that the hour might pass. Not the purpose of the praying.' },
      { prompt: 'Which verb is the main verb of verse 35?', answer: 'προσηύχετο. παρέλθῃ is inside ἵνα, and ἐστιν is inside εἰ.' },
      { prompt: 'In verse 38, what does ἵνα ἔλθητε express?', answer: 'The content of the prayer: that you may not enter into temptation. The main verbs are the commands.' },
    ],
  }
}

function whichIsTranslated(): CourseLesson {
  return {
    slug: 'syn-which-is-translated',
    title: 'Which means',
    aim: 'Keep ἐστιν inside the relative ὅ, and hear ἐγκατέλιπες as the verb of the cry.',
    practices: ['ὅ ἐστιν introduces the translation', 'The verb of the cry is ἐγκατέλιπες'],
    passage: { reference: 'Mark 15:34', href: read('Mark', 15) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative only translates',
        body: 'ἐβόησεν is the narrative verb: he cried out. The cry itself is a question, εἰς τί ἐγκατέλιπές με, why have you forsaken me. ἐγκατέλιπες is the verb of that cry. ὅ ἐστιν μεθερμηνευόμενον is a relative clause: which is, being translated. ἐστιν sits inside ὅ. A verb inside a relative is not the verb of the cry. μεθερμηνευόμενον is a participle, being interpreted.',
      },
    ],
    steps: [
      {
        title: 'He cried out',
        body: 'The narrative verb comes before the words. φωνῇ μεγάλῃ is dative: with a loud voice.',
        lines: [
          { form: 'ἐβόησεν ὁ Ἰησοῦς φωνῇ μεγάλῃ', sound: 'e-BO-ay-sen ho ee-ay-SOOS fo-NAY me-GA-lay', gloss: 'Jesus cried with a loud voice', note: 'ἐβόησεν is the narrative verb.', href: '/lexicon/G994' },
        ],
      },
      {
        title: 'Which is translated',
        body: 'The relative is a parenthesis for the reader. Then the Greek of the cry has its own verb.',
        lines: [
          { form: 'ὅ ἐστιν μεθερμηνευόμενον Ὁ θεός μου ὁ θεός μου, εἰς τί ἐγκατέλιπές με', sound: 'ho ES-tin me-ther-may-nyoo-O-me-non ho the-OS moo ho the-OS moo ice TEE eng-ka-TE-lee-pes me', gloss: 'which means, My God, my God, why have you forsaken me?', note: 'ἐστιν is inside ὅ. ἐγκατέλιπες is the verb of the cry.', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ἐστιν not the verb of the cry?', answer: 'It sits inside the relative ὅ, which means. It only introduces the translation.' },
      { prompt: 'Which verb carries why have you forsaken me?', answer: 'ἐγκατέλιπες.' },
      { prompt: 'What is μεθερμηνευόμενον?', answer: 'A participle: being translated. It is not the main verb.' },
    ],
  }
}

function soThatTheyMightAnoint(): CourseLesson {
  return {
    slug: 'syn-so-that-they-might-anoint',
    title: 'So that they might anoint him',
    aim: 'Hear ἵνα ἀλείψωσιν as purpose: they bought spices in order that they might anoint him.',
    practices: ['ἵνα as in order that', 'ἠγόρασαν is the main verb'],
    passage: { reference: 'Mark 16:1–2', href: read('Mark', 16) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that they might anoint him',
        body: 'ἠγόρασαν is the main verb: they bought spices. ἵνα ἐλθοῦσαι ἀλείψωσιν means in order that, having come, they might anoint him. ἀλείψωσιν sits inside ἵνα, so it is not the main verb. ἐλθοῦσαι is a participle inside that purpose. διαγενομένου τοῦ σαββάτου is a genitive absolute, when the Sabbath was past. It is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'They bought spices',
        body: 'The purpose follows the purchase. The participle inside the ἵνα tells the coming that goes with the anointing.',
        lines: [
          { form: 'ἠγόρασαν ἀρώματα ἵνα ἐλθοῦσαι ἀλείψωσιν αὐτόν', sound: 'ay-GO-ra-san a-RO-ma-ta HEE-na el-THOO-sahee a-LEE-pso-sin ow-TON', gloss: 'they bought spices, so that they might go and anoint him', note: 'Purpose. ἠγόρασαν is the main verb. ἀλείψωσιν is inside ἵνα.', href: '/lexicon/G59' },
        ],
      },
      {
        title: 'When the Sabbath was past',
        body: 'The genitive pair has its own subject, the Sabbath. The women are the subject of ἠγόρασαν, not of this participle.',
        lines: [
          { form: 'Καὶ διαγενομένου τοῦ σαββάτου', sound: 'kahee dee-a-ghe-no-ME-noo too sab-BA-too', gloss: 'When the Sabbath was past', note: 'A genitive absolute. Not the main verb.', href: '/lexicon/G4521' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα ἀλείψωσιν express?', answer: 'Purpose: in order that they might anoint him.' },
      { prompt: 'Which verb is the main verb?', answer: 'ἠγόρασαν, they bought. ἀλείψωσιν is inside ἵνα.' },
      { prompt: 'What is διαγενομένου τοῦ σαββάτου?', answer: 'A genitive absolute: when the Sabbath was past. It is not the main verb.' },
    ],
  }
}

function soThatYouMayHaveFellowship(): CourseLesson {
  return {
    slug: 'syn-so-that-you-may-have-fellowship',
    title: 'So that you may have fellowship',
    aim: 'Hear ἵνα ἔχητε as purpose, and keep the verbs of ὅ off the main verb.',
    practices: ['We proclaim, so that you may have fellowship', 'ἀκηκόαμεν sits inside ὅ'],
    passage: { reference: '1 John 1:1–4', href: read('1 John', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The main verb is delayed',
        body: 'The opening relatives, ὃ ἀκηκόαμεν and ὃ ἑωράκαμεν, hold verbs that are not the main verb. A verb inside a relative is not the main verb. The sentence arrives at ἀπαγγέλλομεν in verse 3: we proclaim. ἵνα καὶ ὑμεῖς κοινωνίαν ἔχητε means so that you too may have fellowship. That is purpose. ἔχητε sits inside ἵνα. Verse 4 is the same shape again: γράφομεν is the main verb, and ἵνα ἡ χαρὰ ἡμῶν ᾖ is so that our joy may be complete.',
      },
    ],
    steps: [
      {
        title: 'What we have heard',
        body: 'Each ὅ opens a relative. Stay with those verbs until the main verb comes.',
        lines: [
          { form: 'ὃ ἀκηκόαμεν, ὃ ἑωράκαμεν τοῖς ὀφθαλμοῖς ἡμῶν', sound: 'ho a-kay-KO-a-men ho he-o-RA-ka-men TOICE of-thal-MOICE hay-MON', gloss: 'which we have heard, which we have seen with our eyes', note: 'Both verbs are inside ὅ.', href: '/lexicon/G3739' },
        ],
      },
      {
        title: 'We proclaim, so that',
        body: 'ἀπαγγέλλομεν carries verse 3. The ἵνα tells the purpose of the proclaiming.',
        lines: [
          { form: 'ὃ ἑωράκαμεν καὶ ἀκηκόαμεν ἀπαγγέλλομεν καὶ ὑμῖν, ἵνα καὶ ὑμεῖς κοινωνίαν ἔχητε μεθ’ ἡμῶν', sound: 'ho he-o-RA-ka-men kahee a-kay-KO-a-men a-pang-GHEL-lo-men kahee hoo-MIN HEE-na kahee hoo-MICE koy-no-NEE-an E-khay-te meth hay-MON', gloss: 'that which we have seen and heard we proclaim also to you, so that you too may have fellowship with us', note: 'Purpose. ἀπαγγέλλομεν is the main verb. ἔχητε is inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'So that our joy may be complete',
        body: 'A second purpose, with the same pattern. ᾖ is subjunctive inside ἵνα. πεπληρωμένη is a participle with it: may be fulfilled.',
        lines: [
          { form: 'καὶ ταῦτα γράφομεν ἡμεῖς ἵνα ἡ χαρὰ ἡμῶν ᾖ πεπληρωμένη', sound: 'kahee TOW-ta GRA-fo-men hay-MICE HEE-na hay kha-RA hay-MON ay pep-lay-ro-ME-nay', gloss: 'And we are writing these things so that our joy may be complete', note: 'γράφομεν is the main verb. ᾖ is inside ἵνα.', href: '/lexicon/G1125' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 3?', answer: 'ἀπαγγέλλομεν, we proclaim. ἔχητε is inside ἵνα.' },
      { prompt: 'What does ἵνα ἔχητε express?', answer: 'Purpose: so that you too may have fellowship.' },
      { prompt: 'Why is ἀκηκόαμεν not the main verb?', answer: 'It sits inside the relative ὅ.' },
    ],
  }
}

function godIsLight(): CourseLesson {
  return {
    slug: 'syn-god-is-light',
    title: 'God is light',
    aim: 'Tell the two verbs of εἰμί apart: the main one, and the one inside ὅτι.',
    practices: ['αὕτη ἐστὶν ἡ ἀγγελία is the main clause', 'ὁ θεὸς φῶς ἐστιν is inside ὅτι'],
    passage: { reference: '1 John 1:5', href: read('1 John', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'This is the message, that God is light',
        body: 'ἔστιν αὕτη ἡ ἀγγελία is the main clause: this is the message. That ἐστιν is the main verb. ὅτι ὁ θεὸς φῶς ἐστιν gives the content of the message: that God is light. The ἐστιν inside ὅτι is not the main verb. οὐκ ἔστιν οὐδεμία, there is no darkness, is inside the same ὅτι. ἣν ἀκηκόαμεν is a relative, which we have heard. ἀκηκόαμεν is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'This is the message',
        body: 'The demonstrative αὕτη and the noun ἡ ἀγγελία frame the main verb. The relative only identifies the message.',
        lines: [
          { form: 'Καὶ ἔστιν αὕτη ἡ ἀγγελία ἣν ἀκηκόαμεν ἀπ’ αὐτοῦ', sound: 'kahee ES-tin HOW-tay hay ang-ghe-LEE-a hayn a-kay-KO-a-men ap ow-TOO', gloss: 'This is the message we have heard from him', note: 'ἔστιν is the main verb. ἀκηκόαμεν is inside ἥν.', href: '/lexicon/G31' },
        ],
      },
      {
        title: 'That God is light',
        body: 'ὅτι starts the content. Do not let the second ἐστιν take the sentence.',
        lines: [
          { form: 'ὅτι ὁ θεὸς φῶς ἐστιν καὶ σκοτία ἐν αὐτῷ οὐκ ἔστιν οὐδεμία', sound: 'HO-tee ho the-OS FOS ES-tin kahee sko-TEE-a en ow-TO ook ES-tin oo-de-MEE-a', gloss: 'that God is light, and in him is no darkness at all', note: 'Both verbs are inside ὅτι.', href: '/lexicon/G3754' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which ἐστιν is the main verb?', answer: 'The one in ἔστιν αὕτη ἡ ἀγγελία, this is the message.' },
      { prompt: 'Where does ὁ θεὸς φῶς ἐστιν sit?', answer: 'Inside ὅτι. It is the content of the message, not the main verb.' },
      { prompt: 'Why is ἀκηκόαμεν not the main verb?', answer: 'It sits inside the relative ἥν.' },
    ],
  }
}

function ifWeSay(): CourseLesson {
  return {
    slug: 'syn-if-we-say',
    title: 'If we say',
    aim: 'Hear εἴπωμεν inside ἐάν, and find the main verb in the then-clause.',
    practices: ['ἐὰν εἴπωμεν is the if', 'πλανῶμεν and ποιοῦμεν are the main verbs'],
    passage: { reference: '1 John 1:8–10', href: read('1 John', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The if is not the main verb',
        body: 'ἐὰν εἴπωμεν is if we say. εἴπωμεν is subjunctive inside ἐάν, so it is not the main verb. In verse 8 the main verb is πλανῶμεν: we deceive ourselves. ἔχομεν sits inside ὅτι, that we have no sin. In verse 10 the main verb is ποιοῦμεν: we make him a liar. ἡμαρτήκαμεν sits inside ὅτι. Verse 9 has the same ἐάν, and its main verb is ἐστιν: he is faithful. ἵνα ἀφῇ there is purpose: so that he forgives. ἀφῇ sits inside that ἵνα.',
      },
    ],
    steps: [
      {
        title: 'If we say we have no sin',
        body: 'The condition comes first. The main verb is what we do if we say it.',
        lines: [
          { form: 'ἐὰν εἴπωμεν ὅτι ἁμαρτίαν οὐκ ἔχομεν, ἑαυτοὺς πλανῶμεν', sound: 'e-AN EE-po-men HO-tee ha-mar-TEE-an ook E-kho-men he-ow-TOOCE pla-NO-men', gloss: 'If we say we have no sin, we deceive ourselves', note: 'εἴπωμεν is inside ἐάν. ἔχομεν is inside ὅτι. πλανῶμεν is the main verb.', href: '/lexicon/G1437' },
        ],
      },
      {
        title: 'He is faithful, so that he forgives',
        body: 'A different sentence. The ἵνα tells the purpose of his being faithful and just. It means in order that he may forgive.',
        lines: [
          { form: 'πιστός ἐστιν καὶ δίκαιος ἵνα ἀφῇ ἡμῖν τὰς ἁμαρτίας', sound: 'pis-TOS ES-tin kahee DEE-kahee-os HEE-na a-FAY hay-MIN tas ha-mar-TEE-as', gloss: 'he is faithful and just to forgive us our sins', note: 'Purpose. ἐστιν is the main verb. ἀφῇ is inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'If we say we have not sinned',
        body: 'The same condition again. The main verb is the making.',
        lines: [
          { form: 'ἐὰν εἴπωμεν ὅτι οὐχ ἡμαρτήκαμεν, ψεύστην ποιοῦμεν αὐτὸν', sound: 'e-AN EE-po-men HO-tee ookh hay-mar-TAY-ka-men PSYOOS-tayn poy-OO-men ow-TON', gloss: 'If we say we have not sinned, we make him a liar', note: 'ποιοῦμεν is the main verb. ἡμαρτήκαμεν is inside ὅτι.', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 8, which verb is the main verb?', answer: 'πλανῶμεν, we deceive. εἴπωμεν is inside ἐάν, and ἔχομεν is inside ὅτι.' },
      { prompt: 'In verse 9, what does ἵνα ἀφῇ express?', answer: 'Purpose: so that he may forgive. ἐστιν is the main verb.' },
      { prompt: 'In verse 10, where does ἡμαρτήκαμεν sit?', answer: 'Inside ὅτι. The main verb is ποιοῦμεν.' },
    ],
  }
}

function soThatYouMayNotSin(): CourseLesson {
  return {
    slug: 'syn-so-that-you-may-not-sin',
    title: 'So that you may not sin',
    aim: 'Hear ἵνα μὴ ἁμάρτητε as purpose: he writes in order that they may not sin.',
    practices: ['γράφω ἵνα, I write so that', 'ἁμάρτῃ in the next clause sits inside ἐάν'],
    passage: { reference: '1 John 2:1–2', href: read('1 John', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'I am writing so that you may not sin',
        body: 'γράφω is the main verb. ἵνα μὴ ἁμάρτητε means so that you may not sin. That is purpose. ἁμάρτητε sits inside ἵνα. The next sentence changes the shape. ἐάν τις ἁμάρτῃ is if anyone does sin. ἁμάρτῃ sits inside ἐάν, so it is not the main verb. ἔχομεν is the main verb of that sentence: we have an advocate.',
      },
    ],
    steps: [
      {
        title: 'I am writing so that',
        body: 'The purpose is negative: so that you may not sin. The subjunctive is inside the ἵνα.',
        lines: [
          { form: 'Τεκνία μου, ταῦτα γράφω ὑμῖν ἵνα μὴ ἁμάρτητε', sound: 'tek-NEE-a moo TOW-ta GRA-fo hoo-MIN HEE-na may ha-MAR-tay-te', gloss: 'My little children, I am writing these things to you so that you may not sin', note: 'Purpose. γράφω is the main verb.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'If anyone does sin',
        body: 'The condition admits the case. Its verb stays inside ἐάν. The main clause is we have an advocate.',
        lines: [
          { form: 'καὶ ἐάν τις ἁμάρτῃ, παράκλητον ἔχομεν πρὸς τὸν πατέρα', sound: 'kahee e-AN tis ha-MAR-tay pa-RAK-lay-ton E-kho-men PROS ton pa-TE-ra', gloss: 'But if anyone does sin, we have an advocate with the Father', note: 'ἁμάρτῃ is inside ἐάν. ἔχομεν is the main verb.', href: '/lexicon/G1437' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα μὴ ἁμάρτητε express?', answer: 'Purpose: so that you may not sin.' },
      { prompt: 'Which verb is the main verb of the first sentence?', answer: 'γράφω. ἁμάρτητε is inside ἵνα.' },
      { prompt: 'In ἐάν τις ἁμάρτῃ, which verb is the main verb of that sentence?', answer: 'ἔχομεν, we have an advocate. ἁμάρτῃ is inside ἐάν.' },
    ],
  }
}

function byThisWeKnow(): CourseLesson {
  return {
    slug: 'syn-by-this-we-know',
    title: 'By this we know',
    aim: 'Hear ἐγνώκαμεν inside ὅτι as the content of what we know.',
    practices: ['ὅτι as that we have come to know him', 'γινώσκομεν is the main verb'],
    passage: { reference: '1 John 2:3–5', href: read('1 John', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'That we have come to know him',
        body: 'γινώσκομεν is the main verb: by this we know. ὅτι ἐγνώκαμεν αὐτόν is the content: that we have come to know him. It is that, not because. ἐγνώκαμεν sits inside ὅτι, so it is not the main verb. τηρῶμεν sits inside ἐάν: if we keep his commandments. In verse 5, τηρῇ sits inside ὃς ἄν, whoever keeps. τετελείωται is the main verb of that sentence: the love of God has been perfected. τοῦ θεοῦ is genitive with ἀγάπη: the love of God, as the line says it.',
      },
    ],
    steps: [
      {
        title: 'By this we know',
        body: 'The ὅτι tells what is known. The ἐάν tells the condition of that knowing.',
        lines: [
          { form: 'Καὶ ἐν τούτῳ γινώσκομεν ὅτι ἐγνώκαμεν αὐτόν, ἐὰν τὰς ἐντολὰς αὐτοῦ τηρῶμεν', sound: 'kahee en TOO-to ghee-NOS-ko-men HO-tee eg-NO-ka-men ow-TON e-AN tas en-to-LAS ow-TOO tay-RO-men', gloss: 'And by this we know that we have come to know him, if we keep his commandments', note: 'γινώσκομεν is the main verb. ἐγνώκαμεν is inside ὅτι. τηρῶμεν is inside ἐάν.', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'Whoever keeps his word',
        body: 'The relative’s verb is not the main verb. The perfect τετελείωται carries the sentence.',
        lines: [
          { form: 'ὃς δ’ ἂν τηρῇ αὐτοῦ τὸν λόγον, ἀληθῶς ἐν τούτῳ ἡ ἀγάπη τοῦ θεοῦ τετελείωται', sound: 'HOS an tay-RAY ow-TOO ton LO-gon a-lay-THOHS en TOO-toh hay a-GA-pay too the-OO te-te-LAY-o-tahee', gloss: 'but whoever keeps his word, in him truly the love of God is perfected', note: 'τηρῇ is inside the relative. τετελείωται is the main verb.', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 3, which verb is the main verb?', answer: 'γινώσκομεν, we know.' },
      { prompt: 'What does ὅτι ἐγνώκαμεν express?', answer: 'Content: that we have come to know him. Not because. ἐγνώκαμεν is not the main verb.' },
      { prompt: 'In verse 5, where does τηρῇ sit?', answer: 'Inside ὃς ἄν. The main verb is τετελείωται.' },
    ],
  }
}

function ifAnyoneLovesTheWorld(): CourseLesson {
  return {
    slug: 'syn-if-anyone-loves-the-world',
    title: 'If anyone loves the world',
    aim: 'Hear ἀγαπᾷ inside ἐάν, and ἔστιν as the main verb.',
    practices: ['ἐάν τις ἀγαπᾷ is the if', 'ὁ ποιῶν is a participle subject of μένει'],
    passage: { reference: '1 John 2:15–17', href: read('1 John', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'If anyone loves the world',
        body: 'μὴ ἀγαπᾶτε is a command: do not love the world. Then ἐάν τις ἀγαπᾷ is if anyone loves the world. ἀγαπᾷ sits inside ἐάν, so it is not the main verb. ἔστιν is the main verb: the love of the Father is not in him. τοῦ πατρός is genitive with ἀγάπη: of the Father. In verse 17, ὁ ποιῶν is article plus participle, the one who does the will of God. μένει is the main verb of that clause.',
      },
    ],
    steps: [
      {
        title: 'Do not love the world',
        body: 'The prohibition is the first verb. The condition follows as a new sentence.',
        lines: [
          { form: 'Μὴ ἀγαπᾶτε τὸν κόσμον μηδὲ τὰ ἐν τῷ κόσμῳ', sound: 'may a-ga-PA-te ton KOS-mon may-DE ta en to KOS-mo', gloss: 'Do not love the world or the things in the world', note: 'A command.', href: '/lexicon/G25' },
        ],
      },
      {
        title: 'If anyone loves the world',
        body: 'The subjunctive, or the verb of the if, stays in the if. The main verb is short.',
        lines: [
          { form: 'ἐάν τις ἀγαπᾷ τὸν κόσμον, οὐκ ἔστιν ἡ ἀγάπη τοῦ πατρὸς ἐν αὐτῷ', sound: 'e-AN tis a-ga-PA ton KOS-mon ook ES-tin hay a-GA-pay too pat-ROS en ow-TO', gloss: 'If anyone loves the world, the love of the Father is not in him', note: 'ἀγαπᾷ is inside ἐάν. ἔστιν is the main verb.', href: '/lexicon/G1437' },
        ],
      },
      {
        title: 'The one who does the will of God',
        body: 'The participle with the article is the subject. μένει carries the clause.',
        lines: [
          { form: 'ὁ δὲ ποιῶν τὸ θέλημα τοῦ θεοῦ μένει εἰς τὸν αἰῶνα', sound: 'ho de poy-ON to THE-lay-ma too the-OO ME-nee ice ton ahee-O-na', gloss: 'but whoever does the will of God abides forever', note: 'μένει is the main verb. ὁ ποιῶν is the subject.', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἐάν τις ἀγαπᾷ, which verb is the main verb?', answer: 'ἔστιν. The love of the Father is not in him. ἀγαπᾷ is inside ἐάν.' },
      { prompt: 'What case is τοῦ πατρός?', answer: 'Genitive with ἀγάπη: the love of the Father.' },
      { prompt: 'What is ὁ ποιῶν in verse 17?', answer: 'Article plus participle: the one who does. μένει is the main verb.' },
    ],
  }
}

function thatItMightBecomePlain(): CourseLesson {
  return {
    slug: 'syn-that-it-might-become-plain',
    title: 'That it might become plain',
    aim: 'Hear φανερωθῶσιν inside ἵνα as purpose, and εἰσίν inside ὅτι.',
    practices: ['ἵνα φανερωθῶσιν, in order that they might be shown', 'ἐξῆλθαν is the main verb of they went out'],
    passage: { reference: '1 John 2:18–19', href: read('1 John', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that it might be shown',
        body: 'ἐξῆλθαν is the main verb of the opening: they went out from us. ἀλλ’ ἵνα φανερωθῶσιν means but in order that they might be shown. The writer does not repeat a verb before this ἵνα. The ἵνα still means in order that it become plain. φανερωθῶσιν sits inside ἵνα, so it is not the main verb. ὅτι οὐκ εἰσὶν πάντες ἐξ ἡμῶν is the content of what is shown: that they all are not of us. εἰσίν sits inside ὅτι.',
      },
    ],
    steps: [
      {
        title: 'They went out from us',
        body: 'The first clause is complete. The contrast begins at ἀλλ’ οὐκ ἦσαν.',
        lines: [
          { form: 'ἐξ ἡμῶν ἐξῆλθαν, ἀλλ’ οὐκ ἦσαν ἐξ ἡμῶν', sound: 'ex hay-MON e-XAYL-than all ook AY-san ex hay-MON', gloss: 'They went out from us, but they were not of us', note: 'ἐξῆλθαν is the main verb of the first clause.', href: '/lexicon/G1831' },
        ],
      },
      {
        title: 'So that it might become plain',
        body: 'The purpose has no new finite verb in front of it. The verbs you can see are inside ἵνα and inside ὅτι.',
        lines: [
          { form: 'ἀλλ’ ἵνα φανερωθῶσιν ὅτι οὐκ εἰσὶν πάντες ἐξ ἡμῶν', sound: 'all HEE-na fa-ne-ro-THO-sin HO-tee ook ee-SIN PAN-tes ex hay-MON', gloss: 'but they went out, that it might become plain that they all are not of us', note: 'Purpose. φανερωθῶσιν is inside ἵνα. εἰσίν is inside ὅτι.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα φανερωθῶσιν express?', answer: 'Purpose: in order that it might become plain.' },
      { prompt: 'Why is φανερωθῶσιν not the main verb?', answer: 'It sits inside ἵνα.' },
      { prompt: 'Where does εἰσίν sit?', answer: 'Inside ὅτι: that they are not all of us. It is not the main verb.' },
    ],
  }
}

function thatWeShouldBeCalled(): CourseLesson {
  return {
    slug: 'syn-that-we-should-be-called',
    title: 'That we should be called children',
    aim: 'Hear this ἵνα as what the love comes to, not as in order that.',
    practices: ['ἵνα κληθῶμεν is not purpose', 'δέδωκεν is the main verb'],
    passage: { reference: '1 John 3:1', href: read('1 John', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'That we should be called, not in order that he gave',
        body: 'δέδωκεν is the main verb: the Father has given us this kind of love. ἵνα τέκνα θεοῦ κληθῶμεν tells what that love is: that we should be called children of God. It does not mean he gave the love in order that. κληθῶμεν sits inside ἵνα, so it is not the main verb. καὶ ἐσμέν is its own clause: and so we are. ἐσμέν is the verb of that clause.',
      },
    ],
    steps: [
      {
        title: 'See what kind of love',
        body: 'ἴδετε is a command to look. The clause it points to has δέδωκεν as its verb.',
        lines: [
          { form: 'ἴδετε ποταπὴν ἀγάπην δέδωκεν ἡμῖν ὁ πατὴρ', sound: 'EE-de-te po-ta-PAYN a-GA-payn DE-do-ken hay-MIN ho pa-TAYR', gloss: 'See what kind of love the Father has given to us', note: 'δέδωκεν is the main verb.', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'That we should be called',
        body: 'Read the ἵνα as the content of the love, the thing the love amounts to. Then the short clause καὶ ἐσμέν confirms it.',
        lines: [
          { form: 'ἵνα τέκνα θεοῦ κληθῶμεν, καὶ ἐσμέν', sound: 'HEE-na TEK-na the-OO klay-THO-men kahee es-MEN', gloss: 'that we should be called children of God; and so we are', note: 'Not purpose. κληθῶμεν is inside ἵνα. ἐσμέν is the verb of and so we are.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does this ἵνα mean in order that?', answer: 'No. It tells what the love is: that we should be called children of God.' },
      { prompt: 'Which verb is the main verb of the love the Father has given?', answer: 'δέδωκεν. κληθῶμεν is inside ἵνα.' },
      { prompt: 'What is καὶ ἐσμέν?', answer: 'Its own clause: and so we are. ἐσμέν is its verb.' },
    ],
  }
}

function thatWeShouldLove(): CourseLesson {
  return {
    slug: 'syn-that-we-should-love',
    title: 'That we should love one another',
    aim: 'Hear ἵνα ἀγαπῶμεν as the content of the message, not its purpose.',
    practices: ['The message is that we should love', 'ἐστίν is the main verb'],
    passage: { reference: '1 John 3:11', href: read('1 John', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The message that we love',
        body: 'αὕτη ἐστὶν ἡ ἀγγελία is the main clause: this is the message. ἐστίν is the main verb. ἥν ἠκούσατε is a relative, which you heard. ἠκούσατε is not the main verb. ἵνα ἀγαπῶμεν ἀλλήλους gives the content of the message: that we should love one another. It does not mean the message exists in order that. ἀγαπῶμεν sits inside ἵνα.',
      },
    ],
    steps: [
      {
        title: 'This is the message',
        body: 'The ἵνα tells what the message is. The relative only says where they heard it.',
        lines: [
          { form: 'Ὅτι αὕτη ἐστὶν ἡ ἀγγελία ἣν ἠκούσατε ἀπ’ ἀρχῆς, ἵνα ἀγαπῶμεν ἀλλήλους', sound: 'HO-tee HOW-tay es-TIN hay ang-ghe-LEE-a hayn ay-KOO-sa-te ap ar-KHAYS HEE-na a-ga-PO-men al-LAY-looce', gloss: 'For this is the message that you have heard from the beginning, that we should love one another', note: 'Content. ἐστίν is the main verb. ἀγαπῶμεν is inside ἵνα. ἠκούσατε is inside ἥν.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα ἀγαπῶμεν express?', answer: 'The content of the message: that we should love one another. Not the purpose of the message.' },
      { prompt: 'Which verb is the main verb?', answer: 'ἐστίν. This is the message.' },
      { prompt: 'Where does ἠκούσατε sit?', answer: 'Inside the relative ἥν. It is not the main verb.' },
    ],
  }
}

function weKnowThatWeHavePassed(): CourseLesson {
  return {
    slug: 'syn-we-know-that-we-have-passed',
    title: 'We know that we have passed',
    aim: 'Hear the first ὅτι as that, and the second as because.',
    practices: ['ὅτι μεταβεβήκαμεν is content', 'ὅτι ἀγαπῶμεν is because'],
    passage: { reference: '1 John 3:14', href: read('1 John', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'That, and because',
        body: 'οἴδαμεν is the main verb: we know. The first ὅτι is content: that we have passed out of death into life. μεταβεβήκαμεν sits inside it. The second ὅτι is because: because we love the brothers. ἀγαπῶμεν sits inside that because-clause. Neither verb is the main verb. ὁ μὴ ἀγαπῶν is article plus participle: the one who does not love. μένει is the main verb of that last clause.',
      },
    ],
    steps: [
      {
        title: 'We know that',
        body: 'Two ὅτι clauses, two jobs. The main verb stands before both.',
        lines: [
          { form: 'ἡμεῖς οἴδαμεν ὅτι μεταβεβήκαμεν ἐκ τοῦ θανάτου εἰς τὴν ζωήν, ὅτι ἀγαπῶμεν τοὺς ἀδελφούς', sound: 'hay-MICE OY-da-men HO-tee me-ta-be-BAY-ka-men ek too tha-NA-too ice tayn dzo-AYN HO-tee a-ga-PO-men tooce a-del-FOOCE', gloss: 'We know that we have passed out of death into life, because we love the brothers', note: 'The first ὅτι is that. The second is because. οἴδαμεν is the main verb.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'The one who does not love',
        body: 'The participle with the article is the subject of the last clause.',
        lines: [
          { form: 'ὁ μὴ ἀγαπῶν μένει ἐν τῷ θανάτῳ', sound: 'ho may a-ga-PON ME-nee en to tha-NA-to', gloss: 'Whoever does not love abides in death', note: 'μένει is the main verb.', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of we know?', answer: 'οἴδαμεν.' },
      { prompt: 'What does the first ὅτι express?', answer: 'Content: that we have passed. μεταβεβήκαμεν is not the main verb.' },
      { prompt: 'What does the second ὅτι express?', answer: 'Because we love the brothers. ἀγαπῶμεν is not the main verb of the sentence.' },
    ],
  }
}

function thisIsHisCommandment(): CourseLesson {
  return {
    slug: 'syn-this-is-his-commandment',
    title: 'This is his commandment',
    aim: 'Hear ἵνα πιστεύσωμεν as the content of the commandment, not its purpose.',
    practices: ['The commandment is that we believe and love', 'ἐστίν is the main verb'],
    passage: { reference: '1 John 3:23', href: read('1 John', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'That we believe and that we love',
        body: 'αὕτη ἐστὶν ἡ ἐντολή is the main clause: this is his commandment. ἐστίν is the main verb. ἵνα πιστεύσωμεν καὶ ἀγαπῶμεν gives the content of the commandment: that we believe in the name of his Son and love one another. It does not mean the commandment exists in order that. Both subjunctives sit inside ἵνα. καθὼς ἔδωκεν is a comparison clause: as he gave us a commandment. ἔδωκεν is the verb of that comparison, not of the ἵνα.',
      },
    ],
    steps: [
      {
        title: 'This is his commandment',
        body: 'The ἵνα spells out the commandment. Both verbs belong to it.',
        lines: [
          { form: 'καὶ αὕτη ἐστὶν ἡ ἐντολὴ αὐτοῦ, ἵνα πιστεύσωμεν τῷ ὀνόματι τοῦ υἱοῦ αὐτοῦ Ἰησοῦ Χριστοῦ καὶ ἀγαπῶμεν ἀλλήλους', sound: 'kahee HOW-tay es-TIN hay en-to-LAY ow-TOO HEE-na pis-TYOO-so-men to o-NO-ma-tee too hwee-OO ow-TOO ee-ay-SOO khris-TOO kahee a-ga-PO-men al-LAY-looce', gloss: 'And this is his commandment, that we believe in the name of his Son Jesus Christ and love one another', note: 'Content. ἐστίν is the main verb. Both subjunctives are inside ἵνα.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does this ἵνα express?', answer: 'The content of the commandment: that we believe and love. Not purpose.' },
      { prompt: 'Which verb is the main verb?', answer: 'ἐστίν. πιστεύσωμεν and ἀγαπῶμεν are inside ἵνα.' },
      { prompt: 'Where does ἔδωκεν sit in the καθὼς clause?', answer: 'It is the verb of as he gave us a commandment. It is not the verb of the ἵνα.' },
    ],
  }
}

function soThatWeMightLive(): CourseLesson {
  return {
    slug: 'syn-so-that-we-might-live',
    title: 'So that we might live',
    aim: 'Hear ἵνα ζήσωμεν as purpose, and keep ἀπέσταλκεν inside ὅτι.',
    practices: ['He sent the Son in order that we might live', 'The main verb of the sentence is ἐφανερώθη'],
    passage: { reference: '1 John 4:9–10', href: read('1 John', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that we might live',
        body: 'ἐφανερώθη is the main verb: the love of God was made manifest. ὅτι introduces the content of that showing: that God sent his Son. ἀπέσταλκεν sits inside ὅτι, so it is not the main verb. ἵνα ζήσωμεν means in order that we might live through him. That is purpose, the purpose of the sending. ζήσωμεν sits inside ἵνα. In verse 10, οὐχ ὅτι ἡμεῖς ἠγαπήκαμεν ἀλλ’ ὅτι αὐτὸς ἠγάπησεν means not that we loved God, but that he loved us. Both of those verbs sit inside ὅτι. The main verb of verse 10 is ἐστίν: in this is love.',
      },
    ],
    steps: [
      {
        title: 'In this the love was made manifest',
        body: 'Three layers. The sentence’s verb is first. The sending is inside ὅτι. The living is inside ἵνα.',
        lines: [
          { form: 'ἐν τούτῳ ἐφανερώθη ἡ ἀγάπη τοῦ θεοῦ ἐν ἡμῖν, ὅτι τὸν υἱὸν αὐτοῦ τὸν μονογενῆ ἀπέσταλκεν ὁ θεὸς εἰς τὸν κόσμον ἵνα ζήσωμεν δι’ αὐτοῦ', sound: 'en TOO-to e-fa-ne-RO-thay hay a-GA-pay too the-OO en hay-MIN HO-tee ton hwee-ON ow-TOO ton mo-no-ghe-NAY a-PES-tal-ken ho the-OS ice ton KOS-mon HEE-na DZAY-so-men dee ow-TOO', gloss: 'In this the love of God was made manifest among us, that God sent his only Son into the world, so that we might live through him', note: 'ἐφανερώθη is the main verb. ἀπέσταλκεν is inside ὅτι. ζήσωμεν is inside ἵνα, and that ἵνα is purpose.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Not that we loved, but that he loved',
        body: 'Both ὅτι clauses are content. Neither verb takes the sentence from ἐστίν.',
        lines: [
          { form: 'ἐν τούτῳ ἐστὶν ἡ ἀγάπη, οὐχ ὅτι ἡμεῖς ἠγαπήκαμεν τὸν θεόν, ἀλλ’ ὅτι αὐτὸς ἠγάπησεν ἡμᾶς', sound: 'en TOO-to es-TIN hay a-GA-pay ookh HO-tee hay-MICE ay-ga-PAY-ka-men ton the-ON all HO-tee ow-TOS ay-GA-pay-sen hay-MAS', gloss: 'In this is love, not that we have loved God but that he loved us', note: 'ἐστίν is the main verb. Both aorists are inside ὅτι.', href: '/lexicon/G26' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 9?', answer: 'ἐφανερώθη. The love was made manifest.' },
      { prompt: 'Where does ἀπέσταλκεν sit?', answer: 'Inside ὅτι. It is not the main verb.' },
      { prompt: 'What does ἵνα ζήσωμεν express?', answer: 'Purpose: in order that we might live through him.' },
    ],
  }
}

function thatYouMayKnow(): CourseLesson {
  return {
    slug: 'syn-that-you-may-know',
    title: 'So that you may know',
    aim: 'Hear ἵνα εἰδῆτε as purpose, and ἔχετε inside ὅτι.',
    practices: ['I wrote so that you may know', 'That you have eternal life is inside ὅτι'],
    passage: { reference: '1 John 5:13', href: read('1 John', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'I wrote in order that you may know',
        body: 'ἔγραψα is the main verb: I wrote these things to you. ἵνα εἰδῆτε means so that you may know. That is purpose. εἰδῆτε sits inside ἵνα. ὅτι ζωὴν ἔχετε αἰώνιον is what they are to know: that you have eternal life. ἔχετε sits inside ὅτι. A verb inside ὅτι is not the main verb. τοῖς πιστεύουσιν is a participle with the article: to those who believe. It is not a finite verb.',
      },
    ],
    steps: [
      {
        title: 'I wrote these things',
        body: 'The purpose and the content are nested. Purpose first, then what is known.',
        lines: [
          { form: 'Ταῦτα ἔγραψα ὑμῖν ἵνα εἰδῆτε ὅτι ζωὴν ἔχετε αἰώνιον', sound: 'TOW-ta EG-ra-psa hoo-MIN HEE-na ee-DAY-te HO-tee dzo-AYN E-khe-te ahee-O-nee-on', gloss: 'I write these things to you so that you may know that you have eternal life', note: 'Purpose. ἔγραψα is the main verb. εἰδῆτε is inside ἵνα. ἔχετε is inside ὅτι.', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'To those who believe',
        body: 'The participle tells which you. It does not add a main verb.',
        lines: [
          { form: 'τοῖς πιστεύουσιν εἰς τὸ ὄνομα τοῦ υἱοῦ τοῦ θεοῦ', sound: 'TOICE pis-TYOO-oo-sin ice to O-no-ma too hwee-OO too the-OO', gloss: 'to those who believe in the name of the Son of God', note: 'A participle. Not the main verb.', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα εἰδῆτε express?', answer: 'Purpose: so that you may know.' },
      { prompt: 'Which verb is the main verb?', answer: 'ἔγραψα. εἰδῆτε is inside ἵνα, and ἔχετε is inside ὅτι.' },
      { prompt: 'What is τοῖς πιστεύουσιν?', answer: 'Article plus participle: those who believe. It is not the main verb.' },
    ],
  }
}

function paulAndTimothy(): CourseLesson {
  return {
    slug: 'syn-paul-and-timothy',
    title: 'Paul and Timothy, servants',
    aim: 'Hear a greeting that names the writers in the nominative and leaves the verb unwritten.',
    practices: ['No finite verb in the greeting', 'The nominative δοῦλοι tells who they are'],
    passage: { reference: 'Philippians 1:1–2', href: read('Philippians', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A line without a main verb',
        body: 'Παῦλος καὶ Τιμόθεος δοῦλοι is nominative: Paul and Timothy, servants. The line does not write a finite verb. The case still tells you who is writing. πᾶσιν τοῖς ἁγίοις is dative: to all the saints. τοῖς οὖσιν is a participle, those who are in Philippi. Verse 2 is the wish, χάρις ὑμῖν καὶ εἰρήνη, grace to you and peace. The verb of wishing is not written. ἀπό with the genitive names the source.',
      },
    ],
    steps: [
      {
        title: 'Paul and Timothy',
        body: 'Read the nominatives as the writers. The datives are the people addressed. The participle τοῖς οὖσιν describes the saints.',
        lines: [
          { form: 'Παῦλος καὶ Τιμόθεος δοῦλοι Χριστοῦ Ἰησοῦ πᾶσιν τοῖς ἁγίοις', sound: 'POW-los kahee tee-MO-the-os DOO-loy khris-TOO ee-ay-SOO PA-sin TOICE ha-GHEE-oice', gloss: 'Paul and Timothy, servants of Christ Jesus, to all the saints', note: 'Nominative, and no finite verb.', href: '/lexicon/G1401' },
          { form: 'τοῖς οὖσιν ἐν Φιλίπποις', sound: 'TOICE OO-sin en fee-LIP-poice', gloss: 'who are in Philippi', note: 'A participle, not a main verb.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Grace to you and peace',
        body: 'The wish stands without a written verb. The genitives after ἀπό tell from whom.',
        lines: [
          { form: 'χάρις ὑμῖν καὶ εἰρήνη ἀπὸ θεοῦ πατρὸς ἡμῶν καὶ κυρίου Ἰησοῦ Χριστοῦ', sound: 'KHA-ris hoo-MIN kahee ee-RAY-nay a-PO the-OO pat-ROS hay-MON kahee koo-REE-oo ee-ay-SOO khris-TOO', gloss: 'Grace to you and peace from God our Father and the Lord Jesus Christ', note: 'ὑμῖν is dative: to you. πατρός is genitive after ἀπό.', href: '/lexicon/G5485' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the case of Παῦλος καὶ Τιμόθεος δοῦλοι, and what does it do?', answer: 'Nominative. It names the writers. The greeting has no finite verb.' },
      { prompt: 'What is τοῖς οὖσιν?', answer: 'A participle: those who are in Philippi. It is not a main verb.' },
      { prompt: 'What case follows ἀπό?', answer: 'The genitive: from God our Father and the Lord Jesus Christ.' },
    ],
  }
}

function iThankMyGod(): CourseLesson {
  return {
    slug: 'syn-i-thank-my-god',
    title: 'I thank my God',
    aim: 'Hear πεποιθώς as a participle, and keep ἐπιτελέσει inside ὅτι.',
    practices: ['εὐχαριστῶ is the main verb', 'The verb inside ὅτι is not the main verb'],
    passage: { reference: 'Philippians 1:3–6', href: read('Philippians', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Confident, but not a second main verb',
        body: 'εὐχαριστῶ is the main verb: I thank my God. It begins in verse 3 and still governs the sentence. πεποιθώς in verse 6 is a participle: being confident. It is not a new main verb. ὅτι ὁ ἐναρξάμενος ἐν ὑμῖν ἔργον ἀγαθὸν ἐπιτελέσει gives the content of the confidence: that he who began a good work will bring it to completion. ἐπιτελέσει sits inside ὅτι. ὁ ἐναρξάμενος is a participle, the one who began, and it is the subject of that verb inside the ὅτι.',
      },
    ],
    steps: [
      {
        title: 'I thank my God',
        body: 'The thanking is the spine of the sentence. The participle ποιούμενος in verse 4, making my prayer, belongs with it.',
        lines: [
          { form: 'Εὐχαριστῶ τῷ θεῷ μου ἐπὶ πάσῃ τῇ μνείᾳ ὑμῶν', sound: 'yoo-kha-ris-TO to the-O moo e-PEE PA-say TAY MNEE-a hoo-MON', gloss: 'I thank my God in all my remembrance of you', note: 'εὐχαριστῶ is the main verb.', href: '/lexicon/G2168' },
        ],
      },
      {
        title: 'Confident of this',
        body: 'The participle adds the confidence. The ὅτι tells what he is confident of. Its verb stays inside the ὅτι.',
        lines: [
          { form: 'πεποιθὼς αὐτὸ τοῦτο ὅτι ὁ ἐναρξάμενος ἐν ὑμῖν ἔργον ἀγαθὸν ἐπιτελέσει', sound: 'pe-poy-THOCE ow-TO TOO-to HO-tee ho e-nar-XA-me-nos en hoo-MIN ER-gon a-ga-THON e-pee-te-LE-see', gloss: 'confident of this, that he who began a good work in you will bring it to completion', note: 'πεποιθώς is a participle. ἐπιτελέσει is inside ὅτι.', href: '/lexicon/G3982' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'εὐχαριστῶ, I thank.' },
      { prompt: 'What is πεποιθώς?', answer: 'A participle: being confident. It is not a second main verb.' },
      { prompt: 'Where does ἐπιτελέσει sit?', answer: 'Inside ὅτι. It is not the main verb. ὁ ἐναρξάμενος is the subject of that clause, a participle.' },
    ],
  }
}

function thatYourLoveMayAbound(): CourseLesson {
  return {
    slug: 'syn-that-your-love-may-abound',
    title: 'That your love may abound',
    aim: 'Hear the first ἵνα as the content of the prayer, and the second as purpose.',
    practices: ['I pray that your love may abound', 'so that you may be pure'],
    passage: { reference: 'Philippians 1:9–10', href: read('Philippians', 1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Two ἵνα clauses, two jobs',
        body: 'προσεύχομαι is the main verb: I pray. The first ἵνα, ἵνα ἡ ἀγάπη ὑμῶν περισσεύῃ, gives the content of the prayer: that your love may abound. It does not mean he prays in order that. The second ἵνα, ἵνα ἦτε εἰλικρινεῖς, means so that you may be pure. That one is purpose. περισσεύῃ and ἦτε both sit inside ἵνα. Neither is the main verb. εἰς τὸ δοκιμάζειν is an infinitive with the article: so that you may approve. The infinitive is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'It is my prayer that',
        body: 'The first ἵνα is what he prays. The love is the subject of the subjunctive inside it.',
        lines: [
          { form: 'καὶ τοῦτο προσεύχομαι ἵνα ἡ ἀγάπη ὑμῶν ἔτι μᾶλλον καὶ μᾶλλον περισσεύῃ', sound: 'kahee TOO-to pro-SYOO-kho-mahee HEE-na hay a-GA-pay hoo-MON E-tee MAL-lon kahee MAL-lon pe-ris-SYOO-ay', gloss: 'And it is my prayer that your love may abound more and more', note: 'Content of the prayer. προσεύχομαι is the main verb. περισσεύῃ is inside ἵνα.', href: '/lexicon/G4336' },
        ],
      },
      {
        title: 'So that you may be pure',
        body: 'After the infinitive of approving, the second ἵνα is purpose.',
        lines: [
          { form: 'εἰς τὸ δοκιμάζειν ὑμᾶς τὰ διαφέροντα, ἵνα ἦτε εἰλικρινεῖς καὶ ἀπρόσκοποι', sound: 'ice to do-kee-MA-dzin hoo-MAS ta dee-a-FE-ron-ta HEE-na AY-te ee-lik-ree-NICE kahee ap-ROS-ko-poy', gloss: 'so that you may approve what is excellent, and so be pure and blameless', note: 'The second ἵνα is purpose. δοκιμάζειν is an infinitive.', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the first ἵνα, that your love may abound, express?', answer: 'The content of the prayer. Not the purpose of the praying.' },
      { prompt: 'What does ἵνα ἦτε express?', answer: 'Purpose: so that you may be pure and blameless.' },
      { prompt: 'Which verb is the main verb?', answer: 'προσεύχομαι. περισσεύῃ and ἦτε are inside ἵνα, and δοκιμάζειν is an infinitive.' },
    ],
  }
}

function heDidNotConsider(): CourseLesson {
  return {
    slug: 'syn-he-did-not-consider',
    title: 'He did not count it a thing to be grasped',
    aim: 'Hear ὑπάρχων as a participle, and keep ἡγήσατο inside the relative ὃς.',
    practices: ['The command’s verb is φρονεῖτε', 'ἡγήσατο is inside ὃς, and the participles are not finite verbs'],
    passage: { reference: 'Philippians 2:5–8', href: read('Philippians', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle does not carry the line',
        body: 'φρονεῖτε is the main verb of the command: have this mind. ὃς opens the line about Christ. ἡγήσατο, he did not count it, is the finite verb of that relative clause. A verb inside a relative is not the main verb of the command. ὑπάρχων is a participle: existing in the form of God. It is not a finite verb. ἐν μορφῇ θεοῦ, the form of God, is a genitive θεοῦ with μορφή. In the next lines ἐκένωσεν and ἐταπείνωσεν are finite verbs still inside the same ὃς. λαβών and γενόμενος are participles beside them.',
      },
    ],
    steps: [
      {
        title: 'Have this mind',
        body: 'The command is short. The relative that follows is the pattern, not a new command.',
        lines: [
          { form: 'τοῦτο φρονεῖτε ἐν ὑμῖν ὃ καὶ ἐν Χριστῷ Ἰησοῦ', sound: 'TOO-to fro-NEE-te en hoo-MIN ho kahee en khris-TO ee-ay-SOO', gloss: 'Have this mind among yourselves, which is yours in Christ Jesus', note: 'φρονεῖτε is the main verb.', href: '/lexicon/G5426' },
        ],
      },
      {
        title: 'Who, existing in the form of God',
        body: 'ὑπάρχων sets the circumstance. ἡγήσατο is the finite verb, and it sits inside ὃς. τὸ εἶναι is an infinitive: to be equal with God. ἴσα θεῷ is dative: equal with God.',
        lines: [
          { form: 'ὃς ἐν μορφῇ θεοῦ ὑπάρχων οὐχ ἁρπαγμὸν ἡγήσατο τὸ εἶναι ἴσα θεῷ', sound: 'HOS en mor-FAY the-OO hoo-PAR-khon ookh har-pag-MON hay-GHAY-sa-to to EE-nahee EE-sa the-O', gloss: 'who, though he was in the form of God, did not count equality with God a thing to be grasped', note: 'ὑπάρχων is a participle. ἡγήσατο is inside ὃς. εἶναι is an infinitive.', href: '/lexicon/G2233' },
        ],
      },
      {
        title: 'He emptied himself',
        body: 'ἐκένωσεν is the finite verb of this line, still the story inside ὃς. λαβών is a participle: taking the form of a servant.',
        lines: [
          { form: 'ἀλλ᾽ ἑαυτὸν ἐκένωσεν μορφὴν δούλου λαβών', sound: 'al he-ow-TON e-KE-no-sen mor-FAYN DOO-loo la-BON', gloss: 'but emptied himself, by taking the form of a servant', note: 'ἐκένωσεν is the finite verb. λαβών is a participle.', href: '/lexicon/G2758' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the command?', answer: 'φρονεῖτε. ἡγήσατο sits inside ὃς, so it is not the main verb of the command.' },
      { prompt: 'What is ὑπάρχων?', answer: 'A participle: existing in the form of God. It is not a finite verb.' },
      { prompt: 'What is τὸ εἶναι?', answer: 'An infinitive: to be equal with God. It is not the main verb. θεῷ is dative: with God.' },
    ],
  }
}

function soThatEveryKnee(): CourseLesson {
  return {
    slug: 'syn-so-that-every-knee',
    title: 'So that every knee should bow',
    aim: 'Hear ἵνα κάμψῃ as purpose: God exalted him in order that every knee should bow.',
    practices: ['ἵνα as so that', 'ὑπερύψωσεν and ἐχαρίσατο are the main verbs'],
    passage: { reference: 'Philippians 2:9–11', href: read('Philippians', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'So that at the name of Jesus',
        body: 'ὑπερύψωσεν and ἐχαρίσατο are the main verbs: God highly exalted him and gave him the name. ἵνα πᾶν γόνυ κάμψῃ καὶ πᾶσα γλῶσσα ἐξομολογήσηται means so that every knee should bow and every tongue confess. That is purpose. κάμψῃ and ἐξομολογήσηται sit inside ἵνα. ὅτι κύριος Ἰησοῦς Χριστὸς gives the content of the confession: that Jesus Christ is Lord. That clause writes no separate finite verb.',
      },
    ],
    steps: [
      {
        title: 'God highly exalted him',
        body: 'διό draws the result of the humiliation. Two finite verbs carry what God did.',
        lines: [
          { form: 'διὸ καὶ ὁ θεὸς αὐτὸν ὑπερύψωσεν, καὶ ἐχαρίσατο αὐτῷ τὸ ὄνομα τὸ ὑπὲρ πᾶν ὄνομα', sound: 'dee-O kahee ho the-OS ow-TON hoo-pe-ROO-pso-sen kahee e-kha-REE-sa-to ow-TO to O-no-ma to hoo-PER PAN O-no-ma', gloss: 'Therefore God has highly exalted him and bestowed on him the name that is above every name', note: 'These are the main verbs.', href: '/lexicon/G5251' },
        ],
      },
      {
        title: 'So that every knee should bow',
        body: 'The purpose runs through both the knee and the tongue. The ὅτι tells what is confessed.',
        lines: [
          { form: 'ἵνα ἐν τῷ ὀνόματι Ἰησοῦ πᾶν γόνυ κάμψῃ', sound: 'HEE-na en to o-NO-ma-tee ee-ay-SOO PAN GO-noo KAM-psay', gloss: 'so that at the name of Jesus every knee should bow', note: 'Purpose. κάμψῃ is inside ἵνα.', href: '/lexicon/G2443' },
          { form: 'καὶ πᾶσα γλῶσσα ἐξομολογήσηται ὅτι κύριος Ἰησοῦς Χριστὸς', sound: 'kahee PA-sa GLOS-sa e-xo-mo-lo-GHAY-say-tahee HO-tee KOO-ree-os ee-ay-SOOS khris-TOS', gloss: 'and every tongue confess that Jesus Christ is Lord', note: 'ἐξομολογήσηται is inside the same ἵνα. The ὅτι gives the content of the confession.', href: '/lexicon/G1843' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα κάμψῃ express?', answer: 'Purpose: so that every knee should bow.' },
      { prompt: 'Which verbs are the main verbs of what God did?', answer: 'ὑπερύψωσεν and ἐχαρίσατο. κάμψῃ and ἐξομολογήσηται are inside ἵνα.' },
      { prompt: 'What does ὅτι κύριος Ἰησοῦς Χριστός give?', answer: 'The content of the confession: that Jesus Christ is Lord.' },
    ],
  }
}

function theOneWhoWorks(): CourseLesson {
  return {
    slug: 'syn-the-one-who-works',
    title: 'The one who works in you',
    aim: 'Hear ὁ ἐνεργῶν as a participle with the article: the one who works.',
    practices: ['κατεργάζεσθε is the command', 'ὁ ἐνεργῶν is not a finite verb'],
    passage: { reference: 'Philippians 2:12–13', href: read('Philippians', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'God is the one who works',
        body: 'κατεργάζεσθε is the main verb of the command: work out your own salvation. In the γάρ clause, ἐστιν is the main verb: for God is the one who works in you. ὁ ἐνεργῶν is article plus participle. It names the worker. It is not a finite verb. τὸ θέλειν and τὸ ἐνεργεῖν are infinitives with the article: the willing and the working. They are not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Work out your own salvation',
        body: 'The imperative is the main verb. καθὼς πάντοτε ὑπηκούσατε is a comparison: as you have always obeyed. ὑπηκούσατε is the verb of that comparison.',
        lines: [
          { form: 'μετὰ φόβου καὶ τρόμου τὴν ἑαυτῶν σωτηρίαν κατεργάζεσθε', sound: 'me-TA FO-boo kahee TRO-moo tayn he-ow-TON so-tay-REE-an ka-ter-GA-dzes-the', gloss: 'work out your own salvation with fear and trembling', note: 'κατεργάζεσθε is the main verb.', href: '/lexicon/G2716' },
        ],
      },
      {
        title: 'For God is the one who works',
        body: 'The participle with the article tells who God is in this clause. The two infinitives are what he works.',
        lines: [
          { form: 'θεὸς γάρ ἐστιν ὁ ἐνεργῶν ἐν ὑμῖν καὶ τὸ θέλειν καὶ τὸ ἐνεργεῖν', sound: 'the-OS gar ES-tin ho e-ner-GON en hoo-MIN kahee to THE-lin kahee to e-ner-GHIN', gloss: 'for it is God who works in you, both to will and to work', note: 'ἐστιν is the main verb. ὁ ἐνεργῶν is a participle. The infinitives are not the main verb.', href: '/lexicon/G1754' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ὁ ἐνεργῶν?', answer: 'Article plus participle: the one who works. It is not a finite verb.' },
      { prompt: 'Which verb is the main verb of the γάρ clause?', answer: 'ἐστιν. God is the one who works.' },
      { prompt: 'What are τὸ θέλειν and τὸ ἐνεργεῖν?', answer: 'Infinitives with the article: to will and to work. They are not the main verb.' },
    ],
  }
}

function thatIMayGainChrist(): CourseLesson {
  return {
    slug: 'syn-that-i-may-gain-christ',
    title: 'That I may gain Christ',
    aim: 'Hear ἵνα Χριστὸν κερδήσω as purpose: in order that I may gain Christ.',
    practices: ['ἡγοῦμαι is the main verb', 'κερδήσω and εὑρεθῶ sit inside the purpose'],
    passage: { reference: 'Philippians 3:8–9', href: read('Philippians', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order that I may gain Christ',
        body: 'ἡγοῦμαι is the main verb: I count them rubbish. ἵνα Χριστὸν κερδήσω means in order that I may gain Christ. That is purpose. κερδήσω sits inside ἵνα. εὑρεθῶ continues the same purpose: and be found in him. It is not a new main verb. ἔχων is a participle: not having a righteousness of my own.',
      },
    ],
    steps: [
      {
        title: 'I count them as rubbish',
        body: 'The counting is the main verb. The purpose follows.',
        lines: [
          { form: 'καὶ ἡγοῦμαι σκύβαλα ἵνα Χριστὸν κερδήσω', sound: 'kahee hay-GOO-mahee SKOO-ba-la HEE-na khris-TON ker-DAY-so', gloss: 'and count them as rubbish, in order that I may gain Christ', note: 'Purpose. ἡγοῦμαι is the main verb. κερδήσω is inside ἵνα.', href: '/lexicon/G2770' },
        ],
      },
      {
        title: 'And be found in him',
        body: 'εὑρεθῶ is a second subjunctive of the same purpose. The participle tells the righteousness he does not hold.',
        lines: [
          { form: 'καὶ εὑρεθῶ ἐν αὐτῷ, μὴ ἔχων ἐμὴν δικαιοσύνην τὴν ἐκ νόμου', sound: 'kahee hyoo-re-THO en ow-TO may E-khon e-MAYN dee-kahee-o-SOO-nayn tayn ek NO-moo', gloss: 'and be found in him, not having a righteousness of my own that comes from the law', note: 'εὑρεθῶ continues the ἵνα. ἔχων is a participle.', href: '/lexicon/G2147' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα κερδήσω express?', answer: 'Purpose: in order that I may gain Christ.' },
      { prompt: 'Which verb is the main verb?', answer: 'ἡγοῦμαι, I count. κερδήσω is inside ἵνα.' },
      { prompt: 'What is εὑρεθῶ?', answer: 'A subjunctive continuing the same purpose: and be found in him. It is not the main verb.' },
    ],
  }
}

function toKnowHim(): CourseLesson {
  return {
    slug: 'syn-to-know-him',
    title: 'To know him',
    aim: 'Hear τοῦ γνῶναι as a genitive articular infinitive of purpose.',
    practices: ['τοῦ plus the infinitive for in order to', 'γνῶναι is not a main verb'],
    passage: { reference: 'Philippians 3:10–11', href: read('Philippians', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order to know him',
        body: 'τοῦ γνῶναι αὐτὸν is of the knowing of him, an infinitive with the article in the genitive. Paul uses it for purpose: in order to know him. γνῶναι is not a main verb. The finite verbs of the sentence are back with ἡγοῦμαι. συμμορφιζόμενος is a participle: becoming like him in his death. εἴ πως καταντήσω is a further hope: if somehow I may attain. καταντήσω sits inside that εἴ πως clause.',
      },
    ],
    steps: [
      {
        title: 'That I may know him',
        body: 'The article and the genitive turn the infinitive into the purpose. The objects that follow are still inside that infinitive phrase.',
        lines: [
          { form: 'τοῦ γνῶναι αὐτὸν καὶ τὴν δύναμιν τῆς ἀναστάσεως αὐτοῦ καὶ τὴν κοινωνίαν τῶν παθημάτων αὐτοῦ', sound: 'too GNO-nahee ow-TON kahee tayn DOO-na-min tays a-nas-TA-se-oce ow-TOO kahee tayn koy-no-NEE-an ton pa-thay-MA-ton ow-TOO', gloss: 'that I may know him and the power of his resurrection, and may share his sufferings', note: 'An infinitive of purpose. Not a main verb.', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'Becoming like him',
        body: 'The participle continues the manner. It does not become a finite verb.',
        lines: [
          { form: 'συμμορφιζόμενος τῷ θανάτῳ αὐτοῦ', sound: 'soom-mor-fee-DZO-me-nos to tha-NA-to ow-TOO', gloss: 'becoming like him in his death', note: 'A participle.', href: '/lexicon/G4833' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τοῦ γνῶναι express?', answer: 'Purpose: in order to know him. It is an infinitive with the article in the genitive.' },
      { prompt: 'Is γνῶναι the main verb?', answer: 'No. It is an infinitive.' },
      { prompt: 'What is συμμορφιζόμενος?', answer: 'A participle: becoming like him in his death.' },
    ],
  }
}

function thePeaceOfGod(): CourseLesson {
  return {
    slug: 'syn-the-peace-of-god',
    title: 'The peace that surpasses',
    aim: 'Hear ἡ ὑπερέχουσα as a participle, and φρουρήσει as the main verb.',
    practices: ['The peace that surpasses understanding', 'The commands in verses 4 and 6 are their own main verbs'],
    passage: { reference: 'Philippians 4:4–7', href: read('Philippians', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A participle on the peace',
        body: 'χαίρετε and μεριμνᾶτε and γνωριζέσθω are commands. Each is the main verb of its own sentence. In verse 7, φρουρήσει is the main verb: the peace of God will guard your hearts. ἡ ὑπερέχουσα is a participle with the article, agreeing with ἡ εἰρήνη: the peace that surpasses all understanding. It is not the main verb. τοῦ θεοῦ is genitive: of God.',
      },
    ],
    steps: [
      {
        title: 'Rejoice, and do not be anxious',
        body: 'The imperatives are present: keep rejoicing, and stop being anxious. They are the main verbs of those sentences.',
        lines: [
          { form: 'Χαίρετε ἐν κυρίῳ πάντοτε· πάλιν ἐρῶ, χαίρετε', sound: 'KHAHEE-re-te en koo-REE-o PAN-to-te PA-lin e-RO KHAHEE-re-te', gloss: 'Rejoice in the Lord always; again I will say, rejoice', note: 'χαίρετε is a command.', href: '/lexicon/G5463' },
          { form: 'μηδὲν μεριμνᾶτε', sound: 'may-DEN me-rim-NA-te', gloss: 'do not be anxious about anything', note: 'A command.', href: '/lexicon/G3309' },
        ],
      },
      {
        title: 'The peace of God will guard',
        body: 'The participle describes the peace. The future verb is what the peace will do.',
        lines: [
          { form: 'καὶ ἡ εἰρήνη τοῦ θεοῦ ἡ ὑπερέχουσα πάντα νοῦν φρουρήσει τὰς καρδίας ὑμῶν', sound: 'kahee hay ee-RAY-nay too the-OO hay hoo-pe-RE-khoo-sa PAN-ta NOON froo-RAY-see tas kar-DEE-as hoo-MON', gloss: 'And the peace of God, which surpasses all understanding, will guard your hearts', note: 'φρουρήσει is the main verb. ἡ ὑπερέχουσα is a participle.', href: '/lexicon/G5432' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 7, which verb is the main verb?', answer: 'φρουρήσει, will guard.' },
      { prompt: 'What is ἡ ὑπερέχουσα?', answer: 'A participle with the article: that surpasses. It describes the peace. It is not the main verb.' },
      { prompt: 'What case is τοῦ θεοῦ?', answer: 'Genitive: the peace of God.' },
    ],
  }
}

function notThatISpeak(): CourseLesson {
  return {
    slug: 'syn-not-that-i-speak',
    title: 'Not that I speak of being in need',
    aim: 'Keep λέγω inside οὐχ ὅτι, and hear the participle ἐνδυναμοῦντι as the one who strengthens.',
    practices: ['οὐχ ὅτι λέγω, not that I speak', 'ἰσχύω is the main verb of verse 13'],
    passage: { reference: 'Philippians 4:11–13', href: read('Philippians', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Not that, and the one who strengthens',
        body: 'ἔμαθον is the main verb of verse 11: I have learned to be content. λέγω sits inside οὐχ ὅτι: not that I speak of being in need. A verb inside ὅτι is not the main verb. εἶναι is an infinitive with αὐτάρκης: to be content. In verse 12, οἶδα is the main verb, and the infinitives ταπεινοῦσθαι and περισσεύειν are not. In verse 13, ἰσχύω is the main verb: I can do all things. ἐν τῷ ἐνδυναμοῦντί με is article plus participle: in the one who strengthens me. The participle is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Not that I am speaking of need',
        body: 'The ὅτι holds the speaking. The learning is the main clause, with γάρ.',
        lines: [
          { form: 'οὐχ ὅτι καθ’ ὑστέρησιν λέγω, ἐγὼ γὰρ ἔμαθον ἐν οἷς εἰμι αὐτάρκης εἶναι', sound: 'ookh HO-tee kath hoos-TE-ray-sin LE-go e-GO gar E-ma-thon en HOYS ee-MEE ow-TAR-kace EE-nahee', gloss: 'Not that I am speaking of being in need, for I have learned in whatever situation I am to be content', note: 'λέγω is inside ὅτι. ἔμαθον is the main verb. εἶναι is an infinitive.', href: '/lexicon/G3129' },
        ],
      },
      {
        title: 'I know how to be brought low',
        body: 'οἶδα governs the infinitives. They name what he knows how to do.',
        lines: [
          { form: 'οἶδα καὶ ταπεινοῦσθαι, οἶδα καὶ περισσεύειν', sound: 'OY-da kahee ta-pee-NOOS-thahee OY-da kahee pe-ris-SYOO-in', gloss: 'I know how to be brought low, and I know how to abound', note: 'οἶδα is the main verb. The infinitives are not.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'In the one who strengthens me',
        body: 'The participle with the article is the person in whom he is strong. The finite verb is ἰσχύω.',
        lines: [
          { form: 'πάντα ἰσχύω ἐν τῷ ἐνδυναμοῦντί με', sound: 'PAN-ta is-KHOO-o en to en-doo-na-MOON-tee me', gloss: 'I can do all things through him who strengthens me', note: 'ἰσχύω is the main verb. ἐνδυναμοῦντι is a participle.', href: '/lexicon/G2480' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 11, which verb is the main verb?', answer: 'ἔμαθον, I have learned. λέγω is inside οὐχ ὅτι.' },
      { prompt: 'What is εἶναι in verse 11?', answer: 'An infinitive: to be content. It is not the main verb.' },
      { prompt: 'In verse 13, what is ἐνδυναμοῦντι?', answer: 'A participle with the article: the one who strengthens me. ἰσχύω is the main verb.' },
    ],
  }
}

export const greekSyntaxLessons: CourseLesson[] = [
  beginningOfTheGospel(),
  whoWillPrepare(),
  theOneWhoBaptizes(),
  strongerThanI(),
  asHeCameUp(),
  theSpiritDrivesHimOut(),
  afterJohnWasArrested(),
  theyLeftTheNets(),
  heWasTeaching(),
  whenEveningHadCome(),
  soThatIMayPreach(),
  ifYouWill(),
  soThatYouMayKnow(),
  thoseWhoAreWell(),
  whatIsNotLawful(),
  lordOfTheSabbath(),
  inOrderToAccuse(),
  thatTheyMightBeWithHim(),
  ifAKingdomIsDivided(),
  whoeverDoesTheWill(),
  soThatTheyMaySee(),
  whoThenIsThis(),
  thatYouLayYourHands(),
  whoTouchedMe(),
  heChargedThem(),
  sendThemAway(),
  nothingOutside(),
  tellNoOne(),
  theSonOfManMust(),
  itIsGoodThatWeAreHere(),
  whatMustIDo(),
  heWouldNotAllow(),
  ifWeSayFromHeaven(),
  greaterThanThese(),
  theOneWhoEndures(),
  removeThisCup(),
  whichIsTranslated(),
  soThatTheyMightAnoint(),
  soThatYouMayHaveFellowship(),
  godIsLight(),
  ifWeSay(),
  soThatYouMayNotSin(),
  byThisWeKnow(),
  ifAnyoneLovesTheWorld(),
  thatItMightBecomePlain(),
  thatWeShouldBeCalled(),
  thatWeShouldLove(),
  weKnowThatWeHavePassed(),
  thisIsHisCommandment(),
  soThatWeMightLive(),
  thatYouMayKnow(),
  paulAndTimothy(),
  iThankMyGod(),
  thatYourLoveMayAbound(),
  heDidNotConsider(),
  soThatEveryKnee(),
  theOneWhoWorks(),
  thatIMayGainChrist(),
  toKnowHim(),
  thePeaceOfGod(),
  notThatISpeak(),
]
