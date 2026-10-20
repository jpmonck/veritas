import type { CourseLesson } from './types'

export const aramaicCorpusMoreLessons: CourseLesson[] = [
  {
    slug: 'cor-more-daniel-2-5',
    title: 'The determined state with the king\'s word',
    aim: 'Recognize the determined state ending on Aramaic nouns.',
    practices: ['Find the two nouns in Daniel 2:5 that end in alef.', 'Say what the ending adds to the meaning.'],
    passage: { reference: 'Daniel 2:5–6', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The determined state', body: 'Aramaic marks a noun as known or definite by adding a final alef, often with a vowel before it. So מִלְּתָא is the word, and חֶלְמָא is the dream. The same ending appears on מַלְכָּא, the king. English uses the word the; Aramaic uses this ending. Jeremiah 10:11, the one Aramaic verse in Jeremiah, uses אֵלֶּה for these.' },
    ],
    steps: [
      {
        title: 'Hear the ending',
        body: 'Both nouns below carry the final alef of the determined state.',
        lines: [
          { form: 'מִלְּתָא', sound: 'mil-ta', gloss: 'the word', href: '/lexicon/H4406?language=aramaic' },
          { form: 'חֶלְמָא', sound: 'khel-ma', gloss: 'the dream', href: '/lexicon/H2493?language=aramaic' },
        ],
      },
      {
        title: 'The king and his word',
        body: 'The same ending sits on the subject of the sentence.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final alef on חֶלְמָא signal?', answer: 'It marks the noun as determined, so the dream is meant.' },
      { prompt: 'Which word in Daniel 2:5 is the determined form of king?', answer: 'מַלְכָּא, the king.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-10',
    title: 'No man on the earth could tell',
    aim: 'Read a determined noun inside a negative statement.',
    practices: ['Locate the determined noun for earth in Daniel 2:10.', 'Note how לָא negates the clause.'],
    passage: { reference: 'Daniel 2:10–11', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined nouns in a denial', body: 'The ending in יַבֶּשְׁתָּא marks the earth as a known thing, the whole earth. With לָא before it, the sentence denies that any man on that earth can answer. The determined form keeps the denial concrete.' },
    ],
    steps: [
      {
        title: 'The earth and the king',
        body: 'Two determined nouns frame the complaint of the wise men.',
        lines: [
          { form: 'יַבֶּשְׁתָּא', sound: 'yab-besh-ta', gloss: 'the earth', href: '/lexicon/H3007?language=aramaic' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
      {
        title: 'The word is rare',
        body: 'In the next verse the determined word is called weighty.',
        lines: [
          { form: 'וּמִלְּתָא', sound: 'oo-mil-ta', gloss: 'and the word', href: '/lexicon/H4406?language=aramaic' },
          { form: 'יַקִּירָה', sound: 'yaq-qi-ra', gloss: 'weighty', href: '/lexicon/H3358?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is יַבֶּשְׁתָּא determined in Daniel 2:10?', answer: 'The ending marks the known earth, the whole earth on which no man can be found.' },
      { prompt: 'What does לָא do in this verse?', answer: 'It negates the claim, so no man is able.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-19',
    title: 'Daniel blessed the God of heaven',
    aim: 'Tell a finite verb from a participle in the blessing of heaven.',
    practices: ['Compare בָּרִךְ with מְבָרַךְ.', 'Say which one names a finished act.'],
    passage: { reference: 'Daniel 2:19–20', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Finite verb and participle', body: 'In Daniel 2:19 בָּרִךְ is a finite verb with hireq: Daniel blessed. In Daniel 2:20 מְבָרַךְ is a participle with qamats under the bet, describing the name as blessed. The tsere form בָּרֵךְ belongs to Daniel 6:10 and is a participle there. Kautzsch treats these stems in turn.' },
    ],
    steps: [
      {
        title: 'The act of blessing',
        body: 'The short form reports what Daniel did.',
        lines: [
          { form: 'בָּרִךְ', sound: 'ba-rikh', gloss: 'he blessed', href: '/lexicon/H1289?language=aramaic' },
          { form: 'שְׁמַיָּא', sound: 'she-mai-ya', gloss: 'heaven', href: '/lexicon/H8065?language=aramaic' },
        ],
      },
      {
        title: 'The name that is blessed',
        body: 'The longer form describes rather than reports.',
        lines: [
          { form: 'שְׁמֵהּ', sound: 'she-meh', gloss: 'his name', href: '/lexicon/H8036?language=aramaic' },
          { form: 'מְבָרַךְ', sound: 'me-va-rakh', gloss: 'blessed', href: '/lexicon/H1289?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form in Daniel 2:19 is finite, and what is its vowel under the bet?', answer: 'בָּרִךְ is finite and has hireq.' },
      { prompt: 'What vowel does the participle מְבָרַךְ show under its second consonant?', answer: 'Qamats, not tsere.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-22',
    title: 'He reveals the deep things',
    aim: 'Recognize a participle used for God\'s ongoing action.',
    practices: ['Find the participle that opens Daniel 2:22.', 'Contrast it with the finite verb יָדַע.'],
    passage: { reference: 'Daniel 2:22–23', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participle beside a perfect', body: 'גָּלֵא is a participle, God who reveals, and it stands beside the finite יָדַע, he knows. The participle pictures steady action; the finite verb states a fact. Marti notes how Aramaic uses the participle for such description.' },
    ],
    steps: [
      {
        title: 'The revealing God',
        body: 'The participle names God by what he continually does.',
        lines: [
          { form: 'הוּא', sound: 'hoo', gloss: 'he', href: '/lexicon/H1932?language=aramaic' },
          { form: 'גָּלֵא', sound: 'ga-le', gloss: 'revealing', href: '/lexicon/H1541?language=aramaic' },
        ],
      },
      {
        title: 'What is revealed',
        body: 'The determined nouns are the objects of the revealing.',
        lines: [
          { form: 'עַמִּיקָתָא', sound: 'am-mi-qa-ta', gloss: 'the deep things', href: '/lexicon/H5994?language=aramaic' },
          { form: 'וּמְסַתְּרָתָא', sound: 'oo-me-sat-ra-ta', gloss: 'and the hidden things', href: '/lexicon/H5642?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is גָּלֵא in Daniel 2:22 finite or a participle?', answer: 'It is a participle, describing God as the one who reveals.' },
      { prompt: 'Which verb in the verse is finite?', answer: 'יָדַע, he knows.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-27',
    title: 'The revealer of mysteries in heaven',
    aim: 'Read a participle with its determined object.',
    practices: ['Find the participle גָּלֵא in Daniel 2:28.', 'Note the determined noun רָזִין that follows it.'],
    passage: { reference: 'Daniel 2:27–28', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participle and its object', body: 'In Daniel 2:28 גָּלֵא again describes God, this time as the one who reveals mysteries. The noun רָזִין is plural and determined. The wise men of the previous verse could not show the dream, but heaven has a revealer.' },
    ],
    steps: [
      {
        title: 'There is a revealer',
        body: 'The clause opens with a word of existence and a place.',
        lines: [
          { form: 'אִיתַי', sound: 'ee-tai', gloss: 'there is', href: '/lexicon/H383?language=aramaic' },
          { form: 'בִּשְׁמַיָּא', sound: 'bish-mai-ya', gloss: 'in heaven', href: '/lexicon/H8065?language=aramaic' },
        ],
      },
      {
        title: 'The mysteries revealed',
        body: 'The participle takes a determined plural object.',
        lines: [
          { form: 'גָּלֵא', sound: 'ga-le', gloss: 'revealing', href: '/lexicon/H1541?language=aramaic' },
          { form: 'רָזִין', sound: 'ra-zin', gloss: 'mysteries', href: '/lexicon/H7328?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does גָּלֵא describe in Daniel 2:28?', answer: 'God in heaven, the one who reveals mysteries.' },
      { prompt: 'Who could not show the dream, according to Daniel 2:27?', answer: 'The wise men, enchanters, magicians, and diviners.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-31',
    title: 'The determined state in the statue vision',
    aim: 'Recognize the determined state ending on nouns in the vision of the statue.',
    practices: ['Point to the ending that marks a noun as determined.', 'Compare a determined noun with its undetermined partner.'],
    passage: { reference: 'Daniel 2:31–33', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The determined state', body: 'Aramaic nouns often carry a final -a to show they are determined, roughly like the English definite article. In this vision the same noun appears both ways: צְלֵם is undetermined, while צַלְמָא is determined. The ending is a feature of the noun itself, not a separate word.' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'The vision opens with the undetermined noun, then names it again in the determined state.',
        lines: [
          { form: 'צְלֵם', sound: 'tslem', gloss: 'image', href: '/lexicon/H6755?language=aramaic' },
          { form: 'צַלְמָא', sound: 'tsal-ma', gloss: 'the image', href: '/lexicon/H6755?language=aramaic' },
        ],
      },
      {
        title: 'Determined body parts',
        body: 'The description of the statue uses determined nouns for each part.',
        lines: [
          { form: 'רֵאשֵׁהּ', sound: 're-sheh', gloss: 'its head', href: '/lexicon/H7217?language=aramaic' },
          { form: 'שָׁקוֹהִי', sound: 'sha-qo-hee', gloss: 'its legs', href: '/lexicon/H8243?language=aramaic' },
          { form: 'רַגְלוֹהִי', sound: 'rag-lo-hee', gloss: 'its feet', href: '/lexicon/H7271?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks צַלְמָא as determined?', answer: 'A final -a, written with the letter alef, marks the noun as determined.' },
      { prompt: 'How does צְלֵם differ from צַלְמָא?', answer: 'צְלֵם is undetermined, while צַלְמָא carries the determined ending.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-37',
    title: 'The haphel of a verb of ruling',
    aim: 'See how the haphel stem forms a causative verb in this sentence.',
    practices: ['Find the prefixed ha syllable on the verb.', 'Read the verb with its object phrase.'],
    passage: { reference: 'Daniel 2:37–38', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The haphel stem', body: 'The haphel is a causative stem: it expresses causing someone to be or do something. Its mark is a prefixed ha. Here the verb וְהַשְׁלְטָךְ means he made you rule, with the king as object. Kautzsch treats this stem among the Aramaic conjugations.' },
    ],
    steps: [
      {
        title: 'The causative verb',
        body: 'The verb carries the haphel prefix and a suffix for you.',
        lines: [
          { form: 'וְהַשְׁלְטָךְ', sound: 've-hash-le-takh', gloss: 'and he made you rule', href: '/lexicon/H7981?language=aramaic' },
        ],
      },
      {
        title: 'What is given',
        body: 'The same verse names what was placed in the king\'s hand.',
        lines: [
          { form: 'יְהַב', sound: 'ye-hav', gloss: 'he gave', href: '/lexicon/H3052?language=aramaic' },
          { form: 'בִּידָךְ', sound: 'bi-dakh', gloss: 'in your hand', href: '/lexicon/H3028?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix on וְהַשְׁלְטָךְ signal?', answer: 'The prefixed ha marks the causative haphel stem.' },
      { prompt: 'Who is made to rule in this sentence?', answer: 'The king, addressed as you, is the one made to rule.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-40',
    title: 'Determined nouns in the fourth kingdom',
    aim: 'Read determined nouns describing iron and clay in the fourth kingdom.',
    practices: ['Spot the determined ending on metal and clay nouns.', 'Contrast the determined and undetermined forms of iron.'],
    passage: { reference: 'Daniel 2:40–43', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined forms of iron and clay', body: 'The same determined ending appears on the materials of the statue. Iron is written פַרְזֶל when undetermined and פַרְזְלָא when determined. Clay likewise appears as חֲסַף and חַסְפָּא. The ending tells the reader these are the known iron and the known clay of the vision.' },
    ],
    steps: [
      {
        title: 'Iron, determined and not',
        body: 'Both forms of iron stand in these verses.',
        lines: [
          { form: 'כְּפַרְזְלָא', sound: 'ke-far-zel-a', gloss: 'like the iron', href: '/lexicon/H6523?language=aramaic' },
          { form: 'פַרְזְלָא', sound: 'par-zel-a', gloss: 'the iron', href: '/lexicon/H6523?language=aramaic' },
        ],
      },
      {
        title: 'Clay, determined and not',
        body: 'Clay is named with and without the determined ending.',
        lines: [
          { form: 'חֲסַף', sound: 'kha-saf', gloss: 'clay', href: '/lexicon/H2635?language=aramaic' },
          { form: 'חַסְפָּא', sound: 'khas-pa', gloss: 'the clay', href: '/lexicon/H2635?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form of iron is determined?', answer: 'פַרְזְלָא is determined, while פַרְזֶל is not.' },
      { prompt: 'What does the final -a on חַסְפָּא show?', answer: 'It marks the clay as determined.' },
    ],
  },
  {
    slug: 'cor-more-daniel-2-44',
    title: 'The haphel verb for setting up a kingdom',
    aim: 'Recognize the haphel form יְקִים and read it as a causative verb.',
    practices: ['Find the haphel verb in the sentence about the kingdom.', 'Note that this stem is not a hithpaal.'],
    passage: { reference: 'Daniel 2:44–45', href: '/word/read?book=Daniel&chapter=2' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Haphel, not hithpaal', body: 'The verb יְקִים means he will set up, a causative form of the verb to stand. Its shape belongs to the haphel stem, which begins with a prefixed syllable. It should not be confused with the hithpaal, whose mark is a prefixed hith-. The shaphel is likewise a different stem, as in שֵׁיזִב, he rescued. Marti describes these stems as distinct conjugations.' },
    ],
    steps: [
      {
        title: 'The causative verb',
        body: 'The verb opens the clause about the God of heaven.',
        lines: [
          { form: 'יְקִים', sound: 'ye-keem', gloss: 'he will set up', href: '/lexicon/H6966?language=aramaic' },
        ],
      },
      {
        title: 'The kingdom that stands',
        body: 'The same root appears again at the end of the verse.',
        lines: [
          { form: 'תְּקוּם', sound: 'te-koom', gloss: 'it will stand', href: '/lexicon/H6966?language=aramaic' },
          { form: 'מַלְכוּ', sound: 'mal-khoo', gloss: 'a kingdom', href: '/lexicon/H4437?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יְקִים?', answer: 'It is a haphel form, a causative stem.' },
      { prompt: 'Is יְקִים a hithpaal?', answer: 'No, the hithpaal has a different prefix, hith-.' },
    ],
  },
  {
    slug: 'cor-more-daniel-3-1',
    title: 'Six and sixty in the measurements',
    aim: 'Read the numbers six and sixty as they describe the statue.',
    practices: ['Find the word for six in the height and breadth.', 'Compare six with sixty.'],
    passage: { reference: 'Daniel 3:1', href: '/word/read?book=Daniel&chapter=3' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Two numbers', body: 'The verse gives the statue\'s height and breadth in cubits. The number six is שֵׁת, and sixty is שִׁתִּין. The shorter form names the breadth, and the longer form names the height.' },
    ],
    steps: [
      {
        title: 'Height and breadth',
        body: 'The measurements stand side by side in the verse.',
        lines: [
          { form: 'שִׁתִּין', sound: 'shit-teen', gloss: 'sixty', href: '/lexicon/H8361?language=aramaic' },
          { form: 'שִׁת', sound: 'shit', gloss: 'six', href: '/lexicon/H8353?language=aramaic' },
        ],
      },
      {
        title: 'The cubits',
        body: 'The unit of measure is repeated with each number.',
        lines: [
          { form: 'אַמִּין', sound: 'am-meen', gloss: 'cubits', href: '/lexicon/H521?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word means six?', answer: 'שִׁת means six.' },
      { prompt: 'Which word means sixty?', answer: 'שִׁתִּין means sixty.' },
    ],
  },
  {
    slug: 'cor-more-daniel-3-23',
    title: 'Three men thrown into the furnace',
    aim: 'Read the phrase that names the three men and the verb that reports what was done to them.',
    practices: ['Say תְּלָתָא aloud and note that it means three.', 'Find רְמֵינָא in the king\'s question and give its gloss.'],
    passage: { reference: 'Daniel 3:23–24', href: '/word/read?book=Daniel&chapter=3' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'A number with a suffix', body: 'תְּלָתֵהוֹן is the number three with a pronoun ending, so it means the three of them. The shorter תְּלָתָא in the king\'s question is the plain number. Both point to the same group of men.' },
    ],
    steps: [
      {
        title: 'The three of them',
        body: 'The narrator names the group with a suffixed number before reporting their fall.',
        lines: [
          { form: 'תְּלָתָא', sound: 'te-la-ta', gloss: 'three', note: 'plain number', href: '/lexicon/H8532?language=aramaic' },
          { form: 'נְפַלוּ', sound: 'nef-loo', gloss: 'they fell', href: '/lexicon/H5308?language=aramaic' },
        ],
      },
      {
        title: 'What the king says he did',
        body: 'The king recalls his own order with a first-person plural verb.',
        lines: [
          { form: 'רְמֵינָא', sound: 're-mee-na', gloss: 'we threw', note: 'the king speaks for those who carried out the order', href: '/lexicon/H7412?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does תְּלָתֵהוֹן add to the plain number three?', answer: 'It adds a pronoun ending, giving the sense the three of them.' },
      { prompt: 'Who is the subject of רְמֵינָא?', answer: 'The king speaks in the first-person plural, we threw.' },
    ],
  },
  {
    slug: 'cor-more-daniel-4-4',
    title: 'At ease in his own house',
    aim: 'Notice the determined state on the nouns in the king\'s opening words.',
    practices: ['Read בְּבֵיתִי and בְּהֵיכְלִי and give each gloss.', 'Point out the ending that marks a determined noun.'],
    passage: { reference: 'Daniel 4:4–5', href: '/word/read?book=Daniel&chapter=4' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The determined state', body: 'Aramaic nouns take a final א when they are determined, roughly like the English definite article. In this verse the determined forms sit beside suffixed forms such as בְּבֵיתִי, my house. Kautzsch describes this state briefly.' },
    ],
    steps: [
      {
        title: 'House and temple',
        body: 'Both nouns here carry a pronoun ending rather than the determined א.',
        lines: [
          { form: 'בְּבֵיתִי', sound: 'be-vei-tee', gloss: 'in my house', note: 'noun with a first-person ending', href: '/lexicon/H1005?language=aramaic' },
          { form: 'בְּהֵיכְלִי', sound: 'be-heikh-lee', gloss: 'in my temple', href: '/lexicon/H1965?language=aramaic' },
        ],
      },
      {
        title: 'The determined noun',
        body: 'The determined ending shows up clearly on the next verse\'s opening noun.',
        lines: [
          { form: 'חֵלֶם', sound: 'khei-lem', gloss: 'a dream', note: 'undetermined', href: '/lexicon/H2493?language=aramaic' },
          { form: 'וְחֶזְוֵי', sound: 've-khez-vei', gloss: 'and the visions of', href: '/lexicon/H2376?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks a determined Aramaic noun?', answer: 'A final א marks the determined state.' },
      { prompt: 'Is בְּבֵיתִי determined with א?', answer: 'No, it carries a first-person pronoun ending instead.' },
    ],
  },
  {
    slug: 'cor-more-daniel-4-34',
    title: 'Eyes lifted and the king blesses',
    aim: 'Tell a finite verb from a participle in the king\'s confession.',
    practices: ['Say בָּרְכֵת and give its gloss.', 'Compare the finite verb with the participle מְבָרַךְ.'],
    passage: { reference: 'Daniel 4:34', href: '/word/read?book=Daniel&chapter=4' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Finite against participle', body: 'בָּרְכֵת has a tsere and is a finite verb, I blessed. The participle מְבָרַךְ in Daniel 2:20 has qamats in its last syllable and names God as the one who is blessed. The vowel, not the consonants, tells them apart. Marti treats these forms plainly.' },
    ],
    steps: [
      {
        title: 'The king\'s verbs',
        body: 'The king lists what he did when his senses returned.',
        lines: [
          { form: 'בָּרְכֵת', sound: 'bar-khet', gloss: 'I blessed', note: 'finite verb with tsere', href: '/lexicon/H1289?language=aramaic' },
        ],
      },
      {
        title: 'The same confession',
        body: 'The second verb is another finite perfect, matching the first.',
        lines: [
          { form: 'שַׁבְּחֵת', sound: 'shab-bekhet', gloss: 'I praised', href: '/lexicon/H7624?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What vowel marks בָּרְכֵת as finite?', answer: 'It has tsere, while the participle has qamats.' },
      { prompt: 'Does מְבָרַךְ carry a tsere?', answer: 'No, its final vowel is qamats.' },
    ],
  },
  {
    slug: 'cor-more-daniel-5-5',
    title: 'Fingers writing on the plaster',
    aim: 'Recognize the determined ending on the nouns in the writing scene.',
    practices: ['Read נֶבְרַשְׁתָּא and give its gloss.', 'Find another determined noun in the same verse.'],
    passage: { reference: 'Daniel 5:5–6', href: '/word/read?book=Daniel&chapter=5' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined nouns in the scene', body: 'Several nouns here end in א and are therefore determined: the lampstand, the wall, the temple, the king. The same ending appears on מַלְכָּא twice in one verse.' },
    ],
    steps: [
      {
        title: 'The lampstand and the wall',
        body: 'The writing appears opposite a determined object, on a determined surface.',
        lines: [
          { form: 'נֶבְרַשְׁתָּא', sound: 'nev-rash-ta', gloss: 'the lampstand', note: 'determined with final א', href: '/lexicon/H5043?language=aramaic' },
          { form: 'גִּירָא', sound: 'gee-ra', gloss: 'the plaster', note: 'hireq without yod is i', href: '/lexicon/H1528?language=aramaic' },
        ],
      },
      {
        title: 'The king sees',
        body: 'The king is named with the determined form as he watches.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', href: '/lexicon/H4430?language=aramaic' },
          { form: 'חָזֵה', sound: 'kha-ze', gloss: 'seeing', href: '/lexicon/H2370?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final א on נֶבְרַשְׁתָּא show?', answer: 'It marks the noun as determined, the lampstand.' },
      { prompt: 'How many times does מַלְכָּא appear in this verse?', answer: 'Twice, both times determined.' },
    ],
  },
  {
    slug: 'cor-more-daniel-5-18',
    title: 'Greatness given to your father',
    aim: 'Read the determined nouns that name what was given to the king\'s father.',
    practices: ['Say מַלְכוּתָא and give its gloss.', 'Note the determined ending on the nouns of majesty.'],
    passage: { reference: 'Daniel 5:18–19', href: '/word/read?book=Daniel&chapter=5' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined nouns of majesty', body: 'מַלְכוּתָא, וּרְבוּתָא, וִיקָרָא, and וְהַדְרָה all end in א and are determined. They name the kingdom, greatness, honor, and majesty that were given. The verb יְהַב closes the sentence.' },
    ],
    steps: [
      {
        title: 'What was given',
        body: 'The list of determined nouns comes before the verb of giving.',
        lines: [
          { form: 'מַלְכוּתָא', sound: 'mal-khoo-ta', gloss: 'the kingdom', note: 'determined with final א', href: '/lexicon/H4437?language=aramaic' },
          { form: 'וִיקָרָא', sound: 'vee-qa-ra', gloss: 'and the honor', href: '/lexicon/H3367?language=aramaic' },
        ],
      },
      {
        title: 'The giver',
        body: 'The verb of giving stands at the end with the father as subject.',
        lines: [
          { form: 'יְהַב', sound: 'ye-hav', gloss: 'he gave', href: '/lexicon/H3052?language=aramaic' },
          { form: 'אֲבוּךְ', sound: 'a-vookh', gloss: 'your father', href: '/lexicon/H2?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks these nouns as determined?', answer: 'Each ends in א, the determined ending.' },
      { prompt: 'What does יְהַב mean here?', answer: 'It means he gave.' },
    ],
  },
  {
    slug: 'cor-more-daniel-5-23',
    title: 'Determined state in the vessels of the house',
    aim: 'Recognize the determined state of Aramaic nouns in a list of temple vessels.',
    practices: ['Read the vessel list aloud, hearing the final -a on each noun.', 'Match each determined noun to its undetermined gloss.'],
    passage: { reference: 'Daniel 5:23–24', href: '/word/read?book=Daniel&chapter=5' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The determined ending', body: 'Aramaic nouns take a final -a to mark the determined state, roughly like the English article. In this verse the vessels are all determined: כַסְפָּא silver, וְדַהֲבָא and gold, נְחָשָׁא bronze, פַרְזְלָא iron, אָעָא wood, וְאַבְנָא and stone. The ending is part of the word, not a separate particle. Kautzsch treats this ending as the ordinary mark of determination.' },
    ],
    steps: [
      {
        title: 'Hear the ending',
        body: 'Each noun below ends in -a, the determined state.',
        lines: [
          { form: 'כַסְפָּא', sound: 'khas-pa', gloss: 'the silver', href: '/lexicon/H3702?language=aramaic' },
          { form: 'נְחָשָׁא', sound: 'ne-kha-sha', gloss: 'the bronze', href: '/lexicon/H5174?language=aramaic' },
          { form: 'פַרְזְלָא', sound: 'far-ze-la', gloss: 'the iron', href: '/lexicon/H6523?language=aramaic' },
        ],
      },
      {
        title: 'Joined by waw',
        body: 'The list links nouns with waw, and each noun keeps its determined ending.',
        lines: [
          { form: 'וְדַהֲבָא', sound: 've-da-ha-va', gloss: 'and the gold', href: '/lexicon/H1722?language=aramaic' },
          { form: 'וְאַבְנָא', sound: 've-av-na', gloss: 'and the stone', href: '/lexicon/H69?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final -a on כַסְפָּא signal?', answer: 'It marks the noun as determined, like the English article.' },
      { prompt: 'In וְאַבְנָא, what does the ending show about the stone?', answer: 'The stone is determined, so the form means and the stone.' },
    ],
  },
  {
    slug: 'cor-more-daniel-6-22',
    title: 'The passive of find in the lion\'s den',
    aim: 'Read הִשְׁתְּכַחַת as the passive of find and see who is found innocent.',
    practices: ['Say the passive form and its gloss together.', 'Find the word that names what was found.'],
    passage: { reference: 'Daniel 6:22', href: '/word/read?book=Daniel&chapter=6' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Passive of find', body: 'The passive of find is הִשְׁתְּכַח. Here the form הִשְׁתְּכַחַת means was found. It is joined with זָכוּ innocence, so the sense is that innocence was found before God. The form is passive, not a shaphel; keep the two patterns apart.' },
    ],
    steps: [
      {
        title: 'The passive form',
        body: 'This verb carries the passive sense of find.',
        lines: [
          { form: 'הִשְׁתְּכַחַת', sound: 'hish-te-kha-khat', gloss: 'was found', href: '/lexicon/H7912?language=aramaic' },
        ],
      },
      {
        title: 'What was found',
        body: 'The noun before the verb names what was found.',
        lines: [
          { form: 'זָכוּ', sound: 'za-khoo', gloss: 'innocence', href: '/lexicon/H2136?language=aramaic' },
          { form: 'קָדָמוֹהִי', sound: 'ka-da-mo-hee', gloss: 'before him', href: '/lexicon/H6925?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the passive of find in this verse?', answer: 'הִשְׁתְּכַחַת, meaning was found.' },
      { prompt: 'What was found before God?', answer: 'זָכוּ, innocence, was found before him.' },
    ],
  },
  {
    slug: 'cor-more-daniel-6-25',
    title: 'Participle beside finite verb',
    aim: 'Tell a participle from a finite verb in the decree of Darius.',
    practices: ['Compare the participle with the finite verb in the same sentence.', 'Read each form with its gloss.'],
    passage: { reference: 'Daniel 6:25–26', href: '/word/read?book=Daniel&chapter=6' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participle and finite side by side', body: 'A participle names an ongoing state, while a finite verb reports an act. In this decree the participle חַיָּא living describes God as he is, and the finite וְקַיָּם stands enduring alongside it. The participle does not carry the time of a finite verb; it describes. Marti is helpful on this distinction.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'This form describes an ongoing state.',
        lines: [
          { form: 'חַיָּא', sound: 'khai-ya', gloss: 'living', href: '/lexicon/H2417?language=aramaic' },
        ],
      },
      {
        title: 'The finite partner',
        body: 'This finite form reports what stands.',
        lines: [
          { form: 'וְקַיָּם', sound: 've-ka-yam', gloss: 'and enduring', href: '/lexicon/H7011?language=aramaic' },
          { form: 'לְעָלְמִין', sound: 'le-a-le-meen', gloss: 'for ever', href: '/lexicon/H5957?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form is the participle, חַיָּא or וְקַיָּם?', answer: 'חַיָּא is the participle, describing God as living.' },
      { prompt: 'What does a participle do beside a finite verb?', answer: 'It describes an ongoing state rather than reporting an act.' },
    ],
  },
  {
    slug: 'cor-more-daniel-7-23',
    title: 'The shaphel of low',
    aim: 'Recognize the shaphel pattern in יְהַשְׁפִּל.',
    practices: ['Say the shaphel form and its gloss.', 'Note the shin prefix that marks the pattern.'],
    passage: { reference: 'Daniel 7:23–25', href: '/word/read?book=Daniel&chapter=7' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The shaphel pattern', body: 'The shaphel adds a shin before the root and often carries a causative or factitive sense. Here יְהַשְׁפִּל from the root for low means he will bring low. The shin at the front is the marker of the pattern. The shaphel is not a hithpaal; the two look different at the start of the form.' },
    ],
    steps: [
      {
        title: 'The shaphel form',
        body: 'The shin prefix marks this verb as shaphel.',
        lines: [
          { form: 'יְהַשְׁפִּל', sound: 'ye-hash-pil', gloss: 'he will bring low', href: '/lexicon/H8214?language=aramaic' },
        ],
      },
      {
        title: 'What is brought low',
        body: 'The object follows the verb.',
        lines: [
          { form: 'וּתְלָתָה', sound: 'oo-te-la-ta', gloss: 'and three', href: '/lexicon/H8532?language=aramaic' },
          { form: 'מַלְכִין', sound: 'mal-kheen', gloss: 'kings', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What pattern does יְהַשְׁפִּל show?', answer: 'It is a shaphel, marked by the shin before the root.' },
      { prompt: 'How many kings are brought low?', answer: 'Three, as וּתְלָתָה מַלְכִין states.' },
    ],
  },
  {
    slug: 'cor-more-ezra-4-20',
    title: 'Determined nouns in the reply to Artaxerxes',
    aim: 'Read determined plural and singular nouns in the letter\'s report.',
    practices: ['Hear the determined ending on each noun.', 'Compare the plural ending with the singular.'],
    passage: { reference: 'Ezra 4:20–21', href: '/word/read?book=Ezra&chapter=4' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined plurals and singulars', body: 'The determined state appears on plurals as well as singulars. Here מַלְכִין kings is undetermined, while גֻּבְרַיָּא the men and וְקִרְיְתָא and the city carry the determined ending. The ending -ayya marks a determined plural, and -ta a determined singular. Kautzsch lists these endings among the marks of determination.' },
    ],
    steps: [
      {
        title: 'Determined plural',
        body: 'This plural noun carries the determined ending.',
        lines: [
          { form: 'גֻּבְרַיָּא', sound: 'goov-re-ya', gloss: 'the men', href: '/lexicon/H1400?language=aramaic' },
        ],
      },
      {
        title: 'Determined singular',
        body: 'This singular noun also carries the determined ending.',
        lines: [
          { form: 'וְקִרְיְתָא', sound: 've-kir-ye-ta', gloss: 'and the city', href: '/lexicon/H7149?language=aramaic' },
          { form: 'מַלְכִין', sound: 'mal-kheen', gloss: 'kings' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is determined, גֻּבְרַיָּא or מַלְכִין?', answer: 'גֻּבְרַיָּא is determined, meaning the men.' },
      { prompt: 'What ending marks the determined singular וְקִרְיְתָא?', answer: 'The final -ta marks it as a determined singular.' },
    ],
  },
  {
    slug: 'cor-more-ezra-6-15',
    title: 'Three and six in a date',
    aim: 'Read the numbers in a building-completion date and see how a cardinal stands before its noun.',
    practices: ['Say the day phrase aloud with the number first.', 'Match each number to its gloss.'],
    passage: { reference: 'Ezra 6:15', href: '/word/read?book=Ezra&chapter=6' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Numbers before nouns', body: 'Aramaic cardinals usually come before the noun they count. Here the day is named with the number three, and the year with the number six. The pointing shows tsere in שֵׁת and qamats in the first syllable of תְּלָתָה.' },
    ],
    steps: [
      {
        title: 'The day',
        body: 'The number three opens the day phrase.',
        lines: [
          { form: 'יוֹם תְּלָתָה', sound: 'yom te-la-tah', gloss: 'day three', note: 'the number follows the noun here' },
          { form: 'תְּלָתָה', sound: 'te-la-tah', gloss: 'three', href: '/lexicon/H8532?language=aramaic' },
        ],
      },
      {
        title: 'The year',
        body: 'The number six names the regnal year.',
        lines: [
          { form: 'שְׁנַת שֵׁת', sound: 'she-nat shet', gloss: 'year six' },
          { form: 'שֵׁת', sound: 'shet', gloss: 'six', href: '/lexicon/H8353?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number marks the day in this verse?', answer: 'Three, written תְּלָתָה.' },
      { prompt: 'What number marks the year?', answer: 'Six, written שֵׁת.' },
    ],
  },
  {
    slug: 'cor-more-ezra-7-12',
    title: 'Complete in a letter opening',
    aim: 'Recognize the word for complete in an official greeting and read the determined nouns beside it.',
    practices: ['Read the greeting phrase slowly.', 'Point out the ending that marks a determined noun.'],
    passage: { reference: 'Ezra 7:12', href: '/word/read?book=Ezra&chapter=7' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined nouns', body: 'Several nouns here carry the ending א that marks the determined state, as in מַלְכַיָּא and שְׁמַיָּא. The same ending appears on כָהֲנָא and דָּתָא. The word גְּמִיר means complete.' },
    ],
    steps: [
      {
        title: 'The greeting',
        body: 'The king is named, then the scribe and the law.',
        lines: [
          { form: 'מֶלֶךְ מַלְכַיָּא', sound: 'me-lekh mal-khai-yah', gloss: 'king of kings' },
          { form: 'גְּמִיר', sound: 'ge-meer', gloss: 'complete', href: '/lexicon/H1585?language=aramaic' },
        ],
      },
      {
        title: 'Determined endings',
        body: 'The ending א marks these nouns as determined.',
        lines: [
          { form: 'כָהֲנָא', sound: 'kha-ha-na', gloss: 'the priest', href: '/lexicon/H3549?language=aramaic' },
          { form: 'שְׁמַיָּא', sound: 'she-mai-yah', gloss: 'the heavens', href: '/lexicon/H8065?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which ending marks a determined noun in this verse?', answer: 'The final א, as in כָהֲנָא and שְׁמַיָּא.' },
      { prompt: 'What does גְּמִיר mean?', answer: 'Complete.' },
    ],
  },
  {
    slug: 'cor-more-ezra-7-21',
    title: 'A command to be carried out',
    aim: 'Read a royal order and notice the determined nouns that name its recipients.',
    practices: ['Find the word for command in the line.', 'Say the treasurer phrase aloud.'],
    passage: { reference: 'Ezra 7:21–22', href: '/word/read?book=Ezra&chapter=7' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined plurals', body: 'The treasurers are named with a plural ending and the determined א, גִּזַּבְרַיָּא. The same determined ending shows on נַהֲרָה and on כָהֲנָה. The order closes with a verb for making or doing.' },
    ],
    steps: [
      {
        title: 'The order',
        body: 'The king sets a command for all the treasurers.',
        lines: [
          { form: 'שִׂים טְעֵם', sound: 'seem tem', gloss: 'he set a command' },
          { form: 'גִּזַּבְרַיָּא', sound: 'giz-zav-rai-yah', gloss: 'the treasurers', href: '/lexicon/H1490?language=aramaic' },
        ],
      },
      {
        title: 'The closing verb',
        body: 'The command ends with a verb for doing.',
        lines: [
          { form: 'יִתְעֲבִד', sound: 'yit-a-vid', gloss: 'let it be done', href: '/lexicon/H5648?language=aramaic' },
          { form: 'אָסְפַּרְנָא', sound: 'as-par-nah', gloss: 'diligently', href: '/lexicon/H629?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word names the command in this verse?', answer: 'טְעֵם, meaning command.' },
      { prompt: 'Which noun names the treasurers?', answer: 'גִּזַּבְרַיָּא, the determined plural of treasurer.' },
    ],
  },
]
