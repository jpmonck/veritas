/**
 * The pastoral index: the distress a reader names, mapped to the verses of
 * Scripture that answer it.
 *
 * Why this exists. Topic retrieval is lexical: `loadTopicPassage` searches the
 * words a question prints. That works when the question names what Scripture
 * names (`anxiety`, `suffering`, `the Holy Spirit`) and fails when it does not:
 * `My world is falling apart` plans `["apart"]` and packs eight verses about
 * *apart*, and `I am addicted` finds the single stored verse that prints the
 * word. The defect is not a missing synonym — it is that a distress state is
 * not a keyword. This module supplies the meaning the corpus cannot: each theme
 * lists the reader-language that expresses it, and a hand-measured, ordered set
 * of verses that answer it.
 *
 * Every reference here was read back from `cached_translations` before it was
 * committed, and every `quote` is a substring of that stored AIV text
 * (whitespace-normalised, case-insensitive). The verification is not a comment:
 * `scripts/verify-pastoral-index.ts` re-reads the corpus and fails on a
 * reference that is absent, duplicated inside a theme, or no longer prints its
 * quote. Re-run it after a corpus import.
 *
 * The `cues` are reader language, not corpus language. They are matched only
 * against a first-person question (see `matchPastoralTheme`), and the two
 * grammatical tags the guards depend on are deliberately absent: `anxious` is
 * not a cue (the anxiety guard must stay on the lexical path) and `suffer*` is
 * not a cue (the theodicy guard is not first-person). A cue is a shape a
 * reader types, not a word the Bible prints, which is why the same idea is
 * often both a cue here and a lexical term there.
 */

export interface PastoralVerse {
  /** The stored `cached_translations.reference`, exactly as the corpus spells it. */
  reference: string
  /**
   * A distinctive substring of the stored AIV text, used by the verifier and by
   * the tests. It is evidence that the verse says what this theme claims, not
   * a display string; the passage is packed from the corpus row itself.
   */
  quote: string
}

export interface PastoralTheme {
  /** Stable id, used by the note and the tests. */
  id: string
  /**
   * The reader-facing name of the distress, used only in the packet note
   * (`These are the verses in Scripture chosen for …`). It never enters the
   * answer: `VOICE_RULES` forbids echoing the note.
   */
  note: string
  /** Reader-language shapes, tried in order; the first theme that matches wins. */
  cues: readonly RegExp[]
  /** Verses in the order a pastor would read them. At most `TOPIC_VERSE_CAP`. */
  verses: readonly PastoralVerse[]
}

/**
 * The arm answers the reader's own distress, not a question about distress.
 * `Why does God allow suffering in the world?` is a theodicy question and keeps
 * the lexical path; `I feel like God has abandoned me` is the reader's own
 * state. The test is the grammar of the question, not its vocabulary.
 */
const FIRST_PERSON = /\b(?:i|i'm|im|i've|ive|i'd|i'll|my|me|myself|mine|we|we're|our|ours|us)\b/i

/**
 * The themes, in match order. Order is part of the data: `my marriage is
 * falling apart` must reach `marriage` before `collapse` reaches it through
 * `falling apart`, and `I cannot forgive myself` must reach `guilt` before
 * `unforgiveness` reads the same verb.
 *
 * The verse lists are not exhaustive and are not meant to be. Eight is the
 * packet's own verse cap, and the order is the pastoral order: the verse that
 * names the state first, then the one that carries the promise, then the
 * practice. A theme with fewer than eight curated verses would let the lexical
 * path fill the tail; every theme here carries eight so the packet is the
 * curated set exactly.
 */
export const PASTORAL_THEMES: readonly PastoralTheme[] = [
  {
    id: 'abandonment',
    note: 'feeling abandoned by God',
    cues: [
      /\babandon(?:ed|s|ing)?\b/i,
      /\b(?:god|he) (?:has )?(?:left|forgotten|forsaken) me\b/i,
      /\b(?:god|he) (?:is|feels) (?:far|silent|distant)\b/i,
      /\bwhere (?:is|are) (?:god|you)\b/i,
      /\bdoesn'?t (?:hear|listen to) me\b/i,
    ],
    verses: [
      { reference: 'Psalms 34:18', quote: 'The LORD is near to the brokenhearted' },
      { reference: 'Psalms 34:17', quote: 'delivered them from all their troubles' },
      { reference: 'Deuteronomy 31:8', quote: 'He will not fail you nor forsake you' },
      { reference: 'Hebrews 13:5', quote: 'I will never leave you nor will I ever forsake you' },
      { reference: 'Isaiah 49:15', quote: 'yet I will not forget you' },
      { reference: 'Psalms 27:10', quote: 'the LORD will gather me to Himself' },
      { reference: 'Psalms 13:1', quote: 'Will you forget me forever?' },
      { reference: 'Lamentations 3:22', quote: 'his mercies never come to an end' },
    ],
  },
  {
    id: 'grief',
    note: 'grief and loss',
    cues: [
      /\bgrie(?:f|ving|ved|ves)\b/i,
      /\b(?:the )?loss of (?:my|our|a|the|his|her)\b/i,
      /\b(?:my|our) [a-z]+ (?:died|has died|passed away)\b/i,
      /\b(?:died|passed away) (?:last|this|yesterday|recently)\b/i,
      /\b(?:mourning|bereave\w*|funeral)\b/i,
    ],
    verses: [
      { reference: 'Matthew 5:4', quote: 'Blessed are those who mourn, for they will be comforted' },
      { reference: 'Psalms 34:18', quote: 'saves those crushed in spirit' },
      { reference: 'John 11:35', quote: 'Jesus wept' },
      { reference: '1 Thessalonians 4:13', quote: 'you may not grieve as the rest do who have no hope' },
      { reference: 'Revelation 21:4', quote: 'God will wipe away every tear from their eyes' },
      { reference: 'Psalms 23:4', quote: 'your rod and your staff, they comfort me' },
      { reference: 'Romans 12:15', quote: 'weep with those who weep' },
      { reference: 'Ecclesiastes 3:4', quote: 'a time to mourn and a time to dance' },
    ],
  },
  {
    id: 'despair',
    note: 'despair and hopelessness',
    cues: [
      /\bhopeless\b/i,
      /\bno (?:hope|way out|point|reason to (?:live|go on))\b/i,
      /\b(?:can'?t|cannot|don'?t want to) go on\b/i,
      /\b(?:end (?:my life|it all)|kill myself|suicid\w*|want to die)\b/i,
      /\bnothing (?:matters|will ever (?:change|get better))\b/i,
      /\bat the end of my rope\b/i,
    ],
    verses: [
      { reference: 'Psalms 42:11', quote: 'Hope in God, for I will yet praise Him' },
      { reference: 'Psalms 43:5', quote: 'Hope in God; for I shall again praise him' },
      { reference: 'Jeremiah 29:11', quote: 'to give you a future and a hope' },
      { reference: 'Romans 8:18', quote: 'not worthy to be compared with the glory' },
      { reference: '2 Corinthians 4:8', quote: 'perplexed, but not in despair' },
      { reference: 'Isaiah 41:10', quote: 'I will strengthen you, I will help you' },
      { reference: 'Psalms 40:2', quote: 'set my feet upon a rock' },
      { reference: 'Lamentations 3:23', quote: 'great is Your faithfulness' },
    ],
  },
  {
    id: 'fear-of-death',
    note: 'fear of death',
    cues: [
      /\bafraid (?:of|to) (?:die|dying|death)\b/i,
      /\b(?:scared|terrified) (?:of )?(?:dying|death)\b/i,
      /\bfear of (?:dying|death)\b/i,
      /\b(?:terminal(?:ly)? ill|given \w+ (?:months|weeks) to live)\b/i,
      /\bwhat happens (?:when|after) i die\b/i,
    ],
    verses: [
      { reference: 'Hebrews 2:15', quote: 'through fear of death, were held in slavery' },
      { reference: 'Psalms 23:4', quote: 'I will fear no evil, for you are with me' },
      { reference: 'John 11:25', quote: 'I am the resurrection and the life' },
      { reference: '1 Corinthians 15:55', quote: 'Where, O death, is your victory?' },
      { reference: '2 Timothy 1:7', quote: 'not give us a spirit of cowardice' },
      { reference: 'Isaiah 41:10', quote: 'Do not fear, for I am with you' },
      { reference: 'Psalms 116:15', quote: 'Precious in the sight of the LORD is the death of his faithful ones' },
      { reference: 'Romans 8:38', quote: 'neither death nor life' },
    ],
  },
  {
    id: 'guilt',
    note: 'guilt and shame',
    cues: [
      /\bforgive myself\b/i,
      /\b(?:guilt\w*|ashamed|shame\w*)\b/i,
      /\b(?:i )?(?:hate|can'?t stand) myself\b/i,
      /\bi (?:keep )?(?:failed|messed (?:up|it up))\b/i,
      /\bmy (?:worst )?(?:sin|mistake)\b/i,
    ],
    verses: [
      { reference: '1 John 1:9', quote: 'he is faithful and just to forgive us our sins' },
      { reference: 'Psalms 103:12', quote: 'As far as the east is from the west' },
      { reference: 'Isaiah 1:18', quote: 'they shall be as white as snow' },
      { reference: 'Romans 8:1', quote: 'there is now no condemnation' },
      { reference: 'Micah 7:19', quote: 'cast all their sins into the depths of the sea' },
      { reference: 'Psalms 51:2', quote: 'Wash me thoroughly from my iniquity' },
      { reference: 'Hebrews 10:22', quote: 'having our hearts sprinkled clean from an evil conscience' },
      { reference: '2 Corinthians 5:17', quote: 'that person is a new creation' },
    ],
  },
  {
    id: 'addiction',
    note: 'addiction and slavery to a habit',
    cues: [
      /\baddict(?:ed|ion|s)?\b/i,
      /\bcan'?t stop (?:drinking|using|gambling|smoking|looking|eating)\b/i,
      /\b(?:alcohol(?:ic)?|drugs?|porn\w*|gambling|vaping?)\b/i,
      /\bhooked on\b/i,
      /\benslaved to\b/i,
    ],
    verses: [
      { reference: '1 Corinthians 6:19', quote: 'your body is a temple of the Holy Spirit' },
      { reference: 'Romans 6:14', quote: 'sin will not have dominion over you' },
      { reference: 'John 8:36', quote: 'if the Son sets you free, you will be truly free' },
      { reference: 'Galatians 5:1', quote: 'do not again be burdened by a yoke of slavery' },
      { reference: 'Psalms 107:14', quote: 'tore apart their bonds' },
      { reference: '2 Corinthians 12:9', quote: 'My grace is sufficient for you' },
      { reference: 'Titus 2:12', quote: 'renounce ungodliness and worldly passions' },
      { reference: '1 Corinthians 10:13', quote: 'will also provide with the temptation the way out' },
    ],
  },
  {
    id: 'loneliness',
    note: 'loneliness',
    cues: [
      /\blonel(?:y|iness)\b/i,
      /\ball alone\b/i,
      /\bno one (?:cares|understands|is there|to talk to)\b/i,
      /\b(?:have|has) no (?:friends|one)\b/i,
      /\bisolated\b/i,
    ],
    verses: [
      { reference: 'Psalms 68:6', quote: 'God sets the lonely in families' },
      { reference: 'Psalms 25:16', quote: 'for I am solitary and afflicted' },
      { reference: 'John 14:18', quote: 'I will not leave you as orphans' },
      { reference: 'Hebrews 13:5', quote: 'I will never leave you nor will I ever forsake you' },
      { reference: 'Isaiah 41:10', quote: 'do not be dismayed, for I am your God' },
      { reference: 'Psalms 139:7', quote: 'Where could I go from Your Spirit?' },
      { reference: '2 Timothy 4:17', quote: 'the Lord stood by me and strengthened me' },
      { reference: 'Psalms 27:10', quote: 'though my father and my mother have forsaken me' },
    ],
  },
  {
    id: 'marriage',
    note: 'a marriage under strain',
    cues: [
      /\b(?:my|our) marriage\b/i,
      /\bdivorc\w*\b/i,
      /\b(?:separation|separated from my (?:husband|wife))\b/i,
      /\b(?:affair|cheated on me)\b/i,
      /\b(?:husband|wife) (?:left|walked out|hates me|wants (?:out|a divorce))\b/i,
    ],
    verses: [
      { reference: '1 Corinthians 7:11', quote: 'let her remain unmarried or else be reconciled to her husband' },
      { reference: 'Ephesians 5:25', quote: 'Husbands, love your wives' },
      { reference: 'Malachi 2:16', quote: 'I hate divorce' },
      { reference: 'Matthew 19:6', quote: 'what God has joined together, let no man separate' },
      { reference: 'Colossians 3:13', quote: 'forgiving each other' },
      { reference: 'James 1:5', quote: 'if any of you lacks wisdom, let him ask of God' },
      { reference: '1 Corinthians 13:4', quote: 'Love is patient, love is kind' },
      { reference: 'Psalms 34:18', quote: 'The LORD is near to the brokenhearted' },
    ],
  },
  {
    id: 'collapse',
    note: 'a life that feels like it is falling apart',
    cues: [
      /\b(?:world|life|everything) (?:is )?falling apart\b/i,
      /\bfalling apart\b/i,
      /\bfall(?:ing)? to pieces\b/i,
      /\beverything (?:is )?(?:crumbling|caving in|spiraling|out of control)\b/i,
      /\bi (?:can'?t|cannot) (?:cope|handle (?:it|this) anymore)\b/i,
    ],
    verses: [
      { reference: 'Psalms 46:1', quote: 'God is our refuge and strength, a very present help in trouble' },
      { reference: 'Psalms 40:2', quote: 'He brought me up out of the pit' },
      { reference: '2 Corinthians 4:8', quote: 'hard-pressed in every way, but not crushed' },
      { reference: '2 Corinthians 4:9', quote: 'persecuted, but not abandoned' },
      { reference: 'Isaiah 41:10', quote: 'I will uphold you with my righteous right hand' },
      { reference: 'Psalms 73:26', quote: 'God is the strength of my heart' },
      { reference: 'Psalms 34:19', quote: 'the LORD delivers him out of them all' },
      { reference: 'Isaiah 43:2', quote: 'they shall not overwhelm you' },
    ],
  },
  {
    id: 'panic',
    note: 'panic and overwhelming anxiety',
    cues: [
      /\bpanic(?:king|s|ked)?\b/i,
      /\bcan'?t breathe\b/i,
      /\bheart (?:is )?racing\b/i,
      /\bspiraling\b/i,
      /\boverwhelm(?:ed|ing)\b/i,
    ],
    verses: [
      { reference: 'Philippians 4:6', quote: 'Do not be anxious about anything' },
      { reference: 'Philippians 4:7', quote: 'the peace of God, which surpasses all understanding' },
      { reference: '1 Peter 5:7', quote: 'Cast all your anxiety on him, because he cares for you' },
      { reference: 'Matthew 6:34', quote: 'do not be anxious about tomorrow' },
      { reference: 'Psalms 94:19', quote: 'your consolations delighted my soul' },
      { reference: 'John 14:27', quote: 'Let not your heart be troubled' },
      { reference: 'Psalms 55:22', quote: 'Cast your burden upon the LORD' },
      { reference: 'Isaiah 26:3', quote: 'You will keep in perfect peace' },
    ],
  },
  {
    id: 'anger',
    note: 'anger',
    cues: [
      /\banger\b/i,
      /\bangry\b/i,
      /\b(?:rage|furious|enraged)\b/i,
      /\bi (?:could )?(?:kill|strangle) (?:him|her|them)\b/i,
      /\bso (?:angry|mad) (?:at|with)\b/i,
    ],
    verses: [
      { reference: 'Ephesians 4:26', quote: 'Be angry and do not sin' },
      { reference: 'James 1:20', quote: "a man's anger does not produce the righteousness of God" },
      { reference: 'Proverbs 15:18', quote: 'one who is slow to anger quiets contention' },
      { reference: 'Psalms 37:8', quote: 'Cease from anger and forsake wrath' },
      { reference: 'Colossians 3:8', quote: 'put away all these things: anger, rage, malice' },
      { reference: 'Proverbs 29:11', quote: 'a wise man quietly holds it back' },
      { reference: 'Ephesians 4:31', quote: 'Let all bitterness and rage and anger' },
      { reference: 'Romans 12:19', quote: 'Do not avenge yourselves' },
    ],
  },
  {
    id: 'unforgiveness',
    note: 'an unforgiving heart',
    cues: [
      /\bunforgiv\w*\b/i,
      /\bcan'?t (?:forgive|let (?:it|that) go)\b/i,
      /\bcannot (?:forgive|let (?:it|that) go)\b/i,
      /\b(?:bitter|bitterness|resent\w*)\b/i,
      /\b(?:they|he|she) (?:hurt|betrayed|wronged) me\b/i,
    ],
    verses: [
      { reference: 'Ephesians 4:32', quote: 'be kind to one another, tenderhearted, forgiving one another' },
      { reference: 'Colossians 3:13', quote: 'just as the Lord forgave you, so also you must forgive' },
      { reference: 'Matthew 6:14', quote: 'if you forgive people their trespasses' },
      { reference: 'Hebrews 12:15', quote: 'no root of bitterness springs up' },
      { reference: 'Mark 11:25', quote: 'forgive, if you have anything against anyone' },
      { reference: 'Luke 6:37', quote: 'Release, and you will be released' },
      { reference: '1 Peter 4:8', quote: 'love covers a multitude of sins' },
      { reference: 'Matthew 18:22', quote: 'up to seventy times seven' },
    ],
  },
  {
    id: 'illness',
    note: 'illness',
    cues: [
      /\b(?:sick|sickness|illness|disease|diagnos\w*|cancer|tumou?r)\b/i,
      /\b(?:in|at) (?:the )?hospital\b/i,
      /\b(?:surgery|operation|chemo\w*|chronic pain)\b/i,
      /\b(?:my|our) (?:body|health) (?:is )?(?:failing|breaking down)\b/i,
    ],
    verses: [
      { reference: 'Psalms 41:3', quote: 'The LORD sustains him on his sickbed' },
      { reference: 'James 5:14', quote: 'Let him call for the elders of the church' },
      { reference: 'Psalms 103:3', quote: 'who heals all your diseases' },
      { reference: 'Isaiah 53:5', quote: 'by His wounds we are healed' },
      { reference: 'Jeremiah 17:14', quote: 'Heal me, O LORD, and I shall be healed' },
      { reference: 'Psalms 30:2', quote: 'I cried out to you, and you healed me' },
      { reference: '2 Corinthians 12:9', quote: 'My power is perfected in weakness' },
      { reference: 'Psalms 147:3', quote: 'He who heals the brokenhearted' },
    ],
  },
  {
    id: 'poverty',
    note: 'poverty and want',
    cues: [
      /\b(?:poverty|poor|broke|bankrupt)\b/i,
      /\bcan'?t (?:pay|afford)\b/i,
      /\b(?:debt|financial (?:trouble|ruin))\b/i,
      /\b(?:lost|out of) (?:my|a) job\b/i,
      /\bunemploy\w*\b/i,
      /\bno (?:money|income)\b/i,
    ],
    verses: [
      { reference: 'Philippians 4:19', quote: 'my God will fully supply every need of yours' },
      { reference: 'Matthew 6:33', quote: 'seek first his kingdom and his righteousness' },
      { reference: 'Psalms 37:25', quote: 'I have never seen the righteous forsaken' },
      { reference: 'Proverbs 30:8', quote: 'give me neither poverty nor riches' },
      { reference: 'Hebrews 13:5', quote: 'being content with what you have' },
      { reference: 'Psalms 34:10', quote: 'those who seek the LORD will not lack any good thing' },
      { reference: 'Isaiah 41:17', quote: 'I, the God of Israel, will not forsake them' },
      { reference: 'Psalms 23:1', quote: 'The LORD is my shepherd; I shall not lack' },
    ],
  },
  {
    id: 'doubt',
    note: 'doubt',
    cues: [
      /\bdoubt\w*\b/i,
      /\bis god (?:even )?real\b/i,
      /\b(?:lost|losing|losing my) (?:faith|belief)\b/i,
      /\bdon'?t believe (?:anymore|in god)\b/i,
      /\bmy faith (?:is )?(?:weak|gone|dying)\b/i,
      /\bdeconstruct\w*\b/i,
    ],
    verses: [
      { reference: 'John 20:27', quote: 'do not become unbelieving but believing' },
      { reference: 'Mark 9:24', quote: 'I believe; help my unbelief!' },
      { reference: 'Hebrews 11:1', quote: 'faith is the substance of things hoped for' },
      { reference: 'James 1:6', quote: 'ask in faith, doubting nothing' },
      { reference: 'Psalms 73:26', quote: 'God is the strength of my heart' },
      { reference: 'Jude 1:22', quote: 'have mercy on some, who are doubting' },
      { reference: 'Romans 10:17', quote: 'faith comes from hearing' },
      { reference: '1 Peter 1:8', quote: 'you believe and exult with joy inexpressible' },
    ],
  },
]

/** Every theme id, in match order. */
export const PASTORAL_THEME_IDS = PASTORAL_THEMES.map((theme) => theme.id)

/**
 * The pastoral theme a question names, or `null` when it names none.
 *
 * Three things are deliberately true here:
 *
 * - Only a first-person question is routed. The arm exists for the reader's
 *   own distress; `Why does God allow suffering in the world?` is a question
 *   about suffering and keeps the lexical packet byte-for-byte.
 * - `anxious` and `suffer*` are not cues. They are the two ranking guards in
 *   the distress neighbourhood, and the arm must not touch them; their cues
 *   are absent by construction rather than suppressed afterwards, so there is
 *   no rule to get wrong later.
 * - Match order is the data's, not a score's. A question with two plausible
 *   themes (`my marriage is falling apart`) is the more specific one, which is
 *   why `marriage` is listed before `collapse`.
 */
export function matchPastoralTheme(question: string): PastoralTheme | null {
  if (!FIRST_PERSON.test(question)) return null
  for (const theme of PASTORAL_THEMES) {
    if (theme.cues.some((cue) => cue.test(question))) return theme
  }
  return null
}

/**
 * The note the packet carries for a pastoral passage. It is model-facing, in
 * the shape `study-interpretation` already reads for the reader's chip
 * (`Reading about …`), and it states what actually happened: the verses were
 * chosen for the distress, not matched against a word.
 */
export function pastoralNote(theme: PastoralTheme): string {
  return `These are the verses in Scripture chosen for ${theme.note}.`
}
