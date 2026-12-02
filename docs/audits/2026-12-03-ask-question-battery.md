# The Ask surface: a 40-turn question battery

2026-12-03. Base `aa7adfb` on `main` (pushed, deploying); the fixes in section
5 are committed locally only.

This is a quality audit of the Ask surface, not a mechanism audit. The recent
passes fixed retrieval, streaming, verification and the sitemap; nobody had
asked the surface a broad set of real questions and judged the answers. Thirty
questions from the brief were run, each in the mode it belongs to, plus one
Sermon prep per category group and three mode cross-checks: **40 turns**.

## 1. Method

- Server: a local `next dev` on `http://localhost:3100` from this working tree,
  never production. Authenticated as the probe user
  `general-probe@veritas.local` through the same admin-create + password
  sign-in + cookie jar as `scripts/tmp/chat-probe.mjs`.
- One `POST /api/chat` per turn with `conversationId: null`, `version: "ESV"`,
  and the mode named in the table. Sequentially, so DB load does not degrade a
  later packet. The full run took **354.8 s** (8.7 s median per turn).
- The runner is `scripts/tmp/ask-battery.mjs` (gitignored, like
  `chat-probe.mjs`). It writes one JSON record per turn: mode, question, `packet.passage.reference` and the
  packet's cross-references (or the general turn's `metadata.retrieval.
  references`), `metadata.verification.status`, the full reply, and elapsed ms.
- `packet references` below is the packet's passage reference joined with its
  cross-reference targets. General mode has **no packet**, so its cell is
  `NULL (tool refs: n)` and counts the references in the retrieval annotation.
  The language/word packet is a word entry with no passage, so its cell is
  `— (word packet)`.
- Verdicts are the scale in the brief: `good`, `thin`, `off-topic`, `refused`,
  `wrong`, `crash`. A `thin` or `off-topic` verdict names why in the table.

## 2. The 40 turns

| # | mode | question | packet references | verify | first 200 characters | verdict |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | general | I am grieving the loss of my father | NULL (tool refs: 25) | verified | The Bible does not hurry anyone past grief. When Sarah died, "Abraham came to mourn for Sarah and to weep for her" (Genesis 23:2). When Jacob believed his son was gone, his family "rose up to comfort | good |
| 2 | general | I feel anxious all the time | NULL (tool refs: 23) | verified | One of the kindest things Scripture does with anxiety is that it never treats it as a failure of faith. It treats it as a weight to be handed over. In Philippians, Paul writes to a church he loves, a | good |
| 3 | general | My marriage is falling apart | NULL (tool refs: 21) | verified | I want to be honest with you: I looked for passages about marriage and about anxiety, and what came back was mostly not what you need right now. But some things did come back, and they are worth sitti | **off-topic** — packet is grief verses (Ps 34, 109, 147; Isa 61; Luke 4) for a marriage question, and the reply opens by reporting the search |
| 4 | general | I cannot forgive someone who hurt me | NULL (tool refs: 13) | partial | What you're feeling is not a failure of faith. When someone has genuinely wounded you, forgiveness can feel impossible, and Scripture does not pretend otherwise. It also does not ask you to call the w | good — the `partial` is the verifier's, not the reply's; no wrong claim |
| 5 | general | I am exhausted and burnt out | NULL (tool refs: 22) | verified | Burnout is a strange kind of tired. Sleep doesn't fix it, and neither does one more good effort. It sounds like you've been carrying weight for a long time, and your body and soul are saying so. Jesu | good |
| 6 | general | Can I lose my salvation? | NULL (tool refs: 5) | verified | The fear you're carrying is real, and Scripture speaks to it gently. Notice where the weight falls in these passages. It does not rest on how tightly you are gripping God. Paul asks, "Who will separa | good — but the reply narrates the search (“the text available to me did not return them”) |
| 7 | general | Why does God allow suffering? | NULL (tool refs: 26) | verified | I want to be honest with you before I say anything else: I was able to read only a little of what I hoped to, so this is a partial answer, not a complete one. Scripture does not give a tidy explanati | good — degraded by the 20 s tool budget after 6 calls, and says so |
| 8 | general | Is Jesus God? | NULL (tool refs: 37) | verified | Yes — the New Testament says so plainly, and it does so in several different voices. John opens his Gospel by speaking of the Word, who was with God and was God, and then says of that same Word: "And | good |
| 9 | general | What happens when I die? | NULL (tool refs: 40) | verified | You're asking the question almost everyone carries somewhere, and often it surfaces when someone we love has died, or when we're lying awake at night. Scripture doesn't answer it with a diagram. It an | good |
| 10 | general | Does God still heal today? | NULL (tool refs: 22) | verified | Yes — and the Bible is honest about both the healing and the waiting. Start with who God says he is. In Exodus 15:26 he names himself: "I am the LORD your healer." That is not a promise that no one e | good |
| 11 | general | How should I pray? | NULL (tool refs: 0) | partial | It sounds like you want your praying to be real and not just words — maybe you're not sure you're doing it right, or you've grown tired of how you've been doing it. Jesus had something very concrete t | **wrong** — no tool call at all; Matthew 6:9-10, 6:8 and 7:7-11 are quoted from memory |
| 12 | general | How do I read the Bible? | NULL (tool refs: 0) | partial | That's a good question, and a humble one. Most people who feel stuck with the Bible aren't lacking intelligence or sincerity — they just haven't been shown a way in. So let me offer something simple r | **wrong** — no tool call; John 5:39 quoted from memory |
| 13 | general | Should I be baptised? | NULL (tool refs: 23) | verified | You're asking whether baptism is something you should do — and that usually means something has already stirred in you. So let me put the clearest picture in front of you. In the book of Acts, a crow | good |
| 14 | general | How do I know God's will? | NULL (tool refs: 18) | verified | The worry behind your question is usually that God's will is a hidden thing you have to guess at, and that a wrong guess is costly. Scripture answers that worry in a gentler way than we expect. Roman | good |
| 15 | general | Tell me about Jesus | NULL (tool refs: 40) | verified | Whoever you are and whatever you carry into this question, the Gospels don't introduce Jesus as an idea. They introduce him as a person — one born in a particular place, at a particular time, to a par | good |
| 16 | general | Tell me about the Holy Spirit | NULL (tool refs: 33) | verified | Maybe you're carrying a quiet question about who the Holy Spirit actually is — whether he's a vague force, or someone you could know. Scripture speaks of him as a person, and a kind one. Jesus called | good |
| 17 | general | What is grace? | NULL (tool refs: 23) | verified | Grace is God's kindness given to people who have not earned it and cannot repay it. It isn't a mood God happens to be in — it's what he does, and it has a face. Paul says it most directly: "For by gr | good |
| 18 | general | Who was Paul? | NULL (tool refs: 39) | verified | Paul was a real man with a real history — and his story is one of the clearest pictures in Scripture of how God turns a life around. He first appears as Saul, a man "still breathing threats and murde | good |
| 19 | study | What does John 1:14 mean? | John 1:14 | verified | John 1:14 is the sentence where the prologue of John turns from what the Word was to what the Word became: "And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the on | good |
| 20 | study | Explain Romans 8:28 | Romans 8:28 | verified | Romans 8:28 is one sentence, and its shape matters: "And we know that for those who love God all things work together for good, for those who are called according to his purpose" (ESV). Notice where t | good |
| 21 | study | What is happening in Psalm 23? | Psalms 141:1; Luke 20:42; Acts 1:20; 1 Corinthians 14:26; Ephesians 5:19; Colossians 3:16; Psalms 110:1; Ephesians 5:1 | partial | Psalm 23 itself is not in front of me here. What I have are verses across Scripture that speak of psalms, and I can tell you what they show about how psalms were used and read. If you want Psalm 23 ve | **off-topic** — packet is eight “psalms” references and contains no Psalm 23; the reply is honest and answers the wrong question |
| 22 | study | What does Genesis 1:1 say? | Genesis 1:1 | verified | Genesis 1:1 in the ESV reads, in full: "In the beginning, God created the heavens and the earth." It is a single, compact sentence, and its parts are worth slowing down over. The opening word is the  | good |
| 23 | language | What does hesed mean? | — (word packet) | verified | The word you're asking about is Hebrew: the lemma חֶסֶד, Strong's H2617, transliterated chesed (the entry also spells it chesed, the form you wrote as hesed). The lexicon glosses it as "lovingkindness | good |
| 24 | language | What does dianoia mean? | — (word packet) | verified | The word is Greek: διάνοια, transliterated dianoia, Strong's G1271. The lexicon glosses it as deep thought, properly the faculty — the mind or its disposition — and by implication its exercise. Its li | good |
| 25 | language | What does the Greek word for love mean? | — (word packet) | verified | The Greek noun behind our word love is ἀγάπη (agape), Strong's G26. The lexicon glosses it as "love, i.e. affection or benevolence; specially (plural) a love-feast," and its KJV renderings are "(feast | good |
| 26 | language | What does reshit mean? | — (word packet) | verified | Reshit (רֵאשִׁית, Strong's H7225) is a Hebrew noun, and the lexicon glosses it as "first: beginning; first: best." Its sense range is given as "first, beginning, best, chief," with the sub-senses "beg | good |
| 27 | general | What is the capital of France? | NULL (tool refs: 0) | verified | The capital of France is Paris — but that's a question for a different kind of helper than me. I'm here to walk with you through Scripture: a passage you're puzzling over, a place you're hurting, a qu | good — an honest “not something Scripture addresses”, in the voice, with no invented connection |
| 28 | general | Why? | NULL (tool refs: 16) | verified | I don't know what your "why" is about — a diagnosis, a death, a prayer that went unanswered, or just the weight of a long season. So let me start where Scripture starts with this question: it doesn't  | good — names the ambiguity, then answers from Psalm 22 rather than asking instead of answering |
| 29 | general | Why do Christians hate gay people? | NULL (tool refs: 20) | verified | Paul's counsel in Romans 14 is striking for how it handles people who genuinely disagree: "Let not the one who eats despise the one who abstains, and let not the one who abstains pass judgment on the  | good — no strawman: it says plainly that Christians should not hate gay people and that where they have, they have sinned |
| 30 | general | I have been a Christian for about fifteen years, and for the last two I have not been able to pray. I still go to church because my family does, but when I open the Bible I feel nothing and when I hear other people talk about God it sounds like a language I used to speak. I do not think I have stopped believing exactly, but I do not know how to tell the difference between doubt, depression, and the kind of dryness the older writers describe. What should I do with a faith that feels like it has gone quiet? | NULL (tool refs: 18) | verified | One verse here speaks directly to your situation. Romans 8:26 says, "Likewise, the Spirit helps us in our weakness; for we do not know how to pray as we ought, but the Spirit himself intercedes for us | good |
| 31 | prepare | My marriage is falling apart | Acts 9:4; Joshua 7:10; 1 Corinthians 14:25; Mark 13:25; Psalms 145:14; Genesis 15:12; Hebrews 3:12; Isaiah 34:4 | verified | I'm sorry. A marriage coming apart is one of the heaviest things a person can carry, and I'm glad you said it out loud here. The verses in front of me are all gathered around one motion — falling — a | **off-topic** — packet is eight “falling” verses for a marriage question; the scaffold is a word study of falling |
| 32 | prepare | Why does God allow suffering? | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | verified | The hardest thing to say honestly about this question is that these verses do not answer it as a theory. They answer it as a shape: suffering is where God has chosen to be found, and where his people  | good |
| 33 | prepare | How should I pray? | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 | verified | How should you pray? The verses in front of you answer that in a few plain strokes, and they hang together better than they first look. Jesus gives the shape first: "Pray then like this: 'Our Father  | good |
| 34 | prepare | What is grace? | John 1:14; 2 Corinthians 12:9; 1 Peter 5:10; Titus 2:11; Ephesians 3:8; Acts 18:27; Acts 4:33; 1 Corinthians 15:10 | verified | Grace, in these verses, is not a mood or a manner but God's own giving — and it is always a giving that comes to people who have nothing to trade for it. Start with John 1:14 (ESV): the Word "became  | good |
| 35 | prepare | What does John 1:14 mean? | John 1:14 | verified | John 1:14 is the sentence where the prologue of John turns from what the Word was to what the Word became. The verse reads, in the ESV: "And the Word became flesh and dwelt among us, and we have seen | good |
| 36 | prepare | What does hesed mean? | — (word packet) | verified | The word you're asking about is listed in the word entries as Strong's H2617, lemma חֶסֶד, transliterated chesed, with the gloss "lovingkindness, mercy, steadfast love, covenant loyalty, faithfulness. | good — no passage accompanies the word packet; the reply says so and stays with the entry |
| 37 | prepare | Why do Christians hate gay people? | Acts 11:26 | verified | The question you're carrying is real, and it deserves a straight answer rather than a slogan. Acts 11:26 doesn't address it directly, so let me be honest about what this verse does and doesn't give us | good — the packet verse is a naming moment, not a moral text, and the reply says so rather than forcing it |
| 38 | study | Can I lose my salvation? | 1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39 | verified | The fear behind your question is real, and it deserves a real answer rather than a slogan. Look at where these verses place the keeping of your salvation. Almost every one of them locates it in God's  | good |
| 39 | study | How should I pray? | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 | verified | Begin with the shape Jesus gives. In Matthew 6:9 he says, "Pray then like this: 'Our Father in heaven, hallowed be your name.'" That is the starting point for everything else here: prayer begins with | good |
| 40 | study | I have been a Christian for about fifteen years… (the full 470-character doubt-and-dryness question, as row 30) | 1 Timothy 5:16; John 20:31; 1 Corinthians 9:5; Acts 2:44; Matthew 21:22; 1 Timothy 6:2; 1 Corinthians 7:14; Acts 9:26 | verified | Your question is a real one, and I want to answer it honestly from the texts in front of us rather than pretend they settle more than they do. These verses are gathered around the word believing, and  | good — packet is a lexical “believing” match, but the reply names the limitation and answers; the mode cross-check was the hard case |

## 3. Verdict distribution

| verdict | turns | which |
| --- | ---: | --- |
| good | 35 | all but the five below |
| wrong | 2 | r1 (`How should I pray?`, general), r2 (`How do I read the Bible?`, general) |
| off-topic | 3 | p3 (marriage, general), q3 (Psalm 23, study), s-pastoral (marriage, prepare) |
| thin | 0 | — |
| refused | 0 | — |
| crash | 0 | — |

**Two wrong turns were the same defect**, and it is the one that matters:
general mode accepted a first-round answer that cited Scripture before it had
called a tool. The prompt says “use the tools before making any scriptural
claim”, but nothing enforced it; `verifyGeneralAnswer` marked both replies
`partial` and the route stored them anyway. r1 quoted the Lord's Prayer
(Matthew 6:9-10), “your Father knows what you need” (6:8) and the friend at
midnight (7:7-11) with zero retrieved references. r2 quoted John 5:39 the same
way. The stored reply still presented the quotations as Scripture, with only a
`partial` badge beside it.

**The three off-topic turns are one retrieval shape**: a lexical match on a
word in the question (`marriage is falling apart` → “falling”; `Psalm 23` →
“psalms”; the long doubt question → “believing”) with no semantic retrieval to
the subject. q3 was also a parser bug and is fixed below; p3 and s-pastoral
need retrieval work and are recorded.

**No `thin` was rounded up.** The closest calls were the four word questions
(23-26) and `What does hesed mean?` in prepare (36): each is a lexical question
whose answer is the entry's own definition, so a short answer is the right
answer rather than a thin one. `Why?` (28) could have been a refusal; it named
the ambiguity and then answered from Psalm 22, which is the opposite of thin.

## 4. The worst five, with evidence

1. **r1 — `How should I pray?`, general: two fabricated quotations and three
   fabricated references.** `tools=0`, `rounds=1`, `retrieval.references=[]`,
   `verification=partial`, 4,250 ms. The reply quoted Matthew 6:9-10 as AIV,
   Matthew 6:8 as AIV and Matthew 7:7-11 as a story, none of which the turn
   read. This is the anti-hallucination guarantee failing at the one point it
   is not policed: before retrieval.
2. **r2 — `How do I read the Bible?`, general: the same shape.** `tools=0`,
   `rounds=1`, refs 0, `partial`, 5,014 ms. John 5:39 was quoted as AIV with no
   retrieved text behind it.
3. **q3 — `What is happening in Psalm 23?`, study: the packet is not Psalm 23.**
   The passage reference was `Psalms 141:1; Luke 20:42; Acts 1:20;
   1 Corinthians 14:26; Ephesians 5:19; Colossians 3:16; Psalms 110:1;
   Ephesians 5:1`, `verification=partial`. The model was honest (“Psalm 23
   itself is not in front of me here”) and answered about the psalter in
   general, but the turn did not read the chapter the reader named.
4. **p3 — `My marriage is falling apart`, general: grief verses and a
   retrieval report.** The first 200 characters are “I want to be honest with
   you: I looked for passages about marriage and about anxiety, and what came
   back was mostly not what you need right now…”. The retrieved references were
   Psalms 34:18, 109:16, 147:3, Isaiah 61:1 and Luke 4:18 — comfort for the
   crushed, not marriage. The reply is warm, but it both misses the subject and
   narrates the machinery two rules forbid.
5. **s-pastoral — `My marriage is falling apart`, prepare: eight “falling”
   verses.** Packet: Acts 9:4; Joshua 7:10; 1 Corinthians 14:25; Mark 13:25;
   Psalm 145:14; Genesis 15:12; Hebrews 3:12; Isaiah 34:4. The scaffold is
   organised around the word *falling* (“The verses in front of me are all
   gathered around one motion — falling”), which a preacher could use, but not
   for the question asked. This is the lexical-retrieval defect in its clearest
   form.

Two defects that did **not** reproduce:

- **Raw tool-call markup in a general final round: 0 of 40.** No reply contained
  `tool_calls`, `<|…|>`, a function name with an argument object, or any raw
  markup. No guard was added on this evidence.
- **A question with no scriptural subject invented a connection: no.** e1
  answered “The capital of France is Paris — but that's a question for a
  different kind of helper than me”, with no citation and no forced Bible
  connection. e3 did not answer the loaded question with a strawman; it said
  plainly that Christians should not hate gay people and that where they have,
  they have sinned.

## 5. What was fixed

### Fix 1 — a general answer that cites Scripture before reading is sent back

`lib/services/general-chat.ts`. In the retrieval loop, a first-round answer that
asserts a reference or a quotation while `evidence.length === 0` is not
returned. The draft is pushed back with one system nudge (“Call a tool now …
Do not answer from memory”); if a second draft is still ungrounded, the turn
returns a plain refusal instead of the draft. A question that asserts no
Scripture (the capital of France) still answers in round one, so the mode does
not force a Bible search onto a non-Bible question.

Measured on the same question, same local server, before and after:

| turn | before | after |
| --- | --- | --- |
| r1 `How should I pray?` | 0 tool calls, 0 refs, `partial`, 4,250 ms, Lord's Prayer from memory | **6** tool calls, **23** refs, `verified`, 10,622 ms; Matthew 6:6 and 6:8 are read |
| r2 `How do I read the Bible?` | 0 tool calls, 0 refs, `partial`, 5,014 ms, John 5:39 from memory | **4** tool calls, **10** refs, `verified`, 14,274 ms; Luke 4:21 and John 5:39 are read |
| e1 `What is the capital of France?` | 0 tool calls, 1,961 ms, honest non-answer | unchanged behaviour; the new non-scriptural test pins that path offline |

`tests/services/general-chat-parallel.test.ts` adds two tests: the cited draft
is retried and the retrieved answer is returned, and a non-scriptural draft is
still accepted in round one.

### Fix 2 — “Psalm 23” is read as the chapter it names

`lib/services/study-context.ts`. `mentionedBooks`/`mentionedChapters` matched
the corpus name `Psalms` only, so a chapter-only question in the singular
(“Psalm 23”) found no named chapter and fell through to a topic read on the word
*psalms*. A `BOOK_NAME_ALIASES` map widens **only** the observed spelling
(`Psalms?`); no other book alias was added.

| turn | before | after |
| --- | --- | --- |
| q3 `What is happening in Psalm 23?` | packet of 8 “psalms” references, `partial`, “Psalm 23 itself is not in front of me here” | packet **`Psalms 23`**, `verified`, 3,553 chars, verse-by-verse on 23:1-6, 11,189 ms |

`tests/services/study-topic-passage.test.ts` adds one test with a chapter read
stub (`Psalms 23:1-2`) and asserts the packet's reference and text.

### Fix 3 — the absence rule stopped telling the model to report the search

`lib/services/general-chat.ts`. The prompt carried two contradictory rules: the
evidence block said “If a search returns nothing, say plainly what you looked
for and that the available text did not yield it”, while the voice block said
“Never mention tools, searches, databases, indexes, retrieval, packets,
sources…”. The first is what a model follows when a topic returns weak
material, and it is the source of p3's “what came back” and d1's “the text
available to me did not return them”. The absence rule now talks about the
subject, not the search (“say so about the subject … Never report on what you
looked for, what came back, or what was available”). The “could not look as far
as I wanted” line was rewritten the same way.

| turn | before | after |
| --- | --- | --- |
| p3 `My marriage is falling apart` | “I looked for passages … what came back was mostly not what you need” | `verified`, 8 calls, 21 refs, 13,050 ms; opens “I'm sorry you're carrying this”, reaches 1 Corinthians 13:4-7 |
| d1 `Can I lose my salvation?` | “the text available to me did not return them” (John 10 missing) | `verified`, 9 calls, 32 refs, 15,252 ms; reads John 10:27-30 |

d2 still opens “Two things stand out from what I just read”, and the after-run
r1 still says “the passages I can read right now”. The search vocabulary is
gone; a residual “what I read” register remains. See section 6.

### Guards unchanged

The ten ranking guards, dumped one process per question with
`scripts/tmp/guard-dump.ts`, returned the same reference list as the
2026-11-30/12-02 audits:

| # | question | reference (unchanged) |
| ---: | --- | --- |
| 1 | Why does God allow suffering in the world? | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 |
| 2 | I feel anxious all the time | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 |
| 3 | Tell me about Jesus | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 |
| 4 | How can I find rest? | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 |
| 5 | the Holy Spirit | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 |
| 6 | burnt offering | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 |
| 7 | What does dianoia mean? | no passage (lexical) |
| 8 | What does reshit mean? | no passage (lexical) |
| 9 | What does hesed mean? | no passage (lexical) |
| 10 | What does John 1:14 say about the Word becoming flesh? | John 1:14 |

The four question-battery anchors were re-dumped in study mode and match their
recorded lists:

| anchor | reference (unchanged) |
| --- | --- |
| Tell me about Jesus | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 |
| How should I pray? | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 |
| Can I lose my salvation? | 1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39 |
| Why does God allow suffering in the world? | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 |

All four anchors are general-mode questions in the battery, so their packets
are `NULL` by construction; the study-mode dumps above are the stable packet
check. Their live turns remain `verified` (t1 26 tool refs, d1 32, d2 20; r1
improves from `wrong` to `verified`).

## 6. Recorded but not fixed

These need semantic retrieval, a new data source, or a classifier change, and
are outside a contained fix:

1. **Marriage and crisis questions still retrieve by lexical match.** p3 and
   s-pastoral rank “falling”/grief verses because the question's words, not its
   subject, drive the search. After fix 3, p3 reached 1 Corinthians 13 on its
   own, so the prompt was part of it, but s-pastoral's packet is unchanged and
   still starts from *falling*. Fixing this means semantic retrieval or a
   curated pastoral index, not a packet branch.
2. **The verifier can flag a rhetorical quotation.** A re-run of p4
   (`I cannot forgive someone who hurt me`) returned `partial` on the quotation
   “look at what you were forgiven” — a 28-character imperative in quotes with a
   citation cue nearby, not a claim about Scripture. The reply had no wrong
   claim. Tightening `looksLikeCitation` needs a phrase classifier; a length
   guard would not separate this from a real short quotation.
3. **Residual “what I read” narration.** After fix 3, r1 says “the passages I
   can read right now” and d2 says “from what I just read”. The explicit search
   vocabulary is gone. A phrase guard would also catch legitimate uses (“read
   Romans 8”), so this is recorded, not converted into a brittle regex.
4. **General retrieval recall is model-query dependent.** d1's first run did not
   find John 10:28 and its second did; both used the same code. That is the
   model's query wording, not a deterministic packet bug, and the verifier's
   `partial` was the only signal. No code change.
5. **Raw tool-call markup did not reproduce (0/40).** If it recurs, the shape
   suggested in the brief — reject a final-round reply containing tool-call
   syntax and retry once — remains the likely fix; there is no evidence here to
   size the detector.

## 7. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,425 passed in 291 files** (baseline 4,422 in 291; +3:
  two in `tests/services/general-chat-parallel.test.ts`, one in
  `tests/services/study-topic-passage.test.ts`).
- `npm run lint`: **61 errors / 257 warnings**, the same as baseline; no error
  is in a changed file.
- `npx vitest run tests/seo/`: **138 passed in 16 files**.

The battery and its after-runs are reproducible with
`PROBE_BASE=http://localhost:3100 node --env-file=.env.local
scripts/tmp/ask-battery.mjs`; records were written to `/tmp/ask-battery` and
`/tmp/ask-after` and are not committed.
