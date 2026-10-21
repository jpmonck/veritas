import type { CourseLesson } from './types'

export const hebrewGenesisMore5Lessons: CourseLesson[] = [
  {
    slug: 'gen-more5-31-1',
    title: 'Hearing the words of Laban\'s sons',
    aim: 'Read a report clause and notice the object marker before a definite noun.',
    practices: ['Say the opening clause aloud, pausing at the object marker.', 'Point to each word that follows the object marker.'],
    passage: { reference: 'Genesis 31:1–9', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'The word אֶת stands before a definite direct object. It is not translated; it signals that what follows is the thing acted on. Here it comes before דִּבְרֵי בְנֵי לָבָן, the words that Jacob heard.' },
    ],
    steps: [
      {
        title: 'Hear the report',
        body: 'The clause opens with a wayyiqtol of שׁמע, then the object marker, then the genitive chain of the speakers.',
        lines: [
          { form: 'וַיִּשְׁמַע', sound: 'vai-yish-ma', gloss: 'and he heard', href: '/lexicon/H8085' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', note: 'Marks the definite object that follows.', href: '/lexicon/H853' },
          { form: 'דִּבְרֵי', sound: 'div-rei', gloss: 'the words of', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'What was taken',
        body: 'The reported speech names Jacob as subject and the wealth as object, again with the object marker.',
        lines: [
          { form: 'לָקַח', sound: 'la-kakh', gloss: 'he has taken', href: '/lexicon/H3947' },
          { form: 'יַעֲקֹב', sound: 'ya-a-kov', gloss: 'Jacob', href: '/lexicon/H3290' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת do in this verse?', answer: 'It marks the definite direct object that follows it.' },
      { prompt: 'Which word is the object of וַיִּשְׁמַע?', answer: 'The phrase דִּבְרֵי בְנֵי לָבָן, the words of Laban\'s sons.' },
    ],
  },
  {
    slug: 'gen-more5-31-10',
    title: 'A dream at the time of breeding',
    aim: 'Notice a plural participle describing the goats and read the dream report.',
    practices: ['Read the dream clause slowly, keeping the plural ending clear.', 'Name the three color words in order.'],
    passage: { reference: 'Genesis 31:10–16', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'Plural participles', body: 'The form הָעֹלִים is a plural participle from עלה, describing the goats as those coming up. The article makes it definite, so it reads as a description of a known group. Gesenius–Kautzsch–Cowley treats such forms as attributive participles.' },
    ],
    steps: [
      {
        title: 'The setting',
        body: 'A time clause introduces the dream, then the seer lifts his eyes.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'בְּעֵת', sound: 'be-et', gloss: 'at the time of', href: '/lexicon/H6256' },
          { form: 'יַחֵם', sound: 'ya-khem', gloss: 'breeding of', href: '/lexicon/H3179' },
        ],
      },
      {
        title: 'What he saw',
        body: 'The participle with the article describes the goats, followed by three color terms.',
        lines: [
          { form: 'הָעַתֻּדִים', sound: 'ha-a-tu-deem', gloss: 'the male goats', href: '/lexicon/H6260' },
          { form: 'הָעֹלִים', sound: 'ha-o-leem', gloss: 'that were coming up', href: '/lexicon/H5927' },
          { form: 'עַל', sound: 'al', gloss: 'upon', href: '/lexicon/H5921' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of word is הָעֹלִים?', answer: 'It is a plural participle with the article, describing the male goats.' },
      { prompt: 'How many color descriptions follow the participle?', answer: 'Three: striped, speckled, and spotted.' },
    ],
  },
  {
    slug: 'gen-more5-31-17',
    title: 'Jacob rises and sets out',
    aim: 'Read a short chain of wayyiqtol verbs and the object marker repeated with each object.',
    practices: ['Read the verse aloud, stressing each new verb.', 'Count how many times אֶת appears.'],
    passage: { reference: 'Genesis 31:17–21', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'A chain of wayyiqtol verbs', body: 'Narrative Hebrew links events with wayyiqtol forms. Here וַיָּקָם, וַיִּשָּׂא, and later וַיִּנְהַג carry the story forward in sequence. Each begins with the conjunction and the prefixed form.' },
    ],
    steps: [
      {
        title: 'He rose and lifted',
        body: 'Two wayyiqtol verbs open the verse, then the object marker introduces the family.',
        lines: [
          { form: 'וַיָּקָם', sound: 'vai-ya-kom', gloss: 'and he rose', href: '/lexicon/H6965' },
          { form: 'יַעֲקֹב', sound: 'ya-a-kov', gloss: 'Jacob', href: '/lexicon/H3290' },
          { form: 'וַיִּשָּׂא', sound: 'vai-yi-sa', gloss: 'and he lifted', href: '/lexicon/H5375' },
        ],
      },
      {
        title: 'On the camels',
        body: 'The second object is marked again, and the phrase ends with the animals.',
        lines: [
          { form: 'וְאֶת', sound: 've-et', gloss: 'and [object marker]', href: '/lexicon/H853' },
          { form: 'נָשָׁיו', sound: 'na-shav', gloss: 'his wives', href: '/lexicon/H802' },
          { form: 'עַל', sound: 'al', gloss: 'upon', href: '/lexicon/H5921' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the verbs וַיָּקָם and וַיִּשָּׂא have in common?', answer: 'Both are wayyiqtol forms that carry the narrative forward in sequence.' },
      { prompt: 'How many objects does Jacob lift here?', answer: 'Two: his sons and his wives.' },
    ],
  },
  {
    slug: 'gen-more5-31-22',
    title: 'Word comes to Laban on the third day',
    aim: 'Read a passive report clause and a time phrase with the ordinal number.',
    practices: ['Say the opening word and identify who is told.', 'Read the time phrase as one unit.'],
    passage: { reference: 'Genesis 31:22–25', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'A passive report', body: 'The form וַיֻּגַּד is passive: the news was told to Laban, not by him. The teller is left unnamed. BDB lists this verb under נגד with the sense of declaring or making known.' },
    ],
    steps: [
      {
        title: 'The report arrives',
        body: 'The passive verb comes first, then the person told, then the day.',
        lines: [
          { form: 'וַיֻּגַּד', sound: 'vai-yu-gad', gloss: 'and it was told', href: '/lexicon/H5046' },
          { form: 'לְלָבָן', sound: 'le-la-van', gloss: 'to Laban', href: '/lexicon/H3837' },
          { form: 'בַּיּוֹם', sound: 'bai-yom', gloss: 'on the day', href: '/lexicon/H3117' },
        ],
      },
      {
        title: 'The content of the report',
        body: 'A causal clause gives the news: Jacob had fled.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'that', href: '/lexicon/H3588' },
          { form: 'בָרַח', sound: 'ba-rakh', gloss: 'he had fled', href: '/lexicon/H1272' },
          { form: 'יַעֲקֹב', sound: 'ya-a-kov', gloss: 'Jacob', href: '/lexicon/H3290' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of וַיֻּגַּד?', answer: 'The news itself; the verb is passive and the teller is not named.' },
      { prompt: 'Which word means the third?', answer: 'הַשְּׁלִישִׁי, the ordinal with the article.' },
    ],
  },
  {
    slug: 'gen-more5-31-26',
    title: 'Laban\'s charge to Jacob',
    aim: 'Read Laban\'s accusation and notice the infinitive construct with prefixed preposition.',
    practices: ['Read the line aloud, pausing at each clause.', 'Find the word built on a verb stem with a prefixed preposition.'],
    passage: { reference: 'Genesis 31:26–29', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'A verb name after a preposition', body: 'A prefixed preposition can take a verb form rather than a noun. The form looks like a short noun but names an action. Read it as \'to do\' or \'to lead\' after the preposition.' },
    ],
    steps: [
      {
        title: 'Hear the accusation',
        body: 'Laban asks what Jacob has done, then names two acts.',
        lines: [
          { form: 'מֶה עָשִׂיתָ', sound: 'meh a-see-ta', gloss: 'what have you done', note: 'A question with a perfect verb.' },
          { form: 'וַתִּגְנֹב אֶת לְבָבִי', sound: 'vat-tig-nov et le-va-vee', gloss: 'and you have stolen my heart' },
        ],
      },
      {
        title: 'The verb name after a preposition',
        body: 'The prefixed preposition is joined to a short verb form that names the action.',
        lines: [
          { form: 'כִּשְׁבֻיוֹת חָרֶב', sound: 'kish-voo-yot kha-rev', gloss: 'like captives of the sword', note: 'A comparison with a noun of action.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed preposition do to the verb form in this line?', answer: 'It turns the action into a name, read as \'like captives\' in the comparison.' },
      { prompt: 'Whose heart does Laban say was stolen?', answer: 'Laban\'s own heart, as he accuses Jacob.' },
    ],
  },
  {
    slug: 'gen-more5-31-30',
    title: 'Longing and stolen gods',
    aim: 'Read the doubled verb and the question about the stolen gods.',
    practices: ['Read the verse twice, once for sound and once for sense.', 'Point to the two forms of the same verb.'],
    passage: { reference: 'Genesis 31:30–35', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'The same verb twice', body: 'Hebrew can place an absolute form of a verb before a finite form of the same verb. The pair gives emphasis to the action. Read the pair as one strong statement.' },
    ],
    steps: [
      {
        title: 'The emphatic pair',
        body: 'The verb for longing appears twice in a row before the prepositional phrase.',
        lines: [
          { form: 'נִכְסֹף נִכְסַפְתָּה', sound: 'nikh-sof nikh-saf-ta', gloss: 'you longed greatly', note: 'The same verb in two forms, for emphasis.' },
          { form: 'לְבֵית אָבִיךָ', sound: 'le-veyt a-vee-kha', gloss: 'for your father\'s house' },
        ],
      },
      {
        title: 'The question',
        body: 'Laban turns to the charge about the gods.',
        lines: [
          { form: 'לָמָּה גָנַבְתָּ', sound: 'lam-ma ga-nav-ta', gloss: 'why did you steal' },
          { form: 'אֶת אֱלֹהָי', sound: 'et e-lo-hai', gloss: 'my gods', note: 'The object marker comes before the noun.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does the verb appear twice in a row?', answer: 'The doubled form adds emphasis to the action of longing.' },
      { prompt: 'What does Laban ask about in his question?', answer: 'He asks why Jacob stole his gods.' },
    ],
  },
  {
    slug: 'gen-more5-31-36',
    title: 'Jacob\'s anger and defense',
    aim: 'Read Jacob\'s angry reply and the questions he puts to Laban.',
    practices: ['Read the questions with rising intonation.', 'Notice the repeated question word.'],
    passage: { reference: 'Genesis 31:36–42', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'Two questions in a row', body: 'The same question word opens two short clauses. Each clause names a noun with a first-person ending. Read the pair as a challenge.' },
    ],
    steps: [
      {
        title: 'Anger and dispute',
        body: 'The scene opens with two verbs of strong feeling.',
        lines: [
          { form: 'וַיִּחַר לְיַעֲקֹב', sound: 'vai-yi-khar le-ya-a-kov', gloss: 'and Jacob was angry' },
          { form: 'וַיָּרֶב בְּלָבָן', sound: 'vai-ya-rev be-la-van', gloss: 'and he disputed with Laban' },
        ],
      },
      {
        title: 'The challenge',
        body: 'Two questions with the same opening word.',
        lines: [
          { form: 'מַה פִּשְׁעִי', sound: 'ma fish-ee', gloss: 'what is my transgression' },
          { form: 'מַה חַטָּאתִי', sound: 'ma khat-ta-tee', gloss: 'what is my sin', note: 'The noun carries a first-person ending.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two things does Jacob ask about?', answer: 'He asks what his transgression is and what his sin is.' },
      { prompt: 'Which word opens both of Jacob\'s questions?', answer: 'The question word meaning \'what\'.' },
    ],
  },
  {
    slug: 'gen-more5-31-43',
    title: 'Laban\'s answer and the covenant',
    aim: 'Read Laban\'s claim and the call to make a covenant.',
    practices: ['Read the speech and the short narrative that follows.', 'Find the word for covenant.'],
    passage: { reference: 'Genesis 31:43–47', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'A call to act together', body: 'A first-person plural verb can express a call to joint action. Read it as \'let us\' plus the verb.' },
    ],
    steps: [
      {
        title: 'Laban\'s claim',
        body: 'Laban names what belongs to him, then asks a question.',
        lines: [
          { form: 'הַבָּנוֹת בְּנֹתַי', sound: 'hab-ba-not be-no-tai', gloss: 'the daughters are my daughters' },
          { form: 'מָה אֶעֱשֶׂה', sound: 'ma e-e-seh', gloss: 'what can I do', note: 'A question with an imperfect verb.' },
        ],
      },
      {
        title: 'The call to covenant',
        body: 'The first-person plural verb opens the proposal.',
        lines: [
          { form: 'נִכְרְתָה בְרִית', sound: 'nikh-re-ta ve-reet', gloss: 'let us make a covenant', note: 'A plural verb read as a call to joint action.' },
          { form: 'אֲנִי וָאָתָּה', sound: 'a-nee va-at-ta', gloss: 'I and you' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the plural verb in the proposal read?', answer: 'It is read as a call to joint action, \'let us make a covenant\'.' },
      { prompt: 'What does Laban say about the daughters and the flocks?', answer: 'He claims they are his own daughters and his own flock.' },
    ],
  },
  {
    slug: 'gen-more5-31-48',
    title: 'The witness between us',
    aim: 'Learn to read the phrase עֵד בֵּינִי וּבֵינְךָ and recognize the noun עֵד.',
    practices: ['Read the phrase עֵד בֵּינִי וּבֵינְךָ aloud.', 'Find the word עֵד in the verse.'],
    passage: { reference: 'Genesis 31:48–55', href: '/word/read?book=Genesis&chapter=31' },
    status: 'ready',
    notes: [
      { title: 'The noun עֵד', body: 'עֵד means witness. It appears here with the preposition בֵּין between, in the phrase עֵד בֵּינִי וּבֵינְךָ, a witness between me and you. The forms בֵּינִי and וּבֵינְךָ are inflected with pronominal suffixes.' },
    ],
    steps: [
      {
        title: 'Read the phrase',
        body: 'The phrase עֵד בֵּינִי וּבֵינְךָ means a witness between me and you.',
        lines: [
          { form: 'עֵד', sound: 'ed', gloss: 'witness', href: '/lexicon/H5707' },
          { form: 'בֵּינִי', sound: 'oo-ve-n-kha', gloss: 'between me', href: '/lexicon/H996' },
        ],
      },
      {
        title: 'The witness heap',
        body: 'The heap is called a witness, and its name גַּלְעֵד echoes the word עֵד.',
        lines: [
          { form: 'הַגַּל', sound: 'ha-gal', gloss: 'the heap', href: '/lexicon/H1530' },
          { form: 'הַזֶּה', sound: 'haz-zeh', gloss: 'this', href: '/lexicon/H2088' },
          { form: 'גַּלְעֵד', sound: 'gal-ed', gloss: 'Galeed', href: '/lexicon/H1567' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עֵד mean?', answer: 'It means witness.' },
      { prompt: 'What is the function of בֵּין in the phrase?', answer: 'It means between and links the two parties.' },
    ],
  },
  {
    slug: 'gen-more5-32-1',
    title: 'Angels of God',
    aim: 'Learn to read the construct phrase מַלְאֲכֵי אֱלֹהִים.',
    practices: ['Read the phrase מַלְאֲכֵי אֱלֹהִים aloud.', 'Identify the two nouns in the construct phrase.'],
    passage: { reference: 'Genesis 32:1–5', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Construct phrase', body: 'מַלְאֲכֵי אֱלֹהִים means angels of God. The first noun is in the construct state, so it cannot take the article; the second noun, אֱלֹהִים, defines it.' },
    ],
    steps: [
      {
        title: 'The construct phrase',
        body: 'The plural construct מַלְאֲכֵי is followed by the absolute אֱלֹהִים.',
        lines: [
          { form: 'מַלְאֲכֵי', sound: 'mal-a-khe', gloss: 'angels of', href: '/lexicon/H4397' },
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'The camp of God',
        body: 'The same pattern appears in מַחֲנֵה אֱלֹהִים, the camp of God.',
        lines: [
          { form: 'מַחֲנֵה', sound: 'ma-kha-ne', gloss: 'camp of', href: '/lexicon/H4264' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the construct phrase מַלְאֲכֵי אֱלֹהִים mean?', answer: 'It means angels of God.' },
      { prompt: 'Why does the first noun not have the article?', answer: 'Because it is in the construct state and is defined by the following noun.' },
    ],
  },
  {
    slug: 'gen-more5-32-6',
    title: 'The messengers return',
    aim: 'Learn to read the wayyiqtol form וַיָּשֻׁבוּ.',
    practices: ['Read the form וַיָּשֻׁבוּ aloud.', 'Find the subject of the verb in the verse.'],
    passage: { reference: 'Genesis 32:6–8', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Wayyiqtol', body: 'וַיָּשֻׁבוּ is a wayyiqtol form of the verb שׁוב, meaning and they returned. The prefixed וַיּ marks narrative sequence, and the form is plural.' },
    ],
    steps: [
      {
        title: 'The verb and its subject',
        body: 'The verb וַיָּשֻׁבוּ is followed by its subject, הַמַּלְאָכִים.',
        lines: [
          { form: 'וַיָּשֻׁבוּ', sound: 'va-ya-sho-voo', gloss: 'and they returned', href: '/lexicon/H7725' },
          { form: 'הַמַּלְאָכִים', sound: 'ham-mal-a-kheem', gloss: 'the messengers', href: '/lexicon/H4397' },
        ],
      },
      {
        title: 'A second wayyiqtol',
        body: 'The same narrative form appears in וַיֹּאמֶר, and he said.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the wayyiqtol form וַיָּשֻׁבוּ mean?', answer: 'It means and they returned.' },
      { prompt: 'Who is the subject of וַיָּשֻׁבוּ?', answer: 'The messengers, הַמַּלְאָכִים.' },
    ],
  },
  {
    slug: 'gen-more5-32-9',
    title: 'A prayer to the God of my father',
    aim: 'Learn to read the construct chain אֱלֹהֵי אָבִי.',
    practices: ['Read the phrase אֱלֹהֵי אָבִי aloud.', 'Identify the two nouns in the construct chain.'],
    passage: { reference: 'Genesis 32:9–12', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Construct chain', body: 'אֱלֹהֵי אָבִי means God of my father. The first noun is construct and the second noun has a pronominal suffix, so the chain is definite.' },
    ],
    steps: [
      {
        title: 'The construct chain',
        body: 'The construct noun אֱלֹהֵי is followed by the noun with suffix אָבִי.',
        lines: [
          { form: 'אֱלֹהֵי', sound: 'e-lo-he', gloss: 'God of', href: '/lexicon/H430' },
          { form: 'אָבִי', sound: 'a-vee', gloss: 'my father', href: '/lexicon/H1' },
        ],
      },
      {
        title: 'A longer chain',
        body: 'The chain extends with the name אַבְרָהָם.',
        lines: [
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the construct chain אֱלֹהֵי אָבִי mean?', answer: 'It means God of my father.' },
      { prompt: 'Why is the chain definite?', answer: 'Because the second noun has a pronominal suffix.' },
    ],
  },
  {
    slug: 'gen-more5-32-13',
    title: 'Gifts for esau',
    aim: 'Read the list of gift animals and notice how counted nouns are phrased.',
    practices: ['Read the animal list aloud, keeping the numbers clear.', 'Point to each number word and say its value.'],
    passage: { reference: 'Genesis 32:13–21', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Numbers after the noun', body: 'In this list the number usually follows the noun it counts: עִזִּים מָאתַיִם is goats, two hundred. The number agrees in form with the noun, and מָאתַיִם is the dual-shaped word for two hundred. Read each pair as noun then number.' },
    ],
    steps: [
      {
        title: 'Hear the pairs',
        body: 'Each flock animal is named, then its count.',
        lines: [
          { form: 'עִזִּים', sound: 'ee-zeem', gloss: 'goats', href: '/lexicon/H5795' },
          { form: 'מָאתַיִם', sound: 'ma-te-yim', gloss: 'two hundred', href: '/lexicon/H3967' },
          { form: 'עֶשְׂרִים', sound: 'es-reem', gloss: 'twenty', href: '/lexicon/H6242' },
        ],
      },
      {
        title: 'More of the herd',
        body: 'The same order continues with rams and bulls.',
        lines: [
          { form: 'וְאֵילִים', sound: 've-e-leem', gloss: 'and rams', href: '/lexicon/H352' },
          { form: 'פָּרוֹת', sound: 'pa-rot', gloss: 'cows', href: '/lexicon/H6510' },
          { form: 'אַרְבָּעִים', sound: 'ar-ba-eem', gloss: 'forty', href: '/lexicon/H705' },
        ],
      },
    ],
    checks: [
      { prompt: 'In עִזִּים מָאתַיִם, which word is the number?', answer: 'מָאתַיִם, meaning two hundred, comes after the noun.' },
      { prompt: 'What does עֶשְׂרִים mean?', answer: 'It means twenty.' },
    ],
  },
  {
    slug: 'gen-more5-32-22',
    title: 'Crossing the jabbok at night',
    aim: 'See how a narrative clause chains actions with the waw-consecutive verb.',
    practices: ['Read the verse and mark each verb that begins with waw.', 'Say the gloss of each chained action in order.'],
    passage: { reference: 'Genesis 32:22–25', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Chained narrative verbs', body: 'Hebrew narrative often strings actions with verbs that begin with וַי. Each such form carries the story forward: he rose, he took, he passed over. The waw plus the prefixed verb form marks the next event in sequence. Gesenius–Kautzsch–Cowley describes this narrative chain.' },
    ],
    steps: [
      {
        title: 'The first actions',
        body: 'Jacob rises and takes his household.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'and he rose', href: '/lexicon/H6965' },
          { form: 'וַיִּקַּח', sound: 'va-yi-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'The crossing',
        body: 'Then he passes over the ford.',
        lines: [
          { form: 'וַיַּעֲבֹר', sound: 'va-ya-a-vor', gloss: 'and he passed over', href: '/lexicon/H5674' },
          { form: 'מַעֲבַר', sound: 'ma-a-var', gloss: 'ford', href: '/lexicon/H4569' },
          { form: 'יַבֹּק', sound: 'ya-bok', gloss: 'Jabbok', href: '/lexicon/H2999' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw on וַיִּקַּח signal?', answer: 'It links the next event in the narrative sequence, so the verb reads and he took.' },
      { prompt: 'Which word names the place crossed?', answer: 'יַבֹּק, the Jabbok.' },
    ],
  },
  {
    slug: 'gen-more5-32-26',
    title: 'Let me go at daybreak',
    aim: 'Notice the imperative with a suffix and the conditional clause that follows.',
    practices: ['Read the request aloud and then the refusal.', 'Find the word that means if.'],
    passage: { reference: 'Genesis 32:26–29', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Imperative with a pronoun suffix', body: 'The command שַׁלְּחֵנִי means send me away: the piel imperative שַׁלְּחֵנִי carries a suffix for me. The answer uses לֹא ... כִּי אִם, not ... except, to state the one condition. Davidson notes that a suffix on an imperative marks the object.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'The night visitor asks to be released.',
        lines: [
          { form: 'שַׁלְּחֵנִי', sound: 'shal-khe-nee', gloss: 'send me away', href: '/lexicon/H7971' },
          { form: 'הַשָּׁחַר', sound: 'hash-sha-khar', gloss: 'the dawn', href: '/lexicon/H7837' },
        ],
      },
      {
        title: 'The refusal',
        body: 'Jacob will not let go without a blessing.',
        lines: [
          { form: 'אֲשַׁלֵּחֲךָ', sound: 'a-shal-le-kha', gloss: 'I will send you away', href: '/lexicon/H7971' },
          { form: 'בֵּרַכְתָּנִי', sound: 'be-rakh-ta-nee', gloss: 'you have blessed me', href: '/lexicon/H1288' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix in שַׁלְּחֵנִי add?', answer: 'It adds me as the object, so the command means send me away.' },
      { prompt: 'What does בֵּרַכְתָּנִי mean?', answer: 'It means you have blessed me.' },
    ],
  },
  {
    slug: 'gen-more5-32-30',
    title: 'Face to face at peniel',
    aim: 'Read the naming of the place and the phrase face to face.',
    practices: ['Read the place name and the reason given for it.', 'Say the repeated word for face twice.'],
    passage: { reference: 'Genesis 32:30–32', href: '/word/read?book=Genesis&chapter=32' },
    status: 'ready',
    notes: [
      { title: 'Repeated noun as a phrase', body: 'The phrase פָּנִים אֶל פָּנִים repeats the noun face with אֶל between: face to face. The same noun פָּנִים also appears in the place name פְּנִיאֵל. BDB lists פָּנִים as the ordinary word for face.' },
    ],
    steps: [
      {
        title: 'The name',
        body: 'Jacob names the place after what happened there.',
        lines: [
          { form: 'פְּנִיאֵל', sound: 'pe-ni-el', gloss: 'Peniel', href: '/lexicon/H6439' },
          { form: 'הַמָּקוֹם', sound: 'ham-ma-kom', gloss: 'the place', href: '/lexicon/H4725' },
        ],
      },
      {
        title: 'The reason',
        body: 'He says he saw God face to face.',
        lines: [
          { form: 'פָּנִים', sound: 'pa-neem', gloss: 'face', href: '/lexicon/H6440' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
          { form: 'וַתִּנָּצֵל', sound: 'vat-ti-na-tsel', gloss: 'and it was rescued', href: '/lexicon/H5337' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase פָּנִים אֶל פָּנִים mean?', answer: 'It means face to face, repeating the noun for face.' },
      { prompt: 'What is the name Jacob gives the place?', answer: 'פְּנִיאֵל, Peniel.' },
    ],
  },
  {
    slug: 'gen-more5-33-1',
    title: 'The sign of the definite direct object',
    aim: 'Recognize אֶת before a definite object and read the waw-consecutive verbs around it.',
    practices: ['Point to each אֶת in the verse and name the noun it marks.', 'Read the verse aloud, pausing at each אֶת.'],
    passage: { reference: 'Genesis 33:1–7', href: '/word/read?book=Genesis&chapter=33' },
    status: 'ready',
    notes: [
      { title: 'אֶת marks a definite object', body: 'The word אֶת stands before a definite direct object. It is not translated. In this verse it comes before הַיְלָדִים, a noun with the article. The verb וַיַּחַץ comes first, then אֶת, then the object.' },
    ],
    steps: [
      {
        title: 'Find the verb and its object',
        body: 'The verb וַיַּחַץ means he divided. What follows אֶת is what was divided.',
        lines: [
          { form: 'וַיַּחַץ', sound: 'va-yakh-ts', gloss: 'and he divided', href: '/lexicon/H2673' },
          { form: 'אֶת הַיְלָדִים', sound: 'et ha-ye-la-deem', gloss: 'the children', note: 'אֶת introduces the definite object.' },
        ],
      },
      {
        title: 'Two more objects',
        body: 'The same sign appears again with the two maidservants\' groups named after עַל.',
        lines: [
          { form: 'עַל לֵאָה', sound: 'al', gloss: 'with Leah' },
          { form: 'וְעַל רָחֵל', sound: 've-al ra-khel', gloss: 'and with Rachel' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת signal before הַיְלָדִים?', answer: 'It marks the children as the definite direct object of the verb.' },
      { prompt: 'Is אֶת translated in English?', answer: 'No, it is left untranslated and only marks the object.' },
    ],
  },
  {
    slug: 'gen-more5-33-8',
    title: 'Asking a question with מִי',
    aim: 'Read a question begun with מִי and see how the answer follows in the same verse.',
    practices: ['Read the question aloud, then the reply.', 'Note where מִי stands in the sentence.'],
    passage: { reference: 'Genesis 33:8–11', href: '/word/read?book=Genesis&chapter=33' },
    status: 'ready',
    notes: [
      { title: 'מִי asks about a person or group', body: 'The word מִי opens a question about identity. Here it asks about the whole camp. The question comes first, and the answer follows after וַיֹּאמֶר. BDB lists מִי as the interrogative pronoun who.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'מִי stands at the head of the clause, followed by the noun it asks about.',
        lines: [
          { form: 'מִי', sound: 'mee', gloss: 'who?', href: '/lexicon/H4310' },
          { form: 'כָּל הַמַּחֲנֶה הַזֶּה', sound: 'kol ha-ma-kha-ne ha-ze', gloss: 'all this camp' },
        ],
      },
      {
        title: 'The answer',
        body: 'The reply names the purpose of the gift, not a person.',
        lines: [
          { form: 'לִמְצֹא חֵן', sound: 'lim-tso khen', gloss: 'to find favor' },
          { form: 'בְּעֵינֵי אֲדֹנִי', sound: 'be-e-nei a-do-nee', gloss: 'in the eyes of my lord' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מִי ask in this verse?', answer: 'It asks who or what the whole camp is.' },
      { prompt: 'Where does the answer to the question begin?', answer: 'It begins after the second וַיֹּאמֶר.' },
    ],
  },
  {
    slug: 'gen-more5-33-12',
    title: 'A plural command with נִסְעָה',
    aim: 'Read a first person plural command form and the cohortative verbs that follow it.',
    practices: ['Read the three verbs in a row.', 'Notice the ending on each verb.'],
    passage: { reference: 'Genesis 33:12–16', href: '/word/read?book=Genesis&chapter=33' },
    status: 'ready',
    notes: [
      { title: 'Let us go', body: 'The form נִסְעָה means let us set out. It is a first person plural command. The verbs וְנֵלֵכָה and וְאֵלְכָה follow in the same speech and carry a final ה that marks the wish or resolve. Gesenius–Kautzsch–Cowley treats this ה as the cohortative ending.' },
    ],
    steps: [
      {
        title: 'The opening command',
        body: 'The first verb calls both speakers to move.',
        lines: [
          { form: 'נִסְעָה', sound: 'nis-ah', gloss: 'let us set out', href: '/lexicon/H5265' },
          { form: 'וְנֵלֵכָה', sound: 've-ne-le-khah', gloss: 'and let us go', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'The second cohortative',
        body: 'The same ending appears on the next verb, this time singular.',
        lines: [
          { form: 'וְאֵלְכָה', sound: 've-e-le-khah', gloss: 'and let me go', href: '/lexicon/H3212' },
          { form: 'לְנֶגְדֶּךָ', sound: 'le-neg-de-kha', gloss: 'before you', href: '/lexicon/H5048' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final ה on וְנֵלֵכָה add?', answer: 'It marks the verb as a wish or resolve, here let us go.' },
      { prompt: 'Who is included in נִסְעָה?', answer: 'The speaker and the one addressed, so let us set out.' },
    ],
  },
  {
    slug: 'gen-more5-33-17',
    title: 'The place name with a final ה',
    aim: 'Read a place name that ends in ה and see the same name without it.',
    practices: ['Compare the two spellings of the name in the verse.', 'Read the clause that explains the name.'],
    passage: { reference: 'Genesis 33:17–20', href: '/word/read?book=Genesis&chapter=33' },
    status: 'ready',
    notes: [
      { title: 'Directional ה on a name', body: 'The form סֻכֹּתָה adds a final ה to the place name סֻכּוֹת. This ה marks direction, toward Succoth. The same verse later gives the plain name סֻכּוֹת without the ending. Davidson describes this ה as the ending that shows motion toward a place.' },
    ],
    steps: [
      {
        title: 'Toward the place',
        body: 'The verb of motion comes before the name with the added ה.',
        lines: [
          { form: 'נָסַע', sound: 'na-sa', gloss: 'he set out', href: '/lexicon/H5265' },
          { form: 'סֻכֹּתָה', sound: 'soo-ko-tah', gloss: 'toward Succoth', note: 'The final ה shows direction.', href: '/lexicon/H5523' },
        ],
      },
      {
        title: 'The plain name',
        body: 'Later in the verse the name appears without the ending, as the name he gave the place.',
        lines: [
          { form: 'קָרָא שֵׁם הַמָּקוֹם', sound: 'ka-ra shem ha-ma-kom', gloss: 'he called the name of the place' },
          { form: 'סֻכּוֹת', sound: 'soo-kot', gloss: 'Succoth', href: '/lexicon/H5523' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final ה on סֻכֹּתָה show?', answer: 'It shows motion toward the place, so toward Succoth.' },
      { prompt: 'How does the second סֻכּוֹת in the verse differ?', answer: 'It has no final ה and simply names the place.' },
    ],
  },
  {
    slug: 'gen-more5-34-1',
    title: 'The sign of the definite direct object',
    aim: 'Recognize אֶת / אֹתָהּ marking a definite direct object.',
    practices: ['Find the word that follows אֹתָהּ in verse 2.', 'Say what אֶת marks in verse 3.'],
    passage: { reference: 'Genesis 34:1–7', href: '/word/read?book=Genesis&chapter=34' },
    status: 'ready',
    notes: [
      { title: 'Marking the object', body: 'Hebrew often puts אֶת or אֹתָהּ before a definite direct object. The marker adds no meaning of its own; it shows that the noun after it is the thing acted on. Gesenius–Kautzsch–Cowley treats this as the sign of the accusative.' },
    ],
    steps: [
      {
        title: 'Hear the marker',
        body: 'In verse 2 the verb וַיִּקַּח is followed by אֹתָהּ, then the object is already named before. The marker points back to her.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'va-yiq-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
          { form: 'אֹתָהּ', sound: 'o-tah', gloss: 'her, as object marker', href: '/lexicon/H853' },
        ],
      },
      {
        title: 'Marker before a name',
        body: 'In verse 3 the verb וַיֶּאֱהַב is followed by אֶת and then the noun. The noun is definite, so the marker appears.',
        lines: [
          { form: 'וַיֶּאֱהַב', sound: 'va-ye-e-hav', gloss: 'and he loved', href: '/lexicon/H157' },
          { form: 'אֶת', sound: 'et', gloss: 'object marker', href: '/lexicon/H853' },
          { form: 'הַנַּעֲרָ', sound: 'ha-na-ra', gloss: 'the maiden', href: '/lexicon/H5291' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֹתָהּ add to the sentence in verse 2?', answer: 'It marks the following noun as the definite direct object of the verb.' },
      { prompt: 'Why does אֶת stand before הַנַּעֲרָ in verse 3?', answer: 'Because the maiden is a definite direct object of the verb.' },
    ],
  },
  {
    slug: 'gen-more5-34-8',
    title: 'Speaking to a group',
    aim: 'Notice the preposition with a plural ending and its sense.',
    practices: ['Read אִתָּם aloud and give its gloss.', 'Point to the preposition in אֲלֵיהֶם.'],
    passage: { reference: 'Genesis 34:8–17', href: '/word/read?book=Genesis&chapter=34' },
    status: 'ready',
    notes: [
      { title: 'With and to', body: 'The preposition with a pronoun ending changes shape. אִתָּם means with them, and אֲלֵיהֶם means to them. The ending carries the person; the base carries the relation. BDB lists these under the simple prepositions.' },
    ],
    steps: [
      {
        title: 'With them',
        body: 'In verse 8 Hamor speaks אִתָּם, that is, with them.',
        lines: [
          { form: 'וַיְדַבֵּר', sound: 'vay-dab-ber', gloss: 'and he spoke', href: '/lexicon/H1696' },
          { form: 'אִתָּם', sound: 'it-tam', gloss: 'with them', href: '/lexicon/H854' },
        ],
      },
      {
        title: 'To them',
        body: 'In verse 14 the brothers answer אֲלֵיהֶם, to them. The same ending marks the group.',
        lines: [
          { form: 'וַיֹּאמְרוּ', sound: 'va-yom-ru', gloss: 'and they said', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אִתָּם mean in verse 8?', answer: 'With them.' },
      { prompt: 'Which part of אֲלֵיהֶם shows the persons?', answer: 'The ending, which points to them.' },
    ],
  },
  {
    slug: 'gen-more5-34-18',
    title: 'The verb to be in a plural clause',
    aim: 'See הָיוּ and וְהָיִינוּ as forms of the verb to be.',
    practices: ['Find the verb to be in verse 21.', 'Read וְהָיִינוּ and give its gloss.'],
    passage: { reference: 'Genesis 34:18–24', href: '/word/read?book=Genesis&chapter=34' },
    status: 'ready',
    notes: [
      { title: 'To be, past and plural', body: 'The verb to be appears with plural endings. הָיוּ means they were, and וְהָיִינוּ means and we became. The endings mark the person and number; the root carries the sense of being. Davidson gives these forms in its paradigm of הָיָה.' },
    ],
    steps: [
      {
        title: 'They were',
        body: 'In verse 21 the men are described with הֵם, and the verb of being stands nearby in the same clause.',
        lines: [
          { form: 'הֵם', sound: 'hem', gloss: 'they', href: '/lexicon/H1992' },
          { form: 'אִתָּנוּ', sound: 'it-ta-nu', gloss: 'with us', href: '/lexicon/H854' },
        ],
      },
      {
        title: 'We became',
        body: 'In verse 16 the brothers say וְהָיִינוּ לְעַם אֶחָד, and we became one people.',
        lines: [
          { form: 'לְעַם', sound: 'le-am', gloss: 'as a people', href: '/lexicon/H5971' },
          { form: 'אֶחָד', sound: 'e-khad', gloss: 'one', href: '/lexicon/H259' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְהָיִינוּ mean in verse 16?', answer: 'And we became.' },
      { prompt: 'What do the endings of these forms show?', answer: 'They show the person and number of the subject.' },
    ],
  },
  {
    slug: 'gen-more5-34-25',
    title: 'Two nouns joined by a conjunction',
    aim: 'Read a pair of names joined by וְ.',
    practices: ['Find the two names joined in verse 25.', 'Say the gloss of אֲחֵי דִינָה.'],
    passage: { reference: 'Genesis 34:25–31', href: '/word/read?book=Genesis&chapter=34' },
    status: 'ready',
    notes: [
      { title: 'Joining words', body: 'The conjunction וְ is prefixed to a word and means and. When two names are joined, the second carries the prefix. The pair then acts as one unit in the sentence. Harper notes this prefixed conjunction among the common particles.' },
    ],
    steps: [
      {
        title: 'Two brothers',
        body: 'In verse 25 the two sons of Jacob are named, joined by the prefixed conjunction.',
        lines: [
          { form: 'שְׁנֵי', sound: 'she-nei', gloss: 'two', href: '/lexicon/H8147' },
          { form: 'שִׁמְעוֹן', sound: 'shim-on', gloss: 'Simeon', href: '/lexicon/H8095' },
          { form: 'וְלֵוִי', sound: 've-le-vi', gloss: 'and Levi', href: '/lexicon/H3878' },
        ],
      },
      {
        title: 'Their sister',
        body: 'The same verse adds אֲחֵי דִינָה, the brothers of Dinah, a phrase without the conjunction.',
        lines: [
          { form: 'אֲחֵי', sound: 'a-khei', gloss: 'brothers of', href: '/lexicon/H251' },
          { form: 'דִינָה', sound: 'di-na', gloss: 'Dinah', href: '/lexicon/H1783' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix on וְלֵוִי do in verse 25?', answer: 'It joins Levi to Simeon as and.' },
      { prompt: 'Whose brothers are named in verse 25?', answer: 'The brothers of Dinah.' },
    ],
  },
  {
    slug: 'gen-more5-35-1',
    title: 'God tells Jacob to go up to Bethel',
    aim: 'Read the command to go up and build an altar, and notice the prefixed preposition on a place name.',
    practices: ['Say the command קוּם עֲלֵה aloud and give its gloss.', 'Find the word for altar and read its syllables.'],
    passage: { reference: 'Genesis 35:1–7', href: '/word/read?book=Genesis&chapter=35' },
    status: 'ready',
    notes: [
      { title: 'A command with a place', body: 'The verse opens with a series of short commands. עֲלֵה means go up. The word בֵית אֵל is a place name, and the preposition attached to a name is read as part of the word. Gesenius–Kautzsch–Cowley treats such prefixed prepositions briefly.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'Two short imperatives stand side by side.',
        lines: [
          { form: 'קוּם', sound: 'koom', gloss: 'arise', href: '/lexicon/H6965' },
          { form: 'עֲלֵה', sound: 'a-leh', gloss: 'go up', href: '/lexicon/H5927' },
        ],
      },
      {
        title: 'Name the place',
        body: 'The place name is written as two words here.',
        lines: [
          { form: 'בֵית אֵל', sound: 'bet el', gloss: 'Bethel' },
        ],
      },
      {
        title: 'The altar',
        body: 'The object of the command is an altar.',
        lines: [
          { form: 'מִזְבֵּחַ', sound: 'miz-be-akh', gloss: 'altar', href: '/lexicon/H4196' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עֲלֵה tell Jacob to do?', answer: 'It tells him to go up.' },
      { prompt: 'What is מִזְבֵּחַ?', answer: 'It is an altar.' },
    ],
  },
  {
    slug: 'gen-more5-35-8',
    title: 'Deborah is buried under the oak',
    aim: 'Read a short burial notice and see how a name is given to a place.',
    practices: ['Read וַתָּמָת and give its gloss.', 'Say the place name at the end of the verse.'],
    passage: { reference: 'Genesis 35:8–15', href: '/word/read?book=Genesis&chapter=35' },
    status: 'ready',
    notes: [
      { title: 'A name given to a place', body: 'The verse reports a death and a burial, then says that a name was called over the place. The final words are the name itself. BDB lists this name under its own entry.' },
    ],
    steps: [
      {
        title: 'The death and burial',
        body: 'Two verbs carry the notice.',
        lines: [
          { form: 'וַתָּמָת', sound: 'va-ta-mat', gloss: 'and she died', href: '/lexicon/H4191' },
          { form: 'וַתִּקָּבֵר', sound: 'va-tik-ka-ver', gloss: 'and she was buried', href: '/lexicon/H6912' },
        ],
      },
      {
        title: 'Under the oak',
        body: 'The burial place is marked by a tree.',
        lines: [
          { form: 'תַּחַת הָאַלּוֹן', sound: 'ta-khat ha-al-lon', gloss: 'under the oak' },
        ],
      },
      {
        title: 'The name called',
        body: 'The name is given in two words.',
        lines: [
          { form: 'אַלּוֹן בָּכוּת', sound: 'al-lon ba-khoot', gloss: 'Allon-bacuth' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who died in this verse?', answer: 'Deborah, Rebekah\'s nurse, died.' },
      { prompt: 'What name was called over the place?', answer: 'The name was Allon-bacuth.' },
    ],
  },
  {
    slug: 'gen-more5-35-16',
    title: 'Rachel dies on the way to Ephrathah',
    aim: 'Read the travel notice and the birth report, and notice the word for soul or life.',
    practices: ['Read וַתֵּלֶד and give its gloss.', 'Say נַפְשָׁהּ and give its gloss.'],
    passage: { reference: 'Genesis 35:16–22', href: '/word/read?book=Genesis&chapter=35' },
    status: 'ready',
    notes: [
      { title: 'Life and death in one verse', body: 'The verse reports that Rachel gave birth and that her labor was hard. The next verse tells of her life departing. The noun נֶפֶשׁ here means her life. Davidson gives the noun with the sense of life or self.' },
    ],
    steps: [
      {
        title: 'The journey and the birth',
        body: 'A travel verb and a birth verb open the report.',
        lines: [
          { form: 'וַיִּסְעוּ', sound: 'va-yis-u', gloss: 'and they set out', href: '/lexicon/H5265' },
          { form: 'וַתֵּלֶד', sound: 'va-te-led', gloss: 'and she bore', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'Her life',
        body: 'The noun carries a suffix for her.',
        lines: [
          { form: 'נַפְשָׁהּ', sound: 'naf-shah', gloss: 'her life', href: '/lexicon/H5315' },
        ],
      },
      {
        title: 'The place',
        body: 'The destination is named.',
        lines: [
          { form: 'אֶפְרָתָה', sound: 'ef-ra-tah', gloss: 'Ephrathah', href: '/lexicon/H672' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נַפְשָׁהּ mean here?', answer: 'It means her life.' },
      { prompt: 'Where were they traveling?', answer: 'They were traveling toward Ephrathah.' },
    ],
  },
  {
    slug: 'gen-more5-35-23',
    title: 'The sons of Leah are listed',
    aim: 'Read a list of names and see how the word for sons is joined to a name.',
    practices: ['Read בְּנֵי לֵאָה and give its gloss.', 'Say the first name in the list.'],
    passage: { reference: 'Genesis 35:23–29', href: '/word/read?book=Genesis&chapter=35' },
    status: 'ready',
    notes: [
      { title: 'A list with a heading', body: 'The verse begins with a heading, the sons of Leah, and then names them. The word בְּנֵי is the construct form of son and is joined to the mother\'s name. Harper presents this construct form in its noun tables.' },
    ],
    steps: [
      {
        title: 'The heading',
        body: 'The heading names the mother.',
        lines: [
          { form: 'בְּנֵי לֵאָה', sound: 'be-nay lay-ah', gloss: 'the sons of Leah' },
        ],
      },
      {
        title: 'The firstborn',
        body: 'The first name is marked as firstborn.',
        lines: [
          { form: 'בְּכוֹר', sound: 'be-khor', gloss: 'firstborn', href: '/lexicon/H1060' },
          { form: 'רְאוּבֵן', sound: 're-u-ven', gloss: 'Reuben', href: '/lexicon/H7205' },
        ],
      },
      {
        title: 'More names',
        body: 'The list continues with joined names.',
        lines: [
          { form: 'וְשִׁמְעוֹן', sound: 've-shim-on', gloss: 'and Simeon', href: '/lexicon/H8095' },
          { form: 'וְלֵוִי', sound: 've-lay-vee', gloss: 'and Levi', href: '/lexicon/H3878' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whose sons are listed first?', answer: 'The sons of Leah are listed first.' },
      { prompt: 'Who is called the firstborn?', answer: 'Reuben is called the firstborn.' },
    ],
  },
  {
    slug: 'gen-more5-36-1',
    title: 'These are the generations of Esau',
    aim: 'Read a genealogy opening and meet the demonstrative אֵלֶּה with a construct phrase.',
    practices: ['Read וְאֵלֶּה תֹּלְדוֹת עֵשָׂו aloud, then say what follows the demonstrative.', 'Point to the construct pair תֹּלְדוֹת עֵשָׂו and give its gloss.'],
    passage: { reference: 'Genesis 36:1–8', href: '/word/read?book=Genesis&chapter=36' },
    status: 'ready',
    notes: [
      { title: 'Demonstrative plus construct', body: 'אֵלֶּה means these and stands before the phrase it introduces. A following noun like תֹּלְדוֹת is in the construct state, bound to the name that follows it. Gesenius–Kautzsch–Cowley treats this pairing under the demonstrative.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The line begins with the conjunction and the demonstrative, then the bound noun, then the name.',
        lines: [
          { form: 'וְאֵלֶּה', sound: 've-e-le', gloss: 'and these', href: '/lexicon/H428' },
          { form: 'תֹּלְדוֹת', sound: 'tol-dot', gloss: 'generation', href: '/lexicon/H8435' },
          { form: 'עֵשָׂו', sound: 'e-sav', gloss: 'Esau', href: '/lexicon/H6215' },
        ],
      },
      {
        title: 'The closing identification',
        body: 'The verse ends with a pronoun and a name, naming who Esau is.',
        lines: [
          { form: 'הוּא', sound: 'hoo', gloss: 'he', href: '/lexicon/H1931' },
          { form: 'אֱדוֹם', sound: 'e-dom', gloss: 'Edom', href: '/lexicon/H123' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵלֶּה mean here?', answer: 'It means these and introduces the phrase that follows.' },
      { prompt: 'What is the gloss of תֹּלְדוֹת?', answer: 'It means generation.' },
    ],
  },
  {
    slug: 'gen-more5-36-9',
    title: 'The sons of Esau by their mothers',
    aim: 'Notice the construct chain בֶּן עָדָה and how a mother is named with אֵשֶׁת.',
    practices: ['Read אֱלִיפַז בֶּן עָדָה and say which word is bound to which.', 'Read אֵשֶׁת עֵשָׂו and give its gloss.'],
    passage: { reference: 'Genesis 36:9–19', href: '/word/read?book=Genesis&chapter=36' },
    status: 'ready',
    notes: [
      { title: 'Bound nouns in a list', body: 'In a genealogy a son is named with בֶּן followed by his mother, and the mother is identified as אֵשֶׁת עֵשָׂו. Both nouns are in the construct state and take their meaning from the name after them. Davidson describes this bound form briefly.' },
    ],
    steps: [
      {
        title: 'A son and his mother',
        body: 'The name comes first, then the bound noun son, then the mother\'s name.',
        lines: [
          { form: 'אֱלִיפַז', sound: 'e-lee-faz', gloss: 'Eliphaz', href: '/lexicon/H464' },
          { form: 'בֶּן', sound: 'ben', gloss: 'son', href: '/lexicon/H1121' },
          { form: 'עָדָה', sound: 'a-da', gloss: 'Adah', href: '/lexicon/H5711' },
        ],
      },
      {
        title: 'The wife of Esau',
        body: 'The same bound pattern names the wife.',
        lines: [
          { form: 'אֵשֶׁת', sound: 'e-shet', gloss: 'wife', href: '/lexicon/H802' },
          { form: 'עֵשָׂו', sound: 'e-sav', gloss: 'Esau', href: '/lexicon/H6215' },
        ],
      },
    ],
    checks: [
      { prompt: 'In בֶּן עָדָה, which noun is bound?', answer: 'בֶּן is bound and takes its sense from the name עָדָה.' },
      { prompt: 'What does אֵשֶׁת mean in אֵשֶׁת עֵשָׂו?', answer: 'It means wife of Esau.' },
    ],
  },
  {
    slug: 'gen-more5-36-20',
    title: 'The sons of Seir the Horite',
    aim: 'Read a list of names introduced by אֵלֶּה and a plural participle יֹשְׁבֵי.',
    practices: ['Read אֵלֶּה בְנֵי שֵׂעִיר and name the bound noun.', 'Read יֹשְׁבֵי הָאָרֶץ and give its gloss.'],
    passage: { reference: 'Genesis 36:20–30', href: '/word/read?book=Genesis&chapter=36' },
    status: 'ready',
    notes: [
      { title: 'A plural participle in construct', body: 'יֹשְׁבֵי is a plural form built from the verb to dwell and is bound to הָאָרֶץ, giving those who dwell in the land. BDB lists the root with this sense.' },
    ],
    steps: [
      {
        title: 'The opening list',
        body: 'The demonstrative introduces the bound noun sons, then the ancestor\'s name.',
        lines: [
          { form: 'אֵלֶּה', sound: 'e-le', gloss: 'these', href: '/lexicon/H428' },
          { form: 'בְנֵי', sound: 'yosh-ve', gloss: 'sons of', href: '/lexicon/H1121' },
          { form: 'שֵׂעִיר', sound: 'se-eer', gloss: 'Seir', href: '/lexicon/H8165' },
        ],
      },
      {
        title: 'Dwellers in the land',
        body: 'The bound plural form is followed by the land with the article.',
        lines: [
          { form: 'יֹשְׁבֵי', sound: 'yo-she-ve', gloss: 'dwellers of', href: '/lexicon/H3427' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the land', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does יֹשְׁבֵי הָאָרֶץ mean?', answer: 'It means dwellers of the land.' },
      { prompt: 'Which word does אֵלֶּה introduce in this verse?', answer: 'It introduces בְנֵי שֵׂעִיר, the sons of Seir.' },
    ],
  },
  {
    slug: 'gen-more5-36-31',
    title: 'The kings who reigned in Edom',
    aim: 'Meet the verb מָלְכוּ and the phrase לִפְנֵי מְלָךְ מֶלֶךְ.',
    practices: ['Read הַמְּלָכִים אֲשֶׁר מָלְכוּ and give the gloss of the verb.', 'Read לִפְנֵי מְלָךְ מֶלֶךְ and say what it means.'],
    passage: { reference: 'Genesis 36:31–43', href: '/word/read?book=Genesis&chapter=36' },
    status: 'ready',
    notes: [
      { title: 'A verb and its related noun', body: 'מָלְכוּ is a plural verb meaning they reigned, and the same root appears again as the noun מֶלֶךְ, king. Hebrew often sets a verb beside a noun from the same root. Harper notes such word pairs in passing.' },
    ],
    steps: [
      {
        title: 'The kings and their reign',
        body: 'The noun with the article comes first, then the relative word, then the verb.',
        lines: [
          { form: 'הַמְּלָכִים', sound: 'ham-la-kheem', gloss: 'the kings', href: '/lexicon/H4428' },
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'who', href: '/lexicon/H834' },
          { form: 'מָלְכוּ', sound: 'mal-khoo', gloss: 'they reigned', href: '/lexicon/H4427' },
        ],
      },
      {
        title: 'Before a king reigned',
        body: 'The preposition before is followed by a verb form and then the noun king.',
        lines: [
          { form: 'לִפְנֵי', sound: 'leef-ne', gloss: 'before', href: '/lexicon/H6440' },
          { form: 'מֶלֶךְ', sound: 'me-lekh', gloss: 'king', href: '/lexicon/H4428' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מָלְכוּ mean?', answer: 'It means they reigned.' },
      { prompt: 'What does לִפְנֵי mean here?', answer: 'It means before, in the phrase before a king reigned.' },
    ],
  },
]
