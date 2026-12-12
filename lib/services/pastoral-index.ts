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
 * against the reader's own question (see `matchPastoralThemes` and
 * `isOtherDirected`), and the two grammatical tags the guards depend on are
 * deliberately absent: `anxious` is not a cue (the anxiety guard must stay on
 * the lexical path) and `suffer*` is not a cue (the theodicy guard is not
 * first-person). A cue is a shape a reader types, not a word the Bible prints,
 * which is why the same idea is often both a cue here and a lexical term there.
 *
 * Three rules make the routing precise, and each is exercised by the tests:
 *
 * - It answers the reader's own distress. A named other person as the subject
 *   of the distress (`my mother is grieving`) or a help/counselling frame
 *   (`grief counselling for a friend`, `how do I help my friend`) falls through
 *   to the lexical path. The reader's own loss is not other-directed: `I am
 *   grieving the loss of my father` routes, because the father is the one who
 *   died, not the one who is grieving.
 * - Two distress statements in one question carry two themes, but only when
 *   they are in different clauses. `my marriage is falling apart` matches both
 *   `marriage` and `collapse` in one clause and stays a marriage packet;
 *   `my marriage is falling apart and I feel hopeless` is two statements and
 *   carries marriage and despair, four verses each.
 * - A single-theme question keeps the first theme in index order and all eight
 *   curated verses, exactly as before the two-theme rule existed.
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
  /** Reader-language shapes. Additions may not move an existing theme's match. */
  cues: readonly RegExp[]
  /** Verses in the order a pastor would read them. At most `TOPIC_VERSE_CAP`. */
  verses: readonly PastoralVerse[]
}

/**
 * A first-person pronoun, the arm's broadest gate. `we`/`our` count because a
 * household's distress is the reader's too.
 */
const FIRST_PERSON = /\b(?:i|i'm|im|i've|ive|i'd|i'll|my|me|myself|mine|we|we're|our|ours|us)\b/i

/**
 * Declarative shapes that name the reader's own experience without printing a
 * pronoun: `It all feels like too much`, `everything is falling apart`, `God
 * feels far away`. Each is a statement about the speaker's world, not a
 * third-person teaching question ("Why is everything in the church falling
 * apart?" does not match `everything is`), and the theme cue still has to
 * match. The list is deliberately small, and it is part of the gate.
 */
const EXPERIENCE_NEAR =
  /\b(?:it all|everything (?:is|feels)|nothing (?:matters|is left|will ever|helps|works|is working)|god (?:feels|is (?:silent|distant|far))|life (?:feels|is))\b/i

/** The people whose distress is someone else's when they are its subject. */
const OTHER_PERSON =
  '(?:friends?|mother|father|mum|mom|dad|sister|brother|son|daughter|husband|wife|partner|spouse|child|children|parent|parents|grandmother|grandfather|grandma|grandpa|aunt|uncle|cousin|neighbou?r|colleague|coworker|co-worker|pastor|family member|loved one)'

/** The states that make a named other person the one in distress. */
const OTHER_DISTRESS =
  '(?:griev\\w*|mourn\\w*|depress\\w*|hopeless|struggl\\w*|suicid\\w*|self[- ]harm\\w*|addict\\w*|overwhelm\\w*|numb|abandon\\w*|breakdown|cutt(?:ing|er)\\w*)'

/**
 * The other-directed gate.
 *
 * The arm answers the reader's own distress, not a question about someone
 * else's. A first-person pronoun anywhere in the question is not enough:
 * `I want grief counselling for a friend` is first-person and still about a
 * friend. These frames put another person in the distress, or name a
 * help-seeking purpose, and they fall through to the lexical path.
 *
 * The distinction is grammatical rather than topical. `I am grieving the loss
 * of my father` is the reader's grief (the father died); `my father is
 * grieving` is the father's. Death and dying are deliberately absent from
 * `OTHER_DISTRESS`: `my mother is dying` is the reader's anticipatory loss,
 * not the mother's distress about a feeling.
 */
const OTHER_DIRECTED: readonly RegExp[] = [
  // "grief counselling for a friend", "help for my mother", "advice for a loved one"
  new RegExp(
    `\\b(?:counsel{1,2}ing|therapy|help|support|advice|guidance|resources?|books?|verses?)\\b[^.!?]{0,60}\\bfor\\s+(?:a|an|my|our|his|her|their)\\s+${OTHER_PERSON}\\b`,
    'i',
  ),
  // "how do I help my friend", "how can I support my mother"
  new RegExp(
    `\\bhow (?:do|can|could|should) i (?:help|support|comfort|care for|encourage|pray for)\\s+(?:(?:someone|somebody)|(?:a|an|my|our|his|her|their)\\s+${OTHER_PERSON})\\b`,
    'i',
  ),
  // "someone I love is grieving" (not "someone I love has died", which is the
  // reader's own loss, and not "someone I love rejected me")
  new RegExp(
    `\\b(?:someone|somebody) (?:that |who )?i (?:love|care about|know) (?:is|was|are|were|has|have|had|feels?|seems?|keeps?)\\b[^.!?]{0,40}?\\b${OTHER_DISTRESS}\\b`,
    'i',
  ),
  // "a friend of mine is grieving" (not "a friend of mine has died")
  new RegExp(
    `\\b(?:a|my|our)\\s+(?:best\\s+)?friend\\s+of\\s+mine\\s+(?:is|was|are|were|has|have|had|feels?|seems?|keeps?)\\b[^.!?]{0,40}?\\b${OTHER_DISTRESS}\\b`,
    'i',
  ),
  // "my friend who is grieving", "a mother who is struggling" (not "who is dying")
  new RegExp(
    `\\b(?:a|my|our)\\s+(?:best\\s+)?${OTHER_PERSON}\\s+who\\s+(?:is|was|has|have|had|feels?|seems?|keeps?)\\b[^.!?]{0,40}?\\b${OTHER_DISTRESS}\\b`,
    'i',
  ),
  // "my mother is grieving", "a friend is struggling", "my son has been depressed"
  new RegExp(
    `\\b(?:my|our|a|an)\\s+${OTHER_PERSON}\\s+(?:is|was|are|were|has|have|had|feels?|seems?|struggl\\w*|keeps?)\\b[^.!?]{0,60}?\\b${OTHER_DISTRESS}\\b`,
    'i',
  ),
  // "my friend is struggling", "my brother struggles" — the distress verb is
  // the predicate, not a following object.
  new RegExp(
    `\\b(?:my|our|a|an)\\s+${OTHER_PERSON}\\s+(?:struggl(?:es|ing)|relaps(?:e|ed|ing)|cut(?:s|ting))\\b`,
    'i',
  ),
  // "she is grieving", "they are struggling" at a clause start, but not
  // "I feel like she is ...", which is the reader's own framing of another.
  new RegExp(
    `(?:^|[.!?;,]\\s*|\\band\\s+|\\bbut\\s+)(?:he|she|they)\\s+(?:is|was|are|were|has been|have been|feels?|seems?|keeps?)\\b[^.!?]{0,40}?\\b${OTHER_DISTRESS}\\b`,
    'i',
  ),
]

/** Two themes is the most one question carries; each theme then gives four verses. */
export const MAX_PASTORAL_THEMES = 2
/** Verses a theme contributes when a second theme also fires. */
export const PASTORAL_TWO_THEME_VERSES = 4

/**
 * The themes, in match order. Order is part of the data: `my marriage is
 * falling apart` must reach `marriage` before `collapse` reaches it through
 * `falling apart`, and `I cannot forgive myself` must reach `guilt` before
 * `unforgiveness` reads the same verb. The broadest affect (`sadness`) is
 * last for the same reason: a question that also names a narrower distress
 * keeps that distress's theme first.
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
      /\b(?:god|he) (?:isn'?t|is not|doesn'?t|does not|won'?t) (?:listening|hear(?:ing)? me)\b/i,
      /\bcan'?t (?:feel|hear) (?:god|him)(?: anymore| at all| these days)?\b/i,
      /\b(?:feel|feels) (?:so )?(?:distant|far) from (?:god|him)\b/i,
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
      /\bi miss (?:him|her|them|my (?:mom|mum|dad|father|mother|son|daughter|wife|husband|brother|sister|friend|baby|child|grandma|grandpa|grandmother|grandfather))\b/i,
      /\b(?:since|after) (?:he|she|they|my [a-z]+) (?:died|passed away)\b/i,
      /\b(?:lost|losing) (?:my|our) (?:mom|mum|dad|father|mother|son|daughter|wife|husband|brother|sister|friend|baby|child|grandma|grandpa|grandmother|grandfather)\b/i,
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
      // "I don't want to die" is fear of death, not a death wish; the topic
      // script and the fear-of-death theme own it. Fixed-length lookbehinds
      // keep the negation out of `want to die`.
      /\b(?:end (?:my life|it all)|kill myself|suicid\w*|(?<!don't )(?<!dont )(?<!not )want to die)\b/i,
      /\bnothing (?:matters|will ever (?:change|get better))\b/i,
      /\bat the end of my rope\b/i,
      /\bat (?:my|the) (?:wit'?s?|wits'?) end\b/i,
      /\b(?:want|ready|about|going|just want) to give up\b/i,
      /\bi give up\b/i,
      /\bnothing left\b/i,
      /\b(?:don'?t|do not) know what to do(?: anymore| any ?more)?\b/i,
      /\bwhat'?s the point\b/i,
      /\b(?:my )?life (?:is )?(?:pointless|meaningless|not worth (?:living|it))\b/i,
      /\b(?:i\s+(?:feel|am)|i'?m|feel(?:s|ing)?|felt)\s+(?:[a-z]+ly\s+)?(?:so\s+|completely\s+|totally\s+|really\s+|kind of\s+|pretty\s+|very\s+|just\s+)?(?:empty|numb)\b/i,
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
      /\b(?:die|dying|death) (?:scares|terrifies) me\b/i,
      /\b(?:don'?t|do not) want to die\b/i,
      /\b(?:fear|dread) (?:dying|death)\b/i,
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
      /\bworthless\b/i,
      /\bi'?m (?:such )?a (?:failure|disappointment|mess)\b/i,
      /\bi keep (?:failing|messing (?:up|it up)|letting (?:everyone|everybody|people|my family|myself) down)\b/i,
      /\blive with myself\b/i,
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
      /\bstruggl(?:e|es|ing) with (?:alcohol|drink\w*|drugs?|porn\w*|gambling|an? addiction|my addiction|smoking|vaping)\b/i,
      /\b(?:sober|relapse\w*)\b/i,
      /\bi need help (?:with|to stop) (?:my )?(?:drinking|addiction|habit)\b/i,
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
      /\bnobody (?:understands|gets|listens to|cares about|sees) me\b/i,
      /\bi (?:feel )?(?:invisible|unseen|left out)\b/i,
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
      /\bdrift(?:ing|ed)? apart\b/i,
      /\b(?:he|she) (?:cheated|had an affair|is having an affair)\b/i,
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
      /\b(?:it'?s|it is|it all (?:feels|is)|everything (?:feels|is)|life (?:feels|is))\s+(?:all\s+)?(?:like\s+)?too much\b/i,
      /\b(?:too much (?:to handle|for me|right now)|more than i can (?:handle|take|bear))\b/i,
      /\bcan'?t (?:take|handle|do) (?:it |this )?(?:anymore|any ?more)\b/i,
      /\bi (?:can'?t|cannot) keep going\b/i,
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
      /\b(?:scared|afraid|terrified) all (?:the time|the while|day)\b/i,
      /\b(?:i (?:am|'?m)|feel|feels|feeling)\s+(?:so\s+|really\s+|very\s+|always\s+|constantly\s+|just\s+)?(?:scared|afraid|terrified|frightened|panicky)\b/i,
      /\bgoing (?:crazy|mad|out of my mind)\b/i,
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
      /\bso (?:mad|pissed|furious)\b/i,
      /\bi (?:could )?(?:scream|explode)\b/i,
      /\bi hate (?:him|her|them)\b/i,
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
      /\b(?:want|get|seek) revenge\b/i,
      /\b(?:never|won'?t) forgive\b/i,
      /\b(?:holding|hold) (?:a )?grudge\b/i,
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
      /\bin (?:constant |severe |chronic )?pain\b/i,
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
      /\bcan(?:'?t|not) (?:pay|afford)\b/i,
      /\b(?:debt|financial (?:trouble|ruin))\b/i,
      /\b(?:lost|out of) (?:my|a) job\b/i,
      /\bunemploy\w*\b/i,
      /\bno (?:money|income|food)\b/i,
      /\b(?:drowning|buried) in debt\b/i,
      /\b(?:lost|losing) (?:my|our) (?:home|house|apartment)\b/i,
      /\b(?:evict\w*|foreclos\w*)\b/i,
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
      /\b(?:don'?t|do not) know (?:if|whether) (?:god|he) (?:is )?(?:real|there|exists)\b/i,
      /\b(?:god|he) (?:isn'?t|is not|doesn'?t|does not|won'?t) (?:answering|respond(?:ing)?|speak(?:ing)?)\b/i,
      /\bi feel nothing when i (?:pray|read|worship)\b/i,
      /\bquestions about (?:god|my faith|the bible|faith)\b/i,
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
  {
    // Plain sadness is the broadest affect in this file, so it sits last:
    // every narrower theme keeps its cue and its claim on the question
    // (`I am lonely and I feel sad` still reaches `loneliness` first), and a
    // question that names only the feeling (`I am sad`) reaches this one
    // instead of the classifier's bounded model round.
    id: 'sadness',
    note: 'sadness and discouragement',
    cues: [
      /\bsad\b/i,
      /\bsadness\b/i,
      /\bunhappy\b/i,
      // `down`, `low` and `blue` are adjectives a question about geography,
      // a lamp or a bank balance also prints, so each is bound to a
      // first-person feeling frame and refused when a following preposition
      // makes it locative or fiscal (`I am low on cash`, `down to Egypt`).
      /\b(?:feeling|feel|am) (?:so |very |really |a bit )?(?:down|low|blue)\b(?!\s+(?:on|to|for|of)\b)/i,
      /\bheavy ?hearted\b/i,
      /\bheartbroken\b/i,
      /\bdiscouraged\b/i,
      /\b(?:a )?broken heart\b/i,
      // `downcast` is the one-word spelling of the same affect (`I am
      // downcast`); `I am cast down` still matches. The third-person
      // `Why was Satan cast down from heaven?` is refused by the first-person
      // gate, not by this cue.
      /\b(?:cast down|downcast)\b/i,
    ],
    verses: [
      { reference: 'Psalms 42:11', quote: 'Why are you cast down, O my soul' },
      {
        reference: 'Psalms 43:5',
        quote: 'Why are you cast down, O my soul, and why are you disquieted within me?',
      },
      { reference: 'Psalms 34:18', quote: 'The LORD is near to the brokenhearted' },
      { reference: 'Psalms 55:22', quote: 'Cast your burden upon the LORD, and He will sustain you' },
      { reference: 'Psalms 23:4', quote: 'your rod and your staff, they comfort me' },
      { reference: 'Psalms 46:1', quote: 'God is our refuge and strength, a very present help in trouble' },
      {
        reference: 'Matthew 11:28',
        quote: 'Come to me, all you who are weary and burdened, and I will give you rest',
      },
      { reference: '2 Corinthians 4:8', quote: 'hard-pressed in every way, but not crushed' },
    ],
  },
]

/**
 * The general-comfort theme: the shape fallback for a first-person distress
 * disclosure that names no specific theme.
 *
 * The sixteen themes above are cued distresses (`grief`, `poverty`, `doubt`).
 * A reader who writes `I am at my limit` names no cue and no keyword, and no
 * amount of enumerating paraphrases will finish that class. This theme closes
 * it by shape instead: each cue below is a whole experiential predicate — a
 * first-person frame (`I am`, `I feel`, `I have been`, `my … is`) bound
 * directly to a negative-affect lexeme — rather than a topic word that could
 * appear in a question about something else. The binding is the gate: `I am
 * writing about broken pottery` does not match `I am` + `broken` because the
 * predicate is not adjacent, and `I feel anxious` matches nothing because
 * `anxious` is deliberately absent here exactly as it is from the cued themes.
 *
 * Precedence is structural, not a suppression rule: this theme is not in
 * `PASTORAL_THEMES`, so the cue loop never reaches it, and `matchPastoralThemes`
 * appends it only after every cued theme has been considered and none matched.
 * `isComfortDisclosure` is the only route to it.
 */
export const GENERAL_COMFORT_THEME: PastoralTheme = {
  id: 'comfort',
  note: 'a heavy heart',
  cues: [
    /\bi\s*(?:'m|am|feel|felt)\s+(?:(?:so|very|really|completely|totally|pretty|kind of|just|a bit)\s+)?(?:lost|broken|crushed|drowning|exhausted|worn out|drained|shattered|hurting)\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+(?:so\s+)?alone(?: in this)?\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+like\s+(?:i'?m\s+)?(?:drowning|a failure)\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+(?:so\s+)?(?:much\s+)?pain\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+dead inside\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+at (?:my|the) limit\b/i,
    /\bi\s*(?:'m|am)\s+(?:barely holding on|holding on by (?:a|the) thread)\b/i,
    /\bi\s*(?:'m|am|feel|felt)\s+struggling\s+(?:so much|a lot|badly|right now|too much)\b/i,
    /\bi\s+have\s+been\s+(?:crushed|broken|shattered)\b/i,
    /\bmy\s+(?:heart|soul|spirit)\s+(?:is|feels)\s+(?:so\s+)?heavy\b/i,
    /\bmy\s+(?:life|world)\s+(?:is|feels)\s+(?:a\s+)?mess\b/i,
    /\bnothing\s+(?:helps|works|is working)\s*(?:[.!?,]|$)/i,
    /\bi\s+(?:cannot|can'?t)\s+do this anymore\b/i,
    /\bi\s+(?:cannot|can'?t)\s+stop crying\b/i,
    /\bi\s+(?:cannot|can'?t|don'?t|do not)\s+see (?:a|any) way (?:forward|out)\b/i,
  ],
  verses: [
    { reference: 'Psalms 34:18', quote: 'The LORD is near to the brokenhearted' },
    { reference: 'Psalms 46:1', quote: 'God is our refuge and strength, a very present help in trouble' },
    { reference: 'Isaiah 41:10', quote: 'I will strengthen you, I will help you' },
    { reference: 'Matthew 11:28', quote: 'Come to me, all you who are weary and burdened, and I will give you rest' },
    { reference: '1 Peter 5:7', quote: 'Cast all your anxiety on him, because he cares for you' },
    { reference: 'Psalms 23:4', quote: 'I will fear no evil, for you are with me' },
    { reference: '2 Corinthians 4:8', quote: 'hard-pressed in every way, but not crushed' },
    { reference: 'Romans 8:39', quote: 'will be able to separate us from the love of God' },
  ],
}

/** Every theme the verifier checks: the cued themes and the shape fallback. */
export const ALL_PASTORAL_THEMES: readonly PastoralTheme[] = [
  ...PASTORAL_THEMES,
  GENERAL_COMFORT_THEME,
]

/** Every theme id, in match order. */
export const PASTORAL_THEME_IDS = PASTORAL_THEMES.map((theme) => theme.id)

/**
 * True when the question puts another person in the distress, or asks how to
 * help them. This is the gate that keeps `grief counselling for a friend` on
 * the lexical path while `I am grieving the loss of my father` stays the
 * reader's own grief.
 */
export function isOtherDirected(question: string): boolean {
  return OTHER_DIRECTED.some((frame) => frame.test(question))
}

export function isReaderExperience(question: string): boolean {
  if (!FIRST_PERSON.test(question) && !EXPERIENCE_NEAR.test(question)) return false
  return !isOtherDirected(question)
}

/**
 * True when the question is a first-person distress disclosure by shape.
 *
 * This is the only route to `GENERAL_COMFORT_THEME`. A cue is a whole
 * experiential predicate, so the test is deliberately narrow: a bare `I` plus
 * a negative word is not enough (`I am writing about broken pottery`), a
 * question directed at someone else is refused by the other-directed gate
 * before this is consulted, and a named distress keeps its own theme because
 * `matchPastoralThemes` only reaches this after every cued theme missed.
 */
export function isComfortDisclosure(question: string): boolean {
  return GENERAL_COMFORT_THEME.cues.some((cue) => cue.test(question))
}

/**
 * The pastoral themes a question names, in index order, at most two.
 *
 * Three things are deliberately true here:
 *
 * - Only the reader's own distress is routed. A first-person pronoun (or one of
 *   the declarative `EXPERIENCE_NEAR` shapes) is required, and an
 *   other-directed frame is refused outright. `Why does God allow suffering in
 *   the world?` is a question about suffering and keeps the lexical packet
 *   byte-for-byte.
 * - `anxious` and `suffer*` are not cues. They are the two ranking guards in
 *   the distress neighbourhood, and the arm must not touch them; their cues
 *   are absent by construction rather than suppressed afterwards, so there is
 *   no rule to get wrong later.
 * - A second theme must come from a different clause. `my marriage is falling
 *   apart` matches `marriage` and `collapse` inside one statement and stays a
 *   marriage packet; the words are one distress, not two. A question that adds
 *   a second statement (`… and I feel hopeless`) carries the second theme.
 */
export function matchPastoralThemes(question: string): PastoralTheme[] {
  if (!isReaderExperience(question)) return []

  const clauses = clausesOf(question)
  const claimed = new Set<number>()
  const themes: PastoralTheme[] = []
  for (const theme of PASTORAL_THEMES) {
    if (themes.length >= MAX_PASTORAL_THEMES) break
    let clause = -1
    for (let index = 0; index < clauses.length; index += 1) {
      if (claimed.has(index)) continue
      if (theme.cues.some((cue) => cue.test(clauses[index]))) {
        clause = index
        break
      }
    }
    if (clause < 0) continue
    claimed.add(clause)
    themes.push(theme)
  }
  // The shape fallback fires only on a miss: every cued theme has been
  // considered, none claimed a clause, and the question is a first-person
  // distress disclosure. A named distress therefore always wins, and a
  // question that is not a disclosure keeps the lexical packet exactly as it
  // did before the fallback existed.
  if (themes.length === 0 && isComfortDisclosure(question)) return [GENERAL_COMFORT_THEME]
  return themes
}

/**
 * The first pastoral theme a question names, or `null`. Kept for callers that
 * only need to know whether the arm fires; the packet uses
 * `matchPastoralThemes` so a second clause can contribute a second theme.
 */
export function matchPastoralTheme(question: string): PastoralTheme | null {
  return matchPastoralThemes(question)[0] ?? null
}

/**
 * Clause boundaries for the two-theme rule: a coordinating conjunction or a
 * sentence/comma break. Splitting on `and` is what makes
 * `my marriage is falling apart and I feel hopeless` two statements; the cost
 * is that a cue spanning `and` would not match, so no cue in this file does.
 */
function clausesOf(question: string): string[] {
  return question
    .split(/\b(?:and|but|yet|plus|also)\b|[.;!?]+|,\s*/i)
    .map((clause) => clause.trim())
    .filter(Boolean)
}

/**
 * The verses a matched theme set contributes, in curated order.
 *
 * One theme gives all eight. Two themes give four each, so the packet is still
 * eight whole verses and `wholeVersePassage`'s 3,500-character packing behaves
 * exactly as it did. A theme whose read returned fewer verses simply
 * contributes fewer; the arm never invents or reorders a verse.
 */
export function pastoralSelection(themes: readonly PastoralTheme[]): readonly PastoralVerse[] {
  if (themes.length === 0) return []
  if (themes.length === 1) return themes[0].verses
  return themes.flatMap((theme) => theme.verses.slice(0, PASTORAL_TWO_THEME_VERSES))
}

/**
 * The note the packet carries for a pastoral passage. It is model-facing, in
 * the shape `study-interpretation` already reads for the reader's chip
 * (`Reading about …`), and it states what actually happened: the verses were
 * chosen for the distress, not matched against a word.
 */
export function pastoralNote(themes: readonly PastoralTheme[]): string {
  const names = themes.map((theme) => theme.note).join(' and ')
  return `These are the verses in Scripture chosen for ${names}.`
}
