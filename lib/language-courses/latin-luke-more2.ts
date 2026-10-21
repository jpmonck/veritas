import type { CourseLesson } from './types'

export const latinLukeMore2Lessons: CourseLesson[] = [
  {
    slug: 'luke-more2-8-1',
    title: 'Women who provided for Jesus',
    aim: 'Learn to recognize the imperfect tense in the Latin narrative and see how it describes ongoing action.',
    practices: ['Identify the imperfect forms in the verse.', 'Distinguish imperfect from perfect in context.'],
    passage: { reference: 'Luke 8:1–3', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect tense', body: 'The imperfect tense in Latin expresses an action that was ongoing, habitual, or incomplete in the past. It is often translated with \'was doing\' or \'used to do\'. In this passage, forms like \'faciebat\' and \'ministrabant\' show continuous or repeated action. Allen and Greenough notes that the imperfect is used for description and background.' },
    ],
    steps: [
      {
        title: 'Spot the imperfect',
        body: 'Look at the verb \'faciebat\' in verse 1. It is third person singular imperfect active indicative from \'facere\' (to do/make). The imperfect marker \'-ba-\' is clear.',
        lines: [
          { form: 'faciebat', sound: 'fah-chee-EH-baht', gloss: 'he was doing / he used to do' },
        ],
      },
      {
        title: 'Another imperfect',
        body: 'In verse 3, \'ministrabant\' is third person plural imperfect active indicative from \'ministrare\' (to serve, provide). The ending \'-bant\' signals imperfect.',
        lines: [
          { form: 'ministrabant', sound: 'mee-nee-STRAH-bahnt', gloss: 'they were serving / providing' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is \'faciebat\' and what does it indicate?', answer: 'It is imperfect, indicating ongoing or habitual past action: \'he was doing\'.' },
      { prompt: 'How is the imperfect of \'ministrare\' formed in the third person plural?', answer: 'By adding \'-bant\' to the present stem \'ministra-\', giving \'ministrabant\'.' },
    ],
  },
  {
    slug: 'luke-more2-8-4',
    title: 'The sower and the seed',
    aim: 'Recognize the perfect tense in narrative and see how it reports completed action.',
    practices: ['Find perfect forms in the parable.', 'Contrast perfect with imperfect.'],
    passage: { reference: 'Luke 8:4–8', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The perfect tense', body: 'The perfect tense in Latin expresses a completed action in the past. It is often translated with simple past (\'he went out\', \'it fell\'). In this parable, forms like \'exiit\' and \'cecidit\' are perfect and move the story forward. Bennett explains that the perfect is the tense of completed action.' },
    ],
    steps: [
      {
        title: 'A perfect verb',
        body: 'In verse 5, \'exiit\' is third person singular perfect active indicative from \'exire\' (to go out). The perfect stem \'exi-\' plus \'-it\' gives \'he went out\'.',
        lines: [
          { form: 'Exiit', sound: 'EK-see-eet', gloss: 'he went out' },
        ],
      },
      {
        title: 'Another perfect',
        body: 'Also in verse 5, \'cecidit\' is third person singular perfect active indicative from \'cadere\' (to fall). The reduplicated perfect stem \'cecid-\' plus \'-it\' means \'it fell\'.',
        lines: [
          { form: 'cecidit', sound: 'CHEH-chee-deet', gloss: 'it fell' },
        ],
      },
      {
        title: 'The word autem',
        body: 'In verse 4, \'autem\' is a postpositive conjunction meaning \'but\' or \'however\'. It often marks a slight contrast or transition.',
        lines: [
          { form: 'Cum autem', sound: 'koom OW-tehm', gloss: 'but when / and when' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is \'cecidit\' and what does it mean?', answer: 'It is perfect, meaning \'it fell\' (completed action).' },
      { prompt: 'How does the perfect differ from the imperfect in narrative?', answer: 'The perfect reports completed events, while the imperfect describes ongoing or repeated background action.' },
    ],
  },
  {
    slug: 'luke-more2-8-9',
    title: 'Why Jesus taught in parables',
    aim: 'Learn the perfect passive with \'datum est\' and how it names a gift.',
    practices: ['Identify the perfect passive construction.', 'Understand the dative of the recipient with \'datum est\'.'],
    passage: { reference: 'Luke 8:9–10', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The perfect passive', body: 'The phrase \'datum est\' is the neuter perfect passive participle \'datum\' with the form of \'esse\'. With the dative \'vobis\' it means \'it has been given to you\'. Allen and Greenough treats the dative as the case of the person to whom something is given.' },
    ],
    steps: [
      {
        title: 'The construction',
        body: 'In verse 10, \'vobis datum est\' combines the dative \'vobis\' (to you) with the neuter perfect passive participle \'datum\' and \'est\' (is). Literally \'it has been given to you\'.',
        lines: [
          { form: 'Vobis datum est', sound: 'VOH-bees DAH-toom ehst', gloss: 'it has been given to you' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'The phrase \'datum est nosse\' uses the perfect passive \'datum est\' with the infinitive \'nosse\' (to know). Together: \'it has been given to know\'.',
        lines: [
          { form: 'datum est nosse', sound: 'DAH-toom ehst NOHS-seh', gloss: 'it has been given to know' },
        ],
      },
      {
        title: 'The word autem',
        body: 'In verse 9, \'autem\' is a postpositive conjunction meaning \'but\' or \'however\'. It often marks a slight contrast or transition.',
        lines: [
          { form: 'Interrogabant autem', sound: 'een-teh-roh-GAH-bahnt OW-tehm', gloss: 'but they were asking' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does \'vobis datum est\' mean literally?', answer: 'It means \'it has been given to you\'.' },
      { prompt: 'What case is \'vobis\' and why?', answer: 'It is dative, indicating the recipients to whom the gift is given.' },
    ],
  },
  {
    slug: 'luke-more2-8-11',
    title: 'The seed explained',
    aim: 'Recognize the relative pronoun \'qui\' and its agreement with the antecedent.',
    practices: ['Match relative pronouns to their antecedents.', 'Translate \'qui\' clauses in context.'],
    passage: { reference: 'Luke 8:11–15', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The relative pronoun', body: 'The relative pronoun \'qui, quae, quod\' introduces a relative clause and agrees with its antecedent in gender and number, but its case is determined by its function in the clause. In this passage, \'qui\' refers to groups of people (masculine plural) and introduces explanations of the parable. Bennett provides a clear summary of relative pronoun agreement.' },
    ],
    steps: [
      {
        title: 'A relative clause',
        body: 'In verse 12, \'Qui autem secus viam\' begins a relative clause. \'Qui\' is masculine nominative plural, referring to \'hi\' (these) understood from context. It means \'those who are along the way\'.',
        lines: [
          { form: 'Qui autem secus viam', sound: 'kwee OW-tehm SEH-koos VEE-ahm', gloss: 'but those who are along the way' },
        ],
      },
      {
        title: 'Another relative',
        body: 'In verse 13, \'qui supra petram\' uses \'qui\' again, masculine nominative plural, meaning \'those who are on the rock\'.',
        lines: [
          { form: 'qui supra petram', sound: 'kwee SOO-prah PEH-trahm', gloss: 'those who are on the rock' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun \'qui\' agree with in gender and number?', answer: 'It agrees with its antecedent, here masculine plural, referring to people.' },
      { prompt: 'What case is \'qui\' in \'Qui autem secus viam\' and why?', answer: 'It is nominative because it is the subject of the relative clause.' },
    ],
  },
  {
    slug: 'luke-more2-8-16',
    title: 'A lamp set on a stand',
    aim: 'Learn to read a purpose clause with ut and the present participle intrantes.',
    practices: ['Say the purpose clause aloud and name the verb it depends on.', 'Find the participle that describes the people entering.'],
    passage: { reference: 'Luke 8:16–21', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'In \'ut intrantes videant lumen\' the word ut introduces the purpose: so that those entering may see the light. The verb videant is present subjunctive. Latin often uses ut with the subjunctive for purpose, as Allen and Greenough describes.' },
    ],
    steps: [
      {
        title: 'The main action',
        body: 'The lamp is not hidden but placed on a stand. The main verb is ponit, \'he places\'. The word autem marks a contrast with what came before.',
        lines: [
          { form: 'Nemo autem lucernam accendens', sound: 'NEH-moh OW-tehm loo-CHER-nahm aht-CHEN-dens', gloss: 'No one, however, lighting a lamp' },
          { form: 'sed supra candelabrum ponit', sound: 'sed SOO-prah kan-deh-LAH-broom POH-neet', gloss: 'but he places it above the lampstand' },
        ],
      },
      {
        title: 'The purpose',
        body: 'The clause with ut tells why the lamp is placed there. The subjunctive videant expresses the purpose.',
        lines: [
          { form: 'ut intrantes videant lumen', sound: 'oot een-TRAHN-tehs WEE-deh-ahnt LOO-men', gloss: 'so that those entering may see the light' },
        ],
      },
      {
        title: 'A reason with enim',
        body: 'The word enim gives the reason for what is said: \'for nothing is hidden\'. It stands after the first word of its clause.',
        lines: [
          { form: 'Non est enim occultum', sound: 'nohn est EH-neem ok-KOOL-toom', gloss: 'for nothing is hidden' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut introduce in this verse?', answer: 'It introduces a purpose clause: so that those entering may see the light.' },
      { prompt: 'What form is videant?', answer: 'It is present subjunctive, used here for purpose.' },
      { prompt: 'What does enim add to its clause?', answer: 'It gives the reason, glossed \'for\'.' },
    ],
  },
  {
    slug: 'luke-more2-8-22',
    title: 'Crossing the lake',
    aim: 'Notice an ablative absolute and a present participle in a narrative sentence.',
    practices: ['Read the ablative absolute aloud and say what it describes.', 'Identify the participle that agrees with illis.'],
    passage: { reference: 'Luke 8:22–25', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'In \'navigantibus illis\' the noun and participle stand apart in the ablative: \'while they were sailing\'. This construction sets the time for the main verb obdormivit, \'he fell asleep\'.' },
    ],
    steps: [
      {
        title: 'While they sail',
        body: 'The participle navigantibus agrees with illis in the ablative plural. Together they give the circumstances. The word autem marks the next step in the story.',
        lines: [
          { form: 'Factum est autem in una dierum', sound: 'FAHK-toom est OW-tem een OO-nah DEE-eh-room', gloss: 'It came to pass, however, on one of the days' },
          { form: 'Et navigantibus illis', sound: 'et nah-vee-GAHN-tee-boos EEL-lees', gloss: 'And while they were sailing' },
        ],
      },
      {
        title: 'The storm arises',
        body: 'The main verb obdormivit means \'he fell asleep\'. Then the storm comes down on the lake.',
        lines: [
          { form: 'obdormivit', sound: 'ob-dor-MEE-veet', gloss: 'he fell asleep' },
          { form: 'descendit procella venti in stagnum', sound: 'deh-SHEN-deet pro-TCHEL-lah VEN-tee een STAH-nyoom', gloss: 'a storm of wind came down on the lake' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ablative absolute \'navigantibus illis\' mean?', answer: 'It means \'while they were sailing\' and sets the time for the main verb.' },
      { prompt: 'Which word is the main verb in the clause about sleep?', answer: 'Obdormivit, \'he fell asleep\'.' },
    ],
  },
  {
    slug: 'luke-more2-8-26',
    title: 'A man from the tombs',
    aim: 'Recognize a relative clause with qui and the imperfect tense in description.',
    practices: ['Read the relative clause and name its antecedent.', 'Point out the imperfect verb that describes past habit.'],
    passage: { reference: 'Luke 8:26–29', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clause with qui', body: 'The clause \'qui habebat dæmonium\' describes the man. The relative pronoun qui agrees with vir quidam, and the imperfect habebat tells what he had over a period of time.' },
    ],
    steps: [
      {
        title: 'The man described',
        body: 'Vir quidam is \'a certain man\'. The relative clause beginning with qui adds detail about him.',
        lines: [
          { form: 'occurrit illi vir quidam', sound: 'ok-KOOR-reet EEL-lee veer KWEE-dahm', gloss: 'a certain man met him' },
          { form: 'qui habebat dæmonium', sound: 'kwee hah-BEH-baht deh-MOH-nee-oom', gloss: 'who had a demon' },
        ],
      },
      {
        title: 'Past habit',
        body: 'The imperfect arripiebat describes what happened repeatedly: \'he would seize him\'. The word enim gives the reason.',
        lines: [
          { form: 'Multis enim temporibus arripiebat illum', sound: 'MOOL-tees EH-neem tem-POH-ree-boos ar-ree-pee-EH-baht EEL-loom', gloss: 'For many times it would seize him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun qui refer to?', answer: 'It refers to vir quidam, the certain man who met Jesus.' },
      { prompt: 'Why is arripiebat imperfect?', answer: 'It describes repeated past action: the demon would seize him many times.' },
    ],
  },
  {
    slug: 'luke-more2-8-30',
    title: 'The name and the herd',
    aim: 'See how a question is asked and how a purpose clause follows rogabant.',
    practices: ['Read the question aloud and note the word order.', 'Find the subjunctive verb in the clause after rogabant.'],
    passage: { reference: 'Luke 8:30–33', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Questions and purpose after rogabant', body: 'The question \'Quod tibi nomen est?\' asks \'What is your name?\' The verb rogabant, \'they were asking\', is followed by ut with a subjunctive to show what they asked for: ut permitteret, \'that he permit\'.' },
    ],
    steps: [
      {
        title: 'Asking the name',
        body: 'Quod is the interrogative adjective agreeing with nomen. Tibi is \'to you\'. The word autem marks the next step in the story.',
        lines: [
          { form: 'Interrogavit autem illum Jesus', sound: 'een-teh-roh-GAH-veet OW-tem EEL-loom YEH-soos', gloss: 'Jesus, however, questioned him' },
          { form: 'Quod tibi nomen est?', sound: 'kwod TEE-bee NOH-men est', gloss: 'What is your name?' },
        ],
      },
      {
        title: 'What they asked',
        body: 'After rogabant the purpose is expressed with ut and the subjunctive permitteret.',
        lines: [
          { form: 'rogabant eum, ut permitteret eis in illos ingredi', sound: 'roh-GAH-bahnt EH-oom oot per-MEET-teh-reht EH-ees een EEL-lohs een-GREH-dee', gloss: 'they were asking him to permit them to enter into them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is nomen in the question?', answer: 'It is nominative, the subject of est, with quod agreeing with it.' },
      { prompt: 'What mood is permitteret and why?', answer: 'It is subjunctive because it follows ut after rogabant in a clause of purpose or request.' },
    ],
  },
  {
    slug: 'luke-more2-8-34',
    title: 'The herdsmen flee and report',
    aim: 'Recognize the Latin perfect tense in narrative verbs and see how it moves a story forward.',
    practices: ['Say the perfect forms aloud with the correct stress.', 'Match each perfect verb to its subject in the verse.'],
    passage: { reference: 'Luke 8:34–39', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect tense in narrative', body: 'Latin often uses the perfect for completed past actions in a story. Forms like viderunt, fugerunt, and nuntiaverunt are third person plural perfect. The ending -erunt marks the perfect. Allen and Greenough notes that the perfect is common in historical narrative.' },
    ],
    steps: [
      {
        title: 'Hear the perfect endings',
        body: 'These verbs end in -erunt, a perfect ending for they.',
        lines: [
          { form: 'viderunt', sound: 'vee-DEH-roont', gloss: 'they saw' },
          { form: 'fugerunt', sound: 'foo-JEH-roont', gloss: 'they fled' },
          { form: 'nuntiaverunt', sound: 'noon-tsah-VEH-roont', gloss: 'they reported' },
        ],
      },
      {
        title: 'See the perfect in a phrase',
        body: 'The phrase qui pascebant uses an imperfect, but the main verbs are perfect.',
        lines: [
          { form: 'Quod ut viderunt factum', sound: 'kwod oot vee-DEH-roont FAHK-toom', gloss: 'when they saw what had happened' },
          { form: 'qui pascebant', sound: 'kwee pah-SHEH-bahnt', gloss: 'those who were feeding' },
          { form: 'Exierunt autem videre', sound: 'ek-see-EH-roont OW-tem vee-DEH-reh', gloss: 'but they went out to see' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are viderunt, fugerunt, and nuntiaverunt?', answer: 'They are perfect tense, third person plural.' },
      { prompt: 'Which verb in the phrase qui pascebant is not perfect?', answer: 'Pascebant is imperfect, showing ongoing past action.' },
    ],
  },
  {
    slug: 'luke-more2-8-40',
    title: 'The crowd waits and a woman touches',
    aim: 'Notice the imperfect tense for ongoing or repeated past action.',
    practices: ['Identify imperfect forms by their -ba- or -eba- endings.', 'Contrast imperfect with perfect in the same verse.'],
    passage: { reference: 'Luke 8:40–45', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect tense', body: 'The imperfect describes past action as ongoing, habitual, or in progress. Endings like -bant and -bat signal it. Bennett explains that the imperfect often sets a scene or describes a state.' },
    ],
    steps: [
      {
        title: 'Hear the imperfect endings',
        body: 'These forms show ongoing past action.',
        lines: [
          { form: 'exspectantes', sound: 'ek-spek-TAHN-tehs', gloss: 'waiting' },
          { form: 'comprimebatur', sound: 'kom-pree-meh-BAH-toor', gloss: 'was being pressed' },
          { form: 'moriebatur', sound: 'mo-ree-eh-BAH-toor', gloss: 'was dying' },
        ],
      },
      {
        title: 'See imperfect in context',
        body: 'The crowd was waiting and the woman was suffering over time.',
        lines: [
          { form: 'erunt enim omnes exspectantes eum', sound: 'EH-roont EH-neem OM-nehs ek-spek-TAHN-tehs EH-oom', gloss: 'for they were all waiting for him' },
          { form: 'a turba comprimebatur', sound: 'ah TOOR-bah kom-pree-meh-BAH-toor', gloss: 'was being pressed by the crowd' },
          { form: 'Factum est autem cum rediisset Jesus', sound: 'FAHK-toom est OW-tem koom reh-dee-EES-set YEH-soos', gloss: 'but it happened when Jesus had returned' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperfect tense typically show?', answer: 'It shows past action as ongoing, repeated, or in progress.' },
      { prompt: 'Which form in the verse is imperfect and means \'was being pressed\'?', answer: 'Comprimebatur is imperfect.' },
    ],
  },
  {
    slug: 'luke-more2-8-46',
    title: 'Jesus asks who touched him',
    aim: 'Recognize the perfect tense in first person and its use in direct speech.',
    practices: ['Find the first person perfect verb in the verse.', 'Note how the perfect can express a completed action with present relevance.'],
    passage: { reference: 'Luke 8:46–48', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'First person perfect', body: 'The form novi is a first person perfect meaning \'I have known\' or \'I know.\' Tetigit is third person perfect. In direct speech, the perfect often states a completed act. Allen and Greenough treats novi as a perfect with present force.' },
    ],
    steps: [
      {
        title: 'Hear the perfect forms',
        body: 'These verbs are perfect tense.',
        lines: [
          { form: 'Tetigit', sound: 'TEH-tee-jeet', gloss: 'he touched' },
          { form: 'novi', sound: 'NO-vee', gloss: 'I have known' },
          { form: 'exiisse', sound: 'ek-see-EES-seh', gloss: 'to have gone out' },
        ],
      },
      {
        title: 'See perfect in speech',
        body: 'Jesus speaks of a completed touch and his own knowledge.',
        lines: [
          { form: 'Tetigit me aliquis', sound: 'TEH-tee-jeet meh AH-lee-kwees', gloss: 'someone touched me' },
          { form: 'ego novi virtutem de me exiisse', sound: 'EH-go NO-vee veer-TOO-tem deh meh ek-see-EES-seh', gloss: 'I know that power has gone out from me' },
          { form: 'Videns autem mulier', sound: 'VEE-dens OW-tem MOO-lee-er', gloss: 'but the woman, seeing' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is novi and what does it mean here?', answer: 'It is perfect, meaning \'I have known\' or \'I know.\'' },
      { prompt: 'Which word is the third person perfect meaning \'he touched\'?', answer: 'Tetigit is the third person perfect.' },
    ],
  },
  {
    slug: 'luke-more2-8-49',
    title: 'Do not fear, only believe',
    aim: 'Learn the negative imperative with noli and nolite.',
    practices: ['Identify the negative command forms noli and nolite.', 'Match each negative command to its verb.'],
    passage: { reference: 'Luke 8:49–56', href: '/word/read?book=Luke&chapter=8&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Negative commands with noli and nolite', body: 'Latin expresses a negative command with noli (singular) or nolite (plural) plus an infinitive. Here noli vexare means \'do not trouble\' and nolite flere means \'do not weep.\' Bennett describes this as a common way to forbid an action.' },
    ],
    steps: [
      {
        title: 'Hear the negative commands',
        body: 'Noli is singular; nolite is plural.',
        lines: [
          { form: 'noli vexare', sound: 'NO-lee vek-SAH-reh', gloss: 'do not trouble' },
          { form: 'Noli timere', sound: 'NO-lee tee-MEH-reh', gloss: 'do not fear' },
          { form: 'Nolite flere', sound: 'NO-lee-teh FLEH-reh', gloss: 'do not weep' },
        ],
      },
      {
        title: 'See the command in context',
        body: 'The negative command is followed by an infinitive.',
        lines: [
          { form: 'noli vexare illum', sound: 'NO-lee vek-SAH-reh EEL-loom', gloss: 'do not trouble him' },
          { form: 'Jesus autem, audito hoc verbo', sound: 'YEH-soos OW-tem ow-DEE-toh hok VEHR-boh', gloss: 'but Jesus, having heard this word' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say \'do not fear\' to one person in Latin?', answer: 'Use noli timere.' },
      { prompt: 'What is the plural form of the negative command?', answer: 'Nolite is the plural negative command.' },
    ],
  },
  {
    slug: 'luke-more2-9-1',
    title: 'Two nouns joined by et',
    aim: 'Read a pair of nouns joined by et and see how each keeps its own case.',
    practices: ['Say the pair virtutem et potestatem aloud, keeping the final -m light.', 'Find the second noun that et links to virtutem.'],
    passage: { reference: 'Luke 9:1–2', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Et links equals', body: 'Et joins two words of the same kind and case. In virtutem et potestatem both nouns are accusative, the object of dedit. The preposition super then takes omnia dæmonia. Latin often pairs near-synonyms this way; Bennett notes that et may join words as well as clauses.' },
    ],
    steps: [
      {
        title: 'The object pair',
        body: 'Dedit takes one object made of two nouns. Both are accusative singular.',
        lines: [
          { form: 'virtutem', sound: 'veer-TOO-tem', gloss: 'power', note: 'accusative, object of dedit' },
          { form: 'et', sound: 'et', gloss: 'and' },
          { form: 'potestatem', sound: 'po-tes-TAH-tem', gloss: 'authority', note: 'accusative, paired with virtutem' },
        ],
      },
      {
        title: 'Over all the demons',
        body: 'Super here means over or upon, and its noun is accusative plural.',
        lines: [
          { form: 'super omnia dæmonia', sound: 'SOO-per OM-nee-ah DEH-mo-nee-ah', gloss: 'over all the demons', note: 'super with the accusative' },
        ],
      },
      {
        title: 'The opening word',
        body: 'The sentence begins with a form of convocatis and the word autem.',
        lines: [
          { form: 'Convocatis autem', sound: 'kon-vo-KAH-tees OW-tem', gloss: 'and when he had called together', note: 'autem is a connecting particle, here glossed \'and\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are virtutem and potestatem, and why?', answer: 'Both are accusative because they are the object of dedit.' },
      { prompt: 'What does et do between the two nouns?', answer: 'It joins two nouns of the same case as a pair.' },
    ],
  },
  {
    slug: 'luke-more2-9-3',
    title: 'Commands in the perfect form',
    aim: 'Recognise a negative command built with ne and a perfect verb form.',
    practices: ['Say tuleritis and exeatis aloud and compare their endings.', 'Point out the ne that opens the prohibition.'],
    passage: { reference: 'Luke 9:3–5', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne with a perfect form', body: 'A prohibition can use ne with a perfect form in -eritis: ne exeatis. The same shape appears in tuleritis and intraveritis. Do not read these as past events; in this setting they give orders. Allen and Greenough treat this as a prohibition.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'Ne comes first, then the verb. The verb names the action to be avoided.',
        lines: [
          { form: 'ne exeatis', sound: 'ek-seh-AH-tees', gloss: 'do not go out', note: 'ne with a perfect form used as a command' },
        ],
      },
      {
        title: 'Two more of the same shape',
        body: 'The same ending appears in other verbs of the sentence.',
        lines: [
          { form: 'tuleritis', sound: 'too-LEH-ree-tees', gloss: 'you have carried', note: 'here in a prohibition: carry nothing' },
          { form: 'intraveritis', sound: 'een-trah-veh-REE-tees', gloss: 'you have entered', note: 'here: into whatever house you enter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ne add to exeatis?', answer: 'It makes the command negative: do not go out.' },
      { prompt: 'Should tuleritis be read as a past event here?', answer: 'No, it gives an order in this setting.' },
    ],
  },
  {
    slug: 'luke-more2-9-6',
    title: 'Present participles in -antes',
    aim: 'Read a present participle ending in -antes as an action going on alongside the main verb.',
    practices: ['Say evangelizantes and curantes and note the shared ending.', 'Link each participle to the subject circuibant.'],
    passage: { reference: 'Luke 9:6–9', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: '-antes describes ongoing action', body: 'The ending -antes marks a present participle, plural, describing people doing something at the time. In circuibant ... evangelizantes et curantes the participles tell how the disciples went about. Bennett calls this a participle used like a descriptive clause.' },
    ],
    steps: [
      {
        title: 'Going about and preaching',
        body: 'The main verb is circuibant; the participles add what they were doing.',
        lines: [
          { form: 'circuibant', sound: 'cheer-KWEE-bahnt', gloss: 'they were going about', note: 'main verb' },
          { form: 'evangelizantes', sound: 'eh-vahn-jeh-lee-DZAHN-tes', gloss: 'preaching the good news', note: 'present participle, plural' },
          { form: 'curantes', sound: 'koo-RAHN-tes', gloss: 'healing', note: 'present participle, plural' },
        ],
      },
      {
        title: 'Everywhere',
        body: 'A short adverb closes the sentence.',
        lines: [
          { form: 'ubique', sound: 'oo-BEE-kweh', gloss: 'everywhere' },
        ],
      },
      {
        title: 'The connecting word',
        body: 'The sentence opens with egressi and autem.',
        lines: [
          { form: 'Egressi autem', sound: 'eh-GREHS-see OW-tem', gloss: 'and having gone out', note: 'autem is a connecting particle, here glossed \'and\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do evangelizantes and curantes share?', answer: 'Both are present participles ending in -antes, plural.' },
      { prompt: 'Which word is the main verb of the sentence?', answer: 'Circuibant, they were going about.' },
    ],
  },
  {
    slug: 'luke-more2-9-10',
    title: 'Cum with a perfect form',
    aim: 'Read cum plus a perfect verb as a clause of time.',
    practices: ['Say quod cum cognovissent and pause after cum.', 'Name the subject of cognovissent.'],
    passage: { reference: 'Luke 9:10–11', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum marking time', body: 'Cum with a verb form can set the time of the main clause: quod cum cognovissent, when the crowds had learned this. The form cognovissent is perfect in shape and names what happened first. Allen and Greenough list cum among the words that introduce time clauses.' },
    ],
    steps: [
      {
        title: 'When they had learned',
        body: 'The cum clause comes first; the main verb follows.',
        lines: [
          { form: 'Quod cum cognovissent', sound: 'kwod koom ko-nyo-WEES-sent', gloss: 'when they had learned this', note: 'cum with a perfect form' },
          { form: 'turbæ', sound: 'TOOR-beh', gloss: 'the crowds', note: 'subject of cognovissent' },
        ],
      },
      {
        title: 'What followed',
        body: 'The main clause tells what happened after.',
        lines: [
          { form: 'secutæ sunt', sound: 'seh-KOO-teh', gloss: 'followed', note: 'main verb' },
          { form: 'illum', sound: 'EEL-loom', gloss: 'him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum add to cognovissent?', answer: 'It makes the clause a statement of time: when they had learned.' },
      { prompt: 'Who is the subject of cognovissent?', answer: 'Turbæ, the crowds.' },
    ],
  },
  {
    slug: 'luke-more2-9-12',
    title: 'The disciples ask Jesus to send the crowd away',
    aim: 'Read the request of the twelve and notice how a purpose clause is built with ut and a subjunctive verb.',
    practices: ['Say the soft c in accedentes and the t-ch in fecerunt.', 'Read the whole request aloud, keeping the stress on the penult where it belongs.'],
    passage: { reference: 'Luke 9:12–17', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A purpose clause with ut', body: 'Latin often states a purpose with ut and a verb in the subjunctive. In this verse the disciples ask Jesus to dismiss the crowds so that they may go and find food. The ut clause names what they want to happen, not what is happening. The same pattern returns in the feeding account, so watch for ut each time.' },
    ],
    steps: [
      {
        title: 'Hear the request',
        body: 'The twelve come near and speak to Jesus. Read the clause slowly and let the t-ch of accedentes sound clearly.',
        lines: [
          { form: 'Dies autem cœperat declinare', sound: 'DEE-ehs OW-tem CHEH-peh-raht deh-klee-NAH-reh', gloss: 'but the day had begun to decline', note: 'autem is best glossed as but; cœperat is a pluperfect.' },
          { form: 'accedentes duodecim dixerunt illi', sound: 'aht-cheh-DEN-tehs doo-oh-DEH-cheem deek-SEH-roont EEL-lee', gloss: 'the twelve came near and said to him', note: 'accedentes is a participle, here describing the twelve as they approach.' },
          { form: 'Dimitte turbas', sound: 'dee-MEET-teh TOOR-bahs', gloss: 'dismiss the crowds', note: 'Dimitte is an imperative, a direct command.' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The ut clause tells what the crowds should do once dismissed. The verb divertant is subjunctive, which is how Latin marks a purpose after ut.',
        lines: [
          { form: 'ut euntes in castella villasque quæ circa sunt', sound: 'oot eh-OON-tehs een kahs-TEHL-lah veel-LAHS-kweh kweh CHEER-kah soont', gloss: 'so that going into the villages and towns that are around', note: 'The enclitic -que on villas joins the two nouns: villages and towns.' },
          { form: 'divertant, et inveniant escas', sound: 'dee-VEHR-tahnt eht een-VEH-nee-ahnt EHS-kahs', gloss: 'they may turn aside and find food', note: 'divertant and inveniant are subjunctive verbs under ut.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is divertant, and why?', answer: 'It is subjunctive because it follows ut in a purpose clause.' },
      { prompt: 'How does the ending -que on villas work?', answer: 'It joins villas to castella, giving villages and towns.' },
    ],
  },
  {
    slug: 'luke-more2-9-18',
    title: 'Who do the crowds say that I am',
    aim: 'See how an indirect question with quem and an infinitive reports what people say.',
    practices: ['Say Christum with a hard c and a short i.', 'Read the question aloud and mark the stressed syllable in interrogavit.'],
    passage: { reference: 'Luke 9:18–22', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Reporting a question', body: 'When Latin reports a question inside a statement, it keeps the question word and uses an infinitive phrase. Here the question word is quem and the phrase me esse follows dicunt: who do the crowds say that I am. The answer names a person with an accusative, Christum, after the verb of saying. English uses a different word order, so read the Latin as a whole clause.' },
    ],
    steps: [
      {
        title: 'The question put to the disciples',
        body: 'Jesus asks what the crowds are saying about him. The question word comes first and the reported verb follows.',
        lines: [
          { form: 'interrogavit illos, dicens', sound: 'een-teh-roh-GAH-veet EEL-lohs DEE-chehns', gloss: 'he questioned them, saying', note: 'dicens is a present participle, literally saying.' },
          { form: 'Quem me dicunt esse turbæ', sound: 'kwem meh DEE-koont EHS-seh TOOR-beh', gloss: 'who do the crowds say that I am', note: 'me esse is an infinitive phrase after dicunt: to be me.' },
        ],
      },
      {
        title: 'The answer of Simon',
        body: 'Simon answers with a title in the accusative. The hard c of Christum is k, not ch.',
        lines: [
          { form: 'Vos autem quem me esse dicitis', sound: 'vohs OW-tem kwem meh EHS-seh DEE-chee-tees', gloss: 'but you, who do you say that I am', note: 'autem marks the contrast with the crowds and is best glossed as but.' },
          { form: 'Christum Dei', sound: 'KREE-stoom DEH-ee', gloss: 'the Christ of God', note: 'Dei is the genitive of Deus, God.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Christum, and why?', answer: 'It is accusative because it is the complement after the verb of saying in the reported answer.' },
      { prompt: 'What does autem add in Vos autem?', answer: 'It marks a contrast: but you, as opposed to the crowds.' },
    ],
  },
  {
    slug: 'luke-more2-9-23',
    title: 'Taking up the cross daily',
    aim: 'Notice how a condition with si and an indicative verb states a general possibility.',
    practices: ['Say the g in abneget as a soft j sound.', 'Read the three commands in sequence without pausing between them.'],
    passage: { reference: 'Luke 9:23–27', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A condition with si', body: 'A condition can be opened with si, if. When the verb after si is indicative, the condition is presented as an open possibility. Here the condition is followed by three commands: deny yourself, take up your cross, and follow me. The commands are imperatives, while the si clause sets the scene.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The sentence begins with autem and then a general condition about anyone who wishes to come after Jesus.',
        lines: [
          { form: 'Dicebat autem ad omnes', sound: 'dee-CHEH-baht OW-tem ahd OHM-nehs', gloss: 'but he was saying to all', note: 'autem is best glossed as but; Dicebat is imperfect.' },
          { form: 'Si quis vult post me venire', sound: 'see kwees voolt pohst meh veh-NEE-reh', gloss: 'if anyone wishes to come after me', note: 'vult is present indicative; the condition is open.' },
          { form: 'abneget semetipsum', sound: 'ahb-NEH-jet seh-meh-TEEP-soom', gloss: 'let him deny himself', note: 'abneget is an imperative form; g before e sounds as j.' },
        ],
      },
      {
        title: 'The commands that follow',
        body: 'Three imperatives follow the condition. Read them as a series of instructions.',
        lines: [
          { form: 'et tollat crucem suam quotidie', sound: 'eht TOHL-laht KROO-chem SWAHM kwoh-TEE-dee-eh', gloss: 'and let him take up his cross daily', note: 'suam agrees with crucem, both feminine accusative.' },
          { form: 'et sequatur me', sound: 'eht seh-KWAH-toor meh', gloss: 'and let him follow me', note: 'sequatur is a deponent form with passive shape but active meaning.' },
        ],
      },
      {
        title: 'The reason given',
        body: 'The next verse opens with enim, which gives the reason for the commands.',
        lines: [
          { form: 'Qui enim voluerit animam suam salvam facere', sound: 'kwee EH-neem voh-LOO-eh-reet AH-nee-mahm SWAHM SAHL-vahm FAH-cheh-reh', gloss: 'for whoever wishes to save his life', note: 'enim is best glossed as for; it gives the reason.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si introduce here?', answer: 'It introduces a condition, if anyone wishes to come after me.' },
      { prompt: 'How is the g in abneget pronounced?', answer: 'As a soft j, because g before e is pronounced that way in ecclesiastical Latin.' },
    ],
  },
  {
    slug: 'luke-more2-9-28',
    title: 'The voice from the cloud',
    aim: 'Recognise a genitive absolute, where a noun and participle stand apart in the ablative to set the time.',
    practices: ['Say the gn in nesciens as ny.', 'Read the cloud scene aloud and keep the stress on the penult of obumbravit.'],
    passage: { reference: 'Luke 9:28–36', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A noun and participle in the ablative', body: 'Latin can set a noun and a participle in the ablative to mark the circumstances in which something happens. This is often called an ablative absolute when the pair is grammatically separate from the main sentence. In this passage the speaking and the cloud frame the moment of the voice. Read the pair as a clause of its own: while he was speaking, or as he spoke.' },
    ],
    steps: [
      {
        title: 'The cloud and the fear',
        body: 'The cloud comes while Jesus is speaking. The noun and participle stand in the ablative and are not the subject of the main verb.',
        lines: [
          { form: 'Hæc autem illo loquente', sound: 'ehk OW-tem EEL-loh loh-KWEN-teh', gloss: 'but while he was saying these things', note: 'illo loquente is the noun and participle pair in the ablative absolute.' },
          { form: 'facta est nubes, et obumbravit eos', sound: 'FAHK-tah est NOO-behs eht oh-oom-BRAH-veet eh-ohs', gloss: 'a cloud came about and overshadowed them', note: 'nubes is the subject of facta est.' },
        ],
      },
      {
        title: 'The voice',
        body: 'A voice comes from the cloud and names the Son. The participle dicens agrees with vox.',
        lines: [
          { form: 'Et vox facta est de nube, dicens', sound: 'eht vohks FAHK-tah est deh NOO-beh DEE-chehns', gloss: 'and a voice came from the cloud, saying', note: 'dicens is a present participle agreeing with vox.' },
          { form: 'Hic est Filius meus dilectus, ipsum audite', sound: 'heek est FEE-lee-oos MEH-oos dee-LEHK-toos EEP-soom ow-DEE-teh', gloss: 'this is my beloved Son, listen to him', note: 'audite is an imperative plural, addressed to the disciples.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of illo loquente?', answer: 'It is a noun and participle in the ablative setting the time: while he was speaking.' },
      { prompt: 'What case is ipsum, and why?', answer: 'It is accusative because it is the object of audite, listen to him.' },
    ],
  },
  {
    slug: 'luke-more2-9-37',
    title: 'A crowd meets Jesus at the foot of the mountain',
    aim: 'Read the scene of the boy and the spirit, and notice how a Latin noun names the one who acts.',
    practices: ['Say the ablative phrase descendentibus illis de monte aloud.', 'Match each form to its gloss before reading the note.'],
    passage: { reference: 'Luke 9:37–42', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The ablative with a participle', body: 'Latin can set a scene with a noun in the ablative and a participle agreeing with it: descendentibus illis de monte, \'while they were coming down from the mountain.\' The phrase gives the time of the main verb. English turns it into a clause with \'while.\'' },
    ],
    steps: [
      {
        title: 'Hear the scene set',
        body: 'The phrase descendentibus illis de monte hangs on the main verb occurrit. It tells when the crowd met him.',
        lines: [
          { form: 'Factum est autem in sequenti die', sound: 'FAHK-toom est OW-tem in seh-KWEN-tee DEE-eh', gloss: 'now it happened on the next day', note: 'autem is a connective, not omitted.' },
          { form: 'descendentibus illis', sound: 'deh-shen-DEN-tee-boos EEL-lees', gloss: 'while they were coming down', note: 'ablative plural with a present participle' },
          { form: 'de monte', sound: 'deh MON-teh', gloss: 'from the mountain' },
          { form: 'occurrit illis turba multa', sound: 'OK-koor-reet EEL-lees TOOR-bah MOOL-tah', gloss: 'a great crowd met them' },
        ],
      },
      {
        title: 'Name the sick boy',
        body: 'The father calls the boy unicus, an only child. The spirit seizes him and dashes him down.',
        lines: [
          { form: 'respice in filium meum', sound: 'REHS-pee-cheh een FEE-lee-oom MEH-oom', gloss: 'look upon my son' },
          { form: 'quia unicus est mihi', sound: 'KWEE-ah OO-nee-koos est MEE-hee', gloss: 'because he is my only one' },
          { form: 'spiritus apprehendit eum', sound: 'SPEE-ree-toos ap-pre-HEN-deet EH-oom', gloss: 'a spirit seizes him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ablative phrase descendentibus illis de monte tell you?', answer: 'It tells when the crowd met Jesus, namely while he and the others were coming down the mountain.' },
      { prompt: 'Who is unicus in this scene?', answer: 'The boy is the father\'s only son.' },
    ],
  },
  {
    slug: 'luke-more2-9-43',
    title: 'Jesus hands the boy back and speaks of his coming delivery',
    aim: 'See how a passive form is built and read the warning about the Son of Man.',
    practices: ['Say tradatur and velatum aloud, noting the -tur and -tum endings.', 'Read the whole sentence with enim and give it its gloss.'],
    passage: { reference: 'Luke 9:43–45', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The passive in -tur and the participle in -tum', body: 'A verb ending in -tur is passive: tradatur, \'he is to be handed over.\' A form ending in -tum with est or erat is a passive participle: velatum erat, \'it had been veiled.\' The ending carries the passive sense, not a separate word.' },
    ],
    steps: [
      {
        title: 'The boy is given back',
        body: 'Three verbs report what Jesus did. The last one, reddidit, means \'gave back.\'',
        lines: [
          { form: 'increpavit Jesus spiritum immundum', sound: 'een-kreh-PAH-veet YEH-soos SPEE-ree-toom eem-MOON-doom', gloss: 'Jesus rebuked the unclean spirit' },
          { form: 'sanavit puerum', sound: 'sah-NAH-veet POO-eh-room', gloss: 'he healed the boy' },
          { form: 'reddidit illum patri ejus', sound: 'RED-dee-deet EEL-loom PAH-tree EH-yoos', gloss: 'he gave him back to his father' },
        ],
      },
      {
        title: 'A passive warning',
        body: 'The passive tradatur names what will happen to the Son of Man. The crowd does not grasp the word.',
        lines: [
          { form: 'Stupebant autem omnes', sound: 'stoo-PEH-bahnt OW-tem OHM-nehs', gloss: 'all were amazed', note: 'autem is a connective, not omitted.' },
          { form: 'Filius enim hominis', sound: 'FEE-lee-oos EH-neem HOH-mee-nees', gloss: 'for the Son of Man', note: 'enim is a mild \'for\'' },
          { form: 'futurum est ut tradatur', sound: 'foo-TOO-room est oot trah-DAH-toor', gloss: 'it will come about that he is handed over' },
          { form: 'in manus hominum', sound: 'een MAH-noos HOH-mee-noom', gloss: 'into the hands of men' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -tur on tradatur show?', answer: 'It shows a passive sense: he is to be handed over.' },
      { prompt: 'What does velatum erat describe?', answer: 'It describes the word as having been veiled from the disciples.' },
    ],
  },
  {
    slug: 'luke-more2-9-46',
    title: 'An argument about who is greatest',
    aim: 'Read the quarrel and the child, and learn how Latin says \'whoever.\'',
    practices: ['Say quicumque twice, once for the child and once for Jesus.', 'Note the enim in the last sentence and give it a gloss.'],
    passage: { reference: 'Luke 9:46–50', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quicumque, \'whoever\'', body: 'The form quicumque joins qui, \'who,\' with -cumque, \'ever.\' It introduces a general condition: quicumque susceperit, \'whoever receives.\' The same form is used twice in this speech.' },
    ],
    steps: [
      {
        title: 'The thought and the child',
        body: 'A thought enters the disciples. Jesus sees it, takes a child, and sets him beside himself.',
        lines: [
          { form: 'Intravit autem cogitatio in eos', sound: 'een-TRAH-veet OW-tem koh-jee-TAH-tsee-oh een EH-ohs', gloss: 'but a thought entered them', note: 'autem is \'but\'' },
          { form: 'apprehendit puerum', sound: 'ap-pre-HEN-deet POO-eh-room', gloss: 'he took the child' },
          { form: 'statuit illum secus se', sound: 'STAH-too-eet EEL-loom SEH-koos seh', gloss: 'he set him beside himself' },
        ],
      },
      {
        title: 'Whoever receives',
        body: 'The word quicumque opens a general statement. The last line turns the argument around.',
        lines: [
          { form: 'Quicumque susceperit puerum istum', sound: 'kwee-KOOM-kweh soo-SHEH-peh-reet POO-eh-room EES-toom', gloss: 'whoever receives this child' },
          { form: 'in nomine meo, me recipit', sound: 'een NOH-mee-neh MEH-oh meh REH-chee-peet', gloss: 'in my name receives me' },
          { form: 'qui enim non est adversum vos', sound: 'kwee EH-neem non est ad-VER-soom vohs', gloss: 'for whoever is not against you', note: 'enim is \'for\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -cumque add to quicumque?', answer: 'It adds \'ever,\' making the word mean \'whoever.\'' },
      { prompt: 'What does enim mean in qui enim non est adversum vos?', answer: 'It means \'for\' and gives the reason for the command.' },
    ],
  },
  {
    slug: 'luke-more2-9-51',
    title: 'Jesus sets his face toward Jerusalem',
    aim: 'Read the journey south and the rebuke, and learn the future participle in -urus.',
    practices: ['Say iret and parerent aloud and compare their endings.', 'Find the two purpose clauses with ut.'],
    passage: { reference: 'Luke 9:51–56', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut and the imperfect subjunctive', body: 'A purpose clause uses ut with a subjunctive verb: ut iret, \'to go,\' ut parerent, \'to prepare for him.\' The subjunctive ending -ret or -rent marks the purpose after a past main verb.' },
    ],
    steps: [
      {
        title: 'Setting the face',
        body: 'The days are being completed, and Jesus fixes his face to go to Jerusalem.',
        lines: [
          { form: 'Factum est autem', sound: 'FAHK-toom est OW-tem', gloss: 'now it happened', note: 'autem is a connective, not omitted.' },
          { form: 'dum complerentur dies assumptionis ejus', sound: 'doom kom-pleh-REN-toor DEE-ehs as-soomp-tsee-OH-nees EH-yoos', gloss: 'while the days of his taking up were being completed' },
          { form: 'faciem suam firmavit', sound: 'FAH-chee-em SOO-ahm feer-MAH-veet', gloss: 'he set his face' },
          { form: 'ut iret in Jerusalem', sound: 'oot EE-ret een yeh-ROO-sah-lem', gloss: 'to go to Jerusalem', note: 'purpose with ut and a subjunctive' },
        ],
      },
      {
        title: 'A village refuses',
        body: 'He sends messengers ahead. The Samaritans do not receive him, and the disciples want fire from heaven.',
        lines: [
          { form: 'misit nuntios ante conspectum suum', sound: 'MEE-seet NOON-tsee-ohs AN-teh kon-SPEK-toom SOO-oom', gloss: 'he sent messengers ahead of him' },
          { form: 'ut parerent illi', sound: 'oot pah-REH-rent EEL-lee', gloss: 'to prepare for him' },
          { form: 'non receperunt eum', sound: 'non reh-cheh-PEH-roont EH-oom', gloss: 'they did not receive him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut iret express?', answer: 'It expresses purpose: he set his face in order to go to Jerusalem.' },
      { prompt: 'Why did the Samaritans not receive Jesus?', answer: 'Because his face was set toward Jerusalem.' },
    ],
  },
  {
    slug: 'luke-more2-9-57',
    title: 'Following with no fixed home',
    aim: 'Learn to read a purpose clause with ubi and a subjunctive verb.',
    practices: ['Say the phrase non habet ubi caput reclinet aloud, stressing HAbet.', 'Match ubi to its gloss \'where\' and note the subjunctive reclinet.'],
    passage: { reference: 'Luke 9:57–62', href: '/word/read?book=Luke&chapter=9&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ubi with the subjunctive', body: 'Ubi normally means \'where\' as a question word. Here it introduces a clause of purpose after a verb of not having: non habet ubi caput reclinet, \'he has nowhere to lay his head.\' The verb reclinet is subjunctive. Allen and Greenough notes that ubi can take the subjunctive in such clauses.' },
    ],
    steps: [
      {
        title: 'Hear the key clause',
        body: 'Read the clause slowly. The main verb is habet; the ubi clause tells what is missing.',
        lines: [
          { form: 'non habet', sound: 'non HA-bet', gloss: 'he does not have' },
          { form: 'ubi caput reclinet', sound: 'OO-bee KA-poot reh-KLEE-net', gloss: 'where he may lay his head', note: 'reclinet is subjunctive.' },
        ],
      },
      {
        title: 'Connect to the context',
        body: 'The sentence contrasts the foxes and birds with the Son of man.',
        lines: [
          { form: 'Vulpes foveas habent', sound: 'VOOL-pes FO-veh-as HA-bent', gloss: 'foxes have holes' },
          { form: 'Filius autem hominis', sound: 'FEE-lee-oos OW-tem HO-mee-nees', gloss: 'but the Son of man', note: 'autem is \'but, however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ubi introduce in non habet ubi caput reclinet?', answer: 'It introduces a clause of purpose: \'where he may lay his head.\'' },
      { prompt: 'What mood is reclinet?', answer: 'It is subjunctive.' },
    ],
  },
  {
    slug: 'luke-more2-10-1',
    title: 'The harvest and its workers',
    aim: 'Learn to read a purpose clause with ut and a subjunctive verb.',
    practices: ['Say the clause ut mittat operarios in messem suam aloud.', 'Identify the main verb rogate and the subjunctive mittat.'],
    passage: { reference: 'Luke 10:1–2', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the subjunctive', body: 'Ut can introduce a purpose clause: \'so that\' or \'to.\' After rogate, the clause ut mittat operarios in messem suam tells the purpose of the asking. The verb mittat is subjunctive. Bennett describes ut with the subjunctive as a common way to express purpose.' },
    ],
    steps: [
      {
        title: 'Read the command and purpose',
        body: 'The main verb is an imperative; the ut clause depends on it.',
        lines: [
          { form: 'Rogate ergo dominum messis', sound: 'ro-GA-te ER-go DO-mee-noom MES-sees', gloss: 'therefore ask the lord of the harvest', note: 'ergo is \'therefore\'.' },
          { form: 'ut mittat operarios in messem suam', sound: 'oot MEET-tat o-peh-RA-ree-os in MES-sem SOO-am', gloss: 'that he may send workers into his harvest', note: 'mittat is subjunctive.' },
        ],
      },
      {
        title: 'See the contrast',
        body: 'The sentence sets a large harvest against few workers.',
        lines: [
          { form: 'Messis quidem multa', sound: 'MES-sees KWEE-dem MOOL-ta', gloss: 'the harvest indeed is great', note: 'quidem is \'indeed\'.' },
          { form: 'operarii autem pauci', sound: 'o-peh-RA-ree-ee OW-tem POW-chee', gloss: 'but the workers are few', note: 'autem is \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut introduce in ut mittat operarios?', answer: 'It introduces a purpose clause: \'that he may send workers.\'' },
      { prompt: 'What mood is mittat?', answer: 'It is subjunctive.' },
    ],
  },
  {
    slug: 'luke-more2-10-3',
    title: 'Peace on a house',
    aim: 'Learn to read a future condition with si and the future tense.',
    practices: ['Say the clause si ibi fuerit filius pacis aloud.', 'Note the future perfect fuerit and the future requiescet.'],
    passage: { reference: 'Luke 10:3–7', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Si with the future', body: 'Si means \'if.\' In si ibi fuerit filius pacis, the verb fuerit is future perfect, \'will have been\' or simply \'is\' in English. The main verb requiescet is future. This is a simple future condition. Allen and Greenough treats such conditions as future conditions.' },
    ],
    steps: [
      {
        title: 'Read the condition and result',
        body: 'The si clause states the condition; the main clause gives the result.',
        lines: [
          { form: 'si ibi fuerit filius pacis', sound: 'see EE-bee FOO-eh-reet FEE-lee-oos PA-chees', gloss: 'if a son of peace is there', note: 'fuerit is future perfect.' },
          { form: 'requiescet super illum pax vestra', sound: 'reh-kwee-ESH-set SOO-per EEL-loom paks VES-tra', gloss: 'your peace will rest upon him', note: 'requiescet is future.' },
        ],
      },
      {
        title: 'See the alternative',
        body: 'The sentence gives the opposite outcome with sin autem.',
        lines: [
          { form: 'sin autem', sound: 'sin OW-tem', gloss: 'but if not', note: 'sin autem is \'but if not.\'' },
          { form: 'ad vos revertetur', sound: 'ad vos reh-ver-TEH-toor', gloss: 'it will return to you' },
        ],
      },
      {
        title: 'Hear the command to stay',
        body: 'The same verse adds a command with enim giving the reason.',
        lines: [
          { form: 'In eadem autem domo manete', sound: 'in eh-AH-dem OW-tem DO-mo MA-neh-te', gloss: 'but in the same house stay', note: 'autem is \'but\'; manete is an imperative.' },
          { form: 'dignus est enim operarius mercede sua', sound: 'DEE-nyoos est EH-neem o-peh-RA-ree-oos mer-CHEH-deh SOO-a', gloss: 'for the worker is worthy of his wage', note: 'enim is \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si introduce in si ibi fuerit filius pacis?', answer: 'It introduces a condition: \'if a son of peace is there.\'' },
      { prompt: 'What tense is requiescet?', answer: 'It is future.' },
    ],
  },
  {
    slug: 'luke-more2-10-8',
    title: 'The kingdom has come near',
    aim: 'Learn to read a verb in the perfect tense.',
    practices: ['Say appropinquavit in vos regnum Dei aloud.', 'Note the perfect ending -vit on appropinquavit.'],
    passage: { reference: 'Luke 10:8–12', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The perfect tense', body: 'The perfect tense reports a completed action. Appropinquavit is perfect: \'has come near.\' The same form appears again in verse 11. Lewis and Short lists appropinquo as \'to come near.\'' },
    ],
    steps: [
      {
        title: 'Hear the announcement',
        body: 'The perfect verb states what has already happened.',
        lines: [
          { form: 'Appropinquavit in vos regnum Dei', sound: 'ap-pro-peen-KWA-veet in vos REH-nyoom DEH-ee', gloss: 'the kingdom of God has come near to you', note: 'Appropinquavit is perfect.' },
        ],
      },
      {
        title: 'Compare the two perfects',
        body: 'Verse 11 repeats the same perfect verb in a second announcement.',
        lines: [
          { form: 'appropinquavit regnum Dei', sound: 'ap-pro-peen-KWA-veet REH-nyoom DEH-ee', gloss: 'the kingdom of God has come near' },
          { form: 'tamen hoc scitote', sound: 'TA-men hok shee-TO-te', gloss: 'yet know this', note: 'scitote is an imperative.' },
        ],
      },
      {
        title: 'Read the next condition',
        body: 'The next verse opens with autem and a condition.',
        lines: [
          { form: 'In quamcumque autem civitatem intraveritis', sound: 'in kwam-KOOM-kweh OW-tem chee-VEE-ta-tem in-tra-VEH-ree-tees', gloss: 'but into whatever city you enter', note: 'autem is \'but\'.' },
          { form: 'et non susceperint vos', sound: 'et non soo-SHEH-peh-reent vos', gloss: 'and they do not receive you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is appropinquavit?', answer: 'It is perfect.' },
      { prompt: 'What does appropinquavit mean here?', answer: 'It means \'has come near.\'' },
    ],
  },
  {
    slug: 'luke-more2-10-13',
    title: 'Woe to the proud cities',
    aim: 'Read a woe saying and meet the Latin pluperfect subjunctive in a past condition.',
    practices: ['Say væ tibi aloud with a light v.', 'Find the pluperfect subjunctive and the imperfect subjunctive in the si clause and its conclusion.'],
    passage: { reference: 'Luke 10:13–16', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A condition about the past', body: 'Latin can set a condition in the past with the pluperfect subjunctive in the si clause and the imperfect subjunctive in the conclusion, as here: si in Tyro et Sidone factæ fuissent virtutes ... pœniterent. The first verb names what would have been done, the second what would then follow. English turns this into \'if the mighty works had been done ... they would have repented.\' The Latin keeps its own shape; do not force English tenses onto it.' },
    ],
    steps: [
      {
        title: 'Hear the woe',
        body: 'Væ is an interjection of grief or warning, here with a dative of the person addressed.',
        lines: [
          { form: 'Væ tibi Corozain', sound: 'veh TEE-bee ko-ROH-dzah-een', gloss: 'Woe to you, Chorazin', note: 'Corozain is an indeclinable place name.' },
          { form: 'væ tibi Bethsaida', sound: 'veh TEE-bee bet-SAH-ee-dah', gloss: 'woe to you, Bethsaida' },
          { form: 'in cilicio et cinere sedentes', sound: 'een chee-LEE-choh et CHEE-neh-reh seh-DEN-tess', gloss: 'sitting in sackcloth and ashes', note: 'cilicium is a garment of goat hair; cinis is ashes.' },
        ],
      },
      {
        title: 'The past condition',
        body: 'The si clause and its conclusion both look forward from a past point.',
        lines: [
          { form: 'si in Tyro et Sidone factæ fuissent virtutes', sound: 'see een TEE-roh et see-DOH-neh FAHK-teh foo-EES-sent veer-TOO-tess', gloss: 'if the mighty works had been done in Tyre and Sidon', note: 'fuissent is pluperfect subjunctive, here in a past condition.' },
          { form: 'olim in cilicio et cinere sedentes pœniterent', sound: 'OH-leem een chee-LEE-choh et CHEE-neh-reh seh-DEN-tess peh-nee-TEH-rent', gloss: 'long ago sitting in sackcloth and ashes they would have repented', note: 'pœniterent is imperfect subjunctive; olim means \'once, long ago\'.' },
        ],
      },
      {
        title: 'The contrast',
        body: 'The next verse turns to the day of judgment.',
        lines: [
          { form: 'Verumtamen Tyro et Sidoni remissius erit in judicio, quam vobis', sound: 'veh-room-TAH-men TEE-roh et see-DOH-nee reh-MEES-see-oos EH-reet een yoo-DEE-chee-oh kwahm VOH-bees', gloss: 'But it will be more tolerable for Tyre and Sidon in the judgment than for you', note: 'remissius is a neuter comparative used adverbially.' },
          { form: 'Qui autem me spernit, spernit eum qui misit me', sound: 'kwee OW-tem meh SPER-neet SPER-neet EH-oom kwee MEE-seet meh', gloss: 'But he who rejects me rejects him who sent me', note: 'autem is a mild \'but, however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is fuissent, and why does it suit a past condition?', answer: 'It is pluperfect subjunctive, used here for what would have been done before the imagined repentance.' },
      { prompt: 'What case follows væ?', answer: 'The dative, naming the person the woe is addressed to.' },
    ],
  },
  {
    slug: 'luke-more2-10-17',
    title: 'The seventy return with joy',
    aim: 'Notice how a passive verb takes a dative of the person it affects.',
    practices: ['Read subjiciuntur nobis aloud and name the case of nobis.', 'Compare the two gaudere clauses in the last verse.'],
    passage: { reference: 'Luke 10:17–20', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive with a dative', body: 'Some Latin verbs take a dative even in the passive, naming the person to whom something happens. Here dæmonia subjiciuntur nobis means the demons are subjected to us, not by us. The same dative appears again as spiritus vobis subjiciuntur. Watch the case, not just the English word order.' },
    ],
    steps: [
      {
        title: 'The report',
        body: 'The disciples return and speak to the Lord.',
        lines: [
          { form: 'Reversi sunt autem septuaginta duo cum gaudio', sound: 'reh-VEHR-see soont OW-tem sep-too-AH-gheen-tah doo-oh KOW-dee-oh', gloss: 'But the seventy-two returned with joy', note: 'autem is a mild \'but, however\'.' },
          { form: 'Domine, etiam dæmonia subjiciuntur nobis', sound: 'DOH-mee-neh EH-tsee-ahm deh-MOH-nee-ah soob-yee-chee-OON-toor NOH-bees', gloss: 'Lord, even the demons are subjected to us', note: 'nobis is dative: subjected to us.' },
        ],
      },
      {
        title: 'The answer',
        body: 'Jesus answers with a command and a promise.',
        lines: [
          { form: 'Ecce dedi vobis potestatem', sound: 'EHT-cheh DEH-dee VOH-bees poh-tes-TAH-tem', gloss: 'Behold, I have given you authority' },
          { form: 'calcandi supra serpentes, et scorpiones', sound: 'kahl-KAHN-dee SOO-prah ser-PEN-tess et skor-pee-OH-ness', gloss: 'to tread on serpents and scorpions', note: 'calcandi is a gerund, \'of treading\'.' },
          { form: 'et nihil vobis nocebit', sound: 'et NEE-heel VOH-bees noh-CHEH-beet', gloss: 'and nothing will harm you', note: 'nocebit takes a dative: will do harm to you.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In dæmonia subjiciuntur nobis, what does nobis tell you?', answer: 'It is dative, naming those to whom the demons are subjected.' },
      { prompt: 'What does the dative vobis add to nocebit?', answer: 'It names the persons harmed: nothing will harm you.' },
    ],
  },
  {
    slug: 'luke-more2-10-21',
    title: 'Hidden from the wise, shown to little ones',
    aim: 'See how quod introduces a clause that states the reason or content.',
    practices: ['Read Confiteor tibi aloud and give the case of tibi.', 'Find the two quod clauses in the passage.'],
    passage: { reference: 'Luke 10:21–24', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quod with a clause', body: 'Quod can introduce a clause that gives the content or ground of what precedes. In Confiteor tibi ... quod abscondisti hæc, it states what the Father has done. In Dico enim vobis quod multi prophetæ et reges voluerunt videre, it introduces what Jesus says. Read the clause as a unit and let the main verb govern it.' },
    ],
    steps: [
      {
        title: 'The prayer',
        body: 'Jesus gives thanks and names what the Father has done.',
        lines: [
          { form: 'Confiteor tibi Pater', sound: 'kon-FEE-teh-or TEE-bee PAH-ter', gloss: 'I give thanks to you, Father', note: 'tibi is dative with confiteor.' },
          { form: 'quod abscondisti hæc a sapientibus et prudentibus', sound: 'kwod ahb-SKON-dees-tee hehk ah sah-pee-EN-tee-boos et proo-DEN-tee-boos', gloss: 'that you hid these things from the wise and prudent', note: 'a with the ablative marks the persons kept from.' },
          { form: 'et revelasti ea parvulis', sound: 'et reh-veh-LAHS-tee eh-ah par-VOO-lees', gloss: 'and revealed them to little ones', note: 'parvulis is dative.' },
        ],
      },
      {
        title: 'The closing word',
        body: 'Jesus closes this teaching with a word about the prophets and kings.',
        lines: [
          { form: 'Dico enim vobis quod multi prophetæ et reges voluerunt videre quæ vos videtis', sound: 'DEE-koh EH-neem VOH-bees kwod MOOL-tee proh-FEH-teh et REH-jess voh-loo-EH-roont VEE-deh-reh kweh vohs vee-DEH-tess', gloss: 'For I say to you that many prophets and kings wished to see what you see', note: 'enim is \'for\', giving the reason for what is said.' },
          { form: 'et non viderunt', sound: 'et non vee-DEH-roont', gloss: 'and they did not see' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does quod do in Dico enim vobis quod multi prophetæ et reges voluerunt videre?', answer: 'It introduces the content of what Jesus says.' },
      { prompt: 'What case is tibi with Confiteor?', answer: 'Dative, naming the one thanked.' },
    ],
  },
  {
    slug: 'luke-more2-10-25',
    title: 'The lawyer\'s question',
    aim: 'Meet the gerund in -ndo and the future imperative in a command.',
    practices: ['Read quid faciendo aloud and name its form.', 'Find the two future forms in hoc fac, et vives.'],
    passage: { reference: 'Luke 10:25–28', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Doing and living', body: 'The gerund is a verbal noun in -ndum, -ndi, -ndo. Here quid faciendo means \'by doing what?\' or \'what must I do?\', an ablative of means. In the answer, fac is present imperative and vives is future: do this, and you will live. The future makes the promise follow the command.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'A lawyer stands up to test Jesus.',
        lines: [
          { form: 'Et ecce quidam legisperitus surrexit tentans illum', sound: 'et EHT-cheh KWEE-dahm leh-jees-peh-REE-toos soor-REH-keet ten-TAHNS EEL-loom', gloss: 'And behold, a certain lawyer stood up, testing him', note: 'legisperitus is a compound of lex and peritus.' },
          { form: 'Magister, quid faciendo vitam æternam possidebo', sound: 'mah-JEES-ter kweed fah-chee-EN-doh VEE-tahm eh-TEHR-nahm pos-see-DEH-boh', gloss: 'Teacher, by doing what shall I possess eternal life?', note: 'faciendo is a gerund in the ablative.' },
        ],
      },
      {
        title: 'The command and promise',
        body: 'The answer joins an imperative to a future.',
        lines: [
          { form: 'Diliges Dominum Deum tuum ex toto corde tuo', sound: 'DEE-lee-jess DOH-mee-noom DEH-oom TOO-oom eks TOH-toh KOR-deh TOO-oh', gloss: 'You shall love the Lord your God with all your heart', note: 'Diliges is future, used here as a command.' },
          { form: 'hoc fac, et vives', sound: 'hohk fahk et VEE-vess', gloss: 'do this, and you will live', note: 'fac is present imperative; vives is future.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is faciendo, and what does it express here?', answer: 'It is a gerund in the ablative, expressing means: by doing what.' },
      { prompt: 'Why does vives follow fac?', answer: 'It is future, promising life as the result of the command.' },
    ],
  },
  {
    slug: 'luke-more2-10-29',
    title: 'The parable of the good Samaritan',
    aim: 'To recognize the present participle and its use in narrative.',
    practices: ['Identify the participle in a short phrase.', 'Distinguish participle from finite verb.'],
    passage: { reference: 'Luke 10:29–37', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'The present participle ends in -ns or -ens in the nominative. It describes an action happening at the same time as the main verb. For example, \'videns\' means \'seeing\' or \'when he saw\'.' },
    ],
    steps: [
      {
        title: 'Recognize the participle',
        body: 'In the phrase \'videns eum\', the word \'videns\' is a present participle meaning \'seeing\'.',
        lines: [
          { form: 'videns', sound: 'VEE-dens', gloss: 'seeing' },
          { form: 'eum', sound: 'EH-oom', gloss: 'him' },
        ],
      },
      {
        title: 'Participle with a main verb',
        body: 'The participle \'faciens\' describes the action of the subject while the main verb \'venit\' tells the main event. The word \'autem\' here means \'but\' or \'now\'.',
        lines: [
          { form: 'iter faciens', sound: 'EE-ter FAH-chee-ens', gloss: 'making a journey' },
          { form: 'venit', sound: 'VEH-nit', gloss: 'he came' },
          { form: 'autem', sound: 'OW-tem', gloss: 'but, now' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle \'videns\' mean in the phrase \'videns eum\'?', answer: 'It means \'seeing\' or \'when he saw\'.' },
      { prompt: 'Which word in \'iter faciens\' is the present participle?', answer: '\'faciens\' is the present participle.' },
    ],
  },
  {
    slug: 'luke-more2-10-38',
    title: 'Martha and Mary',
    aim: 'To understand the imperfect tense of \'sum\' and its use.',
    practices: ['Recognize the imperfect of \'sum\'.', 'Distinguish imperfect from perfect.'],
    passage: { reference: 'Luke 10:38–42', href: '/word/read?book=Luke&chapter=10&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect of \'sum\'', body: 'The imperfect tense of \'sum\' is \'eram, eras, erat, eramus, eratis, erant\'. It describes a past state or ongoing situation, like \'huic erat soror\' meaning \'he had a sister\' (literally \'there was a sister to him\').' },
    ],
    steps: [
      {
        title: 'The imperfect \'erat\'',
        body: 'In \'huic erat soror\', the verb \'erat\' is imperfect, showing a past state.',
        lines: [
          { form: 'huic', sound: 'HOO-eek', gloss: 'to this one' },
          { form: 'erat', sound: 'EH-rat', gloss: 'was' },
          { form: 'soror', sound: 'SOH-ror', gloss: 'sister' },
        ],
      },
      {
        title: 'Imperfect in a question',
        body: 'The imperfect \'erat\' also appears in Martha\'s question: \'non est tibi curæ\' uses the present, but the imperfect would show a past state. Here \'est\' is present. The word \'autem\' appears in this passage and means \'but\' or \'now\'.',
        lines: [
          { form: 'non est tibi curæ', sound: 'non est TEE-bee KOO-reh', gloss: 'is it not a care to you?' },
          { form: 'autem', sound: 'OW-tem', gloss: 'but, now' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is \'erat\'?', answer: 'It is the imperfect tense of \'sum\'.' },
      { prompt: 'In \'huic erat soror\', what does \'erat\' indicate?', answer: 'It indicates a past state: \'there was a sister to him\' or \'he had a sister\'.' },
    ],
  },
]
