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

The 2026-12-03 battery and its after-runs were driven by a gitignored scratch
script (`scripts/tmp/ask-battery.mjs`, with `scripts/tmp/general-tool-probe.ts`
for the addenda); those files no longer exist, so that run is recorded, not
reproducible from this tree. The committed runner is `scripts/ask-battery.ts`
(added at `908be56`), one question per process:

    node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
      scripts/ask-battery.ts "<question>" --mode=study

It calls `askGeneral` / `buildStudyPacket` + `askDeepSeek` directly, needs no
probe user and no authentication, and writes no `study_conversations` row. The
2026-12-11 addendum (§12) is a 12-question run with it.

**Dated correction, 2026-12-11, the runner's output is JSONL now.** The runner
printed one pretty-printed JSON object (`JSON.stringify(record, null, 2)`), so a
shell loop that appends with `>>` produced concatenated multi-line objects, not
JSONL, and that file could not be read back by `--baseline`/`--compare` (which
accept a JSON array or one object per line). The 2026-12-11 run compacted each
record to one line before appending. Fixed on 2026-12-11: the per-record stdout
is `serialiseRecord(record)`, which is `JSON.stringify(record)` with no
indentation, so the header's loop is the intended invocation and the writer and
the reader now share one contract in `scripts/lib/ask-battery-record.ts`.
`--baseline` still rewrites a file as a pretty JSON array and `--compare` still
prints a pretty report, because those are read by a person rather than appended
to; only the per-record stdout is one line.
`tests/scripts/ask-battery-record.test.ts` pins the writer side (one line, two
appended records parse back as two, order preserved), which the reader-side test
alone did not cover.

## 8. Addendum, 2026-12-03: the cross-reference prompt, and two §6 flaws

Measured after the general tool-mix pass (`dafe439`, `1895a9d`). The method is
§1's, one question per process through
`scripts/tmp/general-tool-probe.ts`, which calls `askGeneral` directly and
writes the reply, the retrieval annotation and the new
`metadata.retrieval.toolTrace`. Each question was run twice in each arm, and
"before" is `7bc4c55`'s prompt with the trace plumbing kept, so the only
difference between the arms is the prompt text. Records are in
`scripts/tmp/doctrine/` (gitignored).

### 8.1 The cross-reference change does what it claims, and it is not free

`find_cross_references` fired **0 times in 16 before-arm turns** and **6 times
over 16 after-arm turns** (3 of 9 in the first run, 3 of 7 in the second). The
reference list widened where it fired: `What is the Trinity?` 16 → 37,
`Why does God allow suffering?` 36 → 59, `Is Jesus God?` 40 → 44. The
hypothesis — a doctrine answer now reaches the canon's pattern rather than one
verse — is confirmed for the mechanism.

| question | before (verified / partial) | after (verified / partial) | calls after |
| --- | --- | --- | --- |
| Is Jesus God? | verified / partial | partial / verified | read_passage, find_cross_references |
| What is the Trinity? | verified / verified | partial / verified | read_passage, find_cross_references |
| Tell me about the Holy Spirit | verified | verified | read_passage only |
| Tell me about Jesus | verified | verified | read_passage only |
| Can I lose my salvation? | verified / verified | partial / verified | no cross-references |
| Why does God allow suffering? | partial / partial | partial / verified | find_cross_references (r1) |
| How should I pray? | verified / verified | verified / verified | no cross-references |

Two of the four after-arm partials were **the verifier's**, not the reply's, and
both are fixed in §8.2: a rhetorical phrase in quotation marks licensed by a
chapter the reply told the reader to read. The other two are real: the model
quoted a cross-reference **link** it had not read — Hebrews 1:8 in the
`Is Jesus God?` turn (the verifier marked it `unmatched`, correctly) and Acts
2:38/Galatians 3:27 in the fathers re-run. That is the risk the change carries
and the verifier caught both; it is recorded, not fixed, because the prompt
already says "read a listed passage before you quote it" and the model
overrode it.

**The pastoral guard holds.** Four pastoral turns (two per arm) stayed on
grief: every one of them reads Genesis 23:2, Genesis 37:35 and Genesis 50:10,
and none turns into a doctrinal essay. The only difference was the degraded
opening in the after-arm's first run, which was §8.3's narration, not doctrine.

**One measured regression, recorded.** The new `search_church_writers`
description asks for "the writer's distinctive words". On `What did the church
fathers say about the Trinity?` the before-arm made short queries
(`Trinity three persons one substance`, `three persons`) and got **8** and
**12** rows; the after-arm made long AND-shaped queries (`one God in three
persons`, `Word was with God and the Word was God`) and got **0** rows in one
run — two calls timed out, the other four returned nothing — so the turn
answered with the plain "could not reach the text" refusal. Its second run got
4 rows and a `partial`. That is 2/2 usable before against 1/2 after, n=2, so it
is recorded rather than reverted; the trace shows the long query, not a tool
failure.

### 8.2 A reading instruction no longer licenses a quotation

`lib/services/general-verification.ts`. `looksLikeCitation` accepted any
reference within 90 characters before or 70 after the quotation. A reply that
ended "read John 14–16 slowly" therefore made every quoted phrase in its last
paragraph a claim about John, and "read Romans 8 slowly this week" did the same
to `"no condemnation"`. `extractReferences` already refuses to treat a
reference inside a reading instruction as a citation of the reference itself;
`citesReference` applies the same rule to the quotation licence, and the two
`NEAR_*_REFERENCE` windows are gone.

Replaying the two recorded replies through the fixed verifier (empty evidence,
so only the *checked* set is comparable):

| turn | quotation the old check flagged | after |
| --- | --- | --- |
| `What is the Trinity?` | `one God in three costumes.` (the reply's own phrase) | not checked; the turn's only `unverified` item is gone, so the stored grade becomes `verified` |
| `Can I lose my salvation?` | `no condemnation` (inside "let the chapter walk you from …") | not checked; the turn's only `unverified` item is gone, so the stored grade becomes `verified` |

Live re-runs of both questions with the fix: `verified` / `verified` (14.4 s,
15.4 s). Guards added in `tests/services/general-chat.test.ts`: a quotation
introduced by a citation cue is still checked beside a reading instruction, and
an unread quotation with its reference outside an instruction is still
`unmatched`. The two `NEAR_*` constants are deleted, not orphaned.

### 8.3 The final round is no longer told to narrate the search

`lib/services/general-chat.ts`. The last system message before the answer said
"…and say plainly, in the reader's language, that you could not look further.
Do not describe tools or the budget" — the first clause asks for exactly the
register the voice block forbids, and it produced the after-arm's degraded
opening: "I'm sorry — I wasn't able to read as much as I wanted to for you
here, so what follows comes from the few passages I did read." The message now
says that a part which stays open is named about the subject, and shares one
`EVIDENCE_ONLY_RULE` with the ordinary "allowance used" line: *do not describe
tools, searches, the budget or allowance, or how much you read*.

Measured on the same question with the budget lowered to 9 s so the degraded
branch reproduces (`GENERAL_TOOL_BUDGET_MS` restored to 20,000 afterwards;
5 live turns at the real budget were all `verified` and none degraded):

| turn | before (budget 20 s, degraded) | after (budget 9 s, degraded) |
| --- | --- | --- |
| `I am grieving the loss of my father` | opens "I wasn't able to read as much as I wanted to … I'll be honest about where it stops" | opens "Grief over a father is not a sign of weak faith. Scripture shows people mourning openly and at length"; the one limit it names is about the subject ("What I can't give you from these passages is a verse that explains why your father died") |

`tests/services/general-chat-parallel.test.ts` pins the degraded message: with
one call returning 30,000 characters (over the 26,000-character cap), the final
system message contains "how much you read" and not "could not look further".

### 8.4 Gates

- `npx tsc --noEmit`: clean.
- `npm run lint`: 61 errors / 257 warnings, unchanged.
- `npx vitest run`: **4,445 in 293 files** (baseline 4,439 at `7bc4c55`;
  `dafe439` adds one, and this pass adds **five** — four in
  `tests/services/general-chat.test.ts`, one in
  `tests/services/general-chat-parallel.test.ts`).
- `npx vitest run tests/seo/`: 138.

## 9. Addendum, 2026-12-03: church-writer recall, the named writer, and the marriage anchor

Both defects were recall failures in one read. `searchChurchWriters` passed the
model's whole string to a single `ilike('full_text', '%…%')`, so a query written
as a phrase had to appear **verbatim** in a 19th-century translation, and the
author was never a filter. The corpus is 10,440 rows over 42 authors and 79
works; the tool returns 4 excerpts of 420 characters.

### 9.1 The mechanism, measured

The exact queries the live turns wrote on 2026-12-03, measured against the live
project (`quxkresmbyfgfzaemadj`). "Before" is what the old read matched with the
whole string contiguous (its `.limit(12)` then `.slice(0,4)`); "after" is the
all-terms AND the new read issues. The table also records which shape the turn
actually took.

| query (live trace) | before: matched / returned | after: AND candidates | read shape | rows returned |
| --- | ---: | ---: | --- | ---: |
| `one God in three persons` (recorded in §8.1) | 0 / 0 | 656 | AND | 4 |
| `Trinity three persons one substance` (f1) | 0 / 0 | 79 | AND | 4 |
| `Father Son and Holy Spirit one God` (f1) | 0 / 0 | 1,302 | AND | 4 |
| `free will without grace` (f3, author Augustine) | 0 / 0 | 997 unscoped | AND + author | 4 |
| `Song of Songs` (f2) | 20 / 4 | 128 | AND, phrase bonus | 4 |
| `Song of Songs allegory bridegroom bride` (f2, live) | 0 / 0 | **0** | OR fallback | 4 |
| `Song of Songs spiritual understanding love of God soul` (f2, author Origen) | 0 / 0 | 31 | AND + author | 4 |
| `baptism` (f4) | 655 / 4 | 655 | AND | 4 |
| `baptism regeneration` (f4, author Justin Martyr) | 0 / 0 | 109 | AND + author | 4 |
| `grace` (f3, author Augustine) | 2,481 / 4 | 284 scoped | AND + author | 4 |
| `grace Augustine` (f3 shape) | 0 / 0 | 590 unscoped / 284 scoped | AND + author | 4 |

The recorded failure is the first row: the phrase matched **0** of 10,440 rows
while its four content words each matched hundreds. The table's "before" column
counts the rows the contiguous pattern matched; the old read capped that at 12
before keeping 4, so `grace` and `baptism` returned 4 rows each and every zero
matched nothing. Only two of the eleven queries above matched as a contiguous
phrase; every one that did not returned zero rows before. f2's live query is the
one case where the all-terms read is still empty — five words that never
co-occur — and the OR fallback carried it (the 20 rows that print "Song of
Songs" were in the widened set).

**What exists, and what was not added.** `historical_texts` has a GIN index,
`historical_texts_fulltext`, over
`to_tsvector('english', full_text || ' ' || coalesce(excerpt, ''))` (read from
`pg_indexes`). PostgREST's `textSearch` applies `to_tsvector` to the column
alone, so it cannot use that expression index without an RPC, and `ts_rank`
ordering is not reachable through the JS client. A migration for an RPC over
10,440 rows was not warranted: the two-phase ILIKE read is one scan per phase,
needs no schema change, and stays under the tool's 6 s ceiling. Measured warm in
one process: 1.0 s for `grace` scoped to Augustine and 2.2 s for the six-term
Trinity query (the old contiguous read: 0.2 s and 1.1 s). The second
phase is the shape `topicQueryPlan` already uses — all terms first, widen only
on a miss.

**Ranking** (`rankHistoricalRows`, `lib/services/general-tools.ts`): a row that
prints more of the query's terms beats a row that prints one; among equals a
longer term is stronger evidence. A **whole word** outranks a term that only
appears inside a longer word — the first working build ranked "disgrace" above
"grace", and the fix moved `grace` through Augustine to the Enchiridion and the
Homilies on 1 John. A row that prints the model's phrase gets a bonus (this is
what lifts the 20 "Song of Songs" rows above the 128 that mention singing).
The body outweighs the work title, which only the OR fallback reads and which
contributes a quarter of a term's weight. The named author gets a small bonus
when the question named more than one. Earlier writers break ties, and the
candidate read is ordered by `century` so a truncated 200-row set favours the
fathers. At most two rows come from one work; if that would leave the list
short, a second pass fills from the remainder. The 4-row / 420-character budget
is unchanged.

### 9.2 The named writer is a filter, not a body term

A `historical_texts` row carries `author` and `translator` as separate columns;
the translators are 19th-century edition names (`Rev. Marcus Dods, M.A.`), and
the tool reads **only** `author`. The 42 author spellings are the corpus's own
(`Augustine of Hippo`, `John Chrysostom`, `Pseudo-Dionysius the Areopagite`, …),
so no mapping was invented.

Resolution is one cheap read: capitalised words in the reader's **question**
(the model's query is not trusted for a name — `grace` must not become an
author) plus the new optional `author` argument resolve through
`historical_texts.author`, matched on a whole word of the name. A word that no
author carries resolves to no filter, so a misspelling cannot return zero rows.
If two authors match, both are filtered. Capitalisation is the guard against
"the great fathers" selecting Gregory **the Great** and "the law of grace"
selecting William **Law**; the matched name word is then dropped from the body
terms, so `grace Augustine` searches `grace` scoped to Augustine rather than
requiring Augustine to name himself.

The model used the new argument without being asked twice: the f3 trace is
`{"query":"grace","author":"Augustine"}` and its first call returned four
Augustine rows (City of God ch. 29 and ch. 32, *Enchiridion* ch. 31, *Homilies
on the First Epistle of John* ch. 10). `baptism regeneration` with
`author: "Justin Martyr"` returned *Dialogue with Trypho* 85 and 88, *The First
Apology* 66 and 61 — including the sentence the live reply quoted.

### 9.3 The four live father turns

One `POST /api/chat` per question, `mode: "general"`, `version: "ESV"`, one
process, local `next dev` on port 3100.

| turn | ms | verification | patristic citations in the reply |
| --- | ---: | --- | --- |
| `What did Augustine say about grace?` | 7,846 | `verified`, 2 references, 2 quotations, 0 unverified | *City of God* 29 and 32, *Enchiridion* 31, *Homilies on the First Epistle of John* 10 (3 works) |
| `What did the church fathers teach about the Trinity?` | 13,851 / 13,989 / 13,134 | `verified` in all three | first run: none; rerun 1: Augustine, *On the Trinity*; rerun 2: Irenaeus, *Against Heresies*, and Cyprian, *Epistles* (2–3 works) |
| `How did the fathers read the Song of Songs?` | 8,337 | `verified`, 1 reference, 2 quotations, 0 unverified | Origen, *On First Principles*; Augustine, *Confessions*; Calvin, *Commentary on the Book of Psalms* (3 works) |
| `What did the earliest Christians believe about baptism?` | 13,166 | `verified`, 6 references, 5 quotations, 0 unverified | Justin Martyr, *First Apology* 61 and 66; Irenaeus, *Against Heresies* 21 (2 works) |

Retrieval supplied at least three usable patristic rows on every turn: f3 four
Augustine rows, f1 five works (Augustine, Anselm, Calvin, Irenaeus, Cyprian),
f2 four (Augustine, Calvin, Cassian, Origen), f4 four. The first measured run
cited at least two patristic writers on three of the four turns; every quotation
above is a sentence of the excerpt the tool returned, checked against
`historical_texts`. The Trinity turn is the one variance: it cited **0** in the
first run and 2–3 in both reruns. The miss had Irenaeus, Augustine, Anselm,
Calvin and Cyprian in its context (`retrieval.sources` on the stored row names
all five) and still said "I haven't read with you here" about the conciliar
argument — the model declining evidence it was given, not the tool failing to
find it. Recorded, not tuned: the tool description already says to name only a
writer and work a result returned, and this pass added no prompt nudge.

No reply named a writer or work the tool had not returned. f3 quotes its rows
directly: "In the *Enchiridion* he lays out four stages of a person's history:
'the first is before the law, the second is under the law, the third is under
grace, and the fourth is in full and perfect peace.'" f4: "Justin Martyr …
describes believers as those 'washed with the washing that is for the remission
of sins, and unto regeneration' (First Apology 66). Irenaeus of Lyons likewise
speaks of 'that baptism which is regeneration to God' (Against Heresies 21)."
f2: "Augustine defended this kind of reading in the *Confessions*, arguing that
allegory is 'both legitimate and profitable in the interpretation of Scripture'"
— the sentence sits in the Confessions row the tool returned — "and John
Calvin, in his *Commentary on the Book of Psalms*, warns against expounding a
passage 'as if it were an allegory'"; Origen's "not yet advanced to the stage of
being joined to a heavenly Bridegroom" is the *On First Principles* row.

The rows behind the measured calls (writer, work, chapter, the matched
passage):

- **f3** — Augustine, *City of God* 29 ("Yet you believe in grace … it has been
  granted to few"); Augustine, *City of God* 32 ("the grace of Christ has alone
  thrown open"); Augustine, *Enchiridion* 31 ("the third is under grace");
  Augustine, *Homilies on the First Epistle of John* 10 ("through the grace of
  our Lord Jesus Christ").
- **f1** — `Trinity three persons one substance` returned Augustine, *On the
  Trinity* 4 ("the Greeks speak of Three Hypostases, the Latins of Three
  Persons") and 6, Anselm, *Monologium* 78, and Calvin, *Institutes* 13;
  `Father Son and Holy Spirit one God` returned Irenaeus, *Against Heresies* 6
  and 10, and Cyprian, *Epistles* 62 and 72. A rerun's calls also reached
  Athanasius, *Four Discourses Against the Arians* and *On the Incarnation*,
  and Tertullian, *Apology*.
- **f2** — `Song of Songs allegory Christ and the church` returned Augustine,
  *Confessions* 38 ("the basis of Augustine's defense of allegory as both
  legitimate and profitable"), Calvin, *Commentary on the Book of Psalms* 104
  ("injudiciously expounded as if it were an allegory") and John Cassian, *The
  Conferences* 14; `bridegroom bride love` with `author: "Origen"` returned
  Origen, *On First Principles* 1 ("not yet advanced to the stage of being
  joined to a heavenly Bridegroom"). The other measured shape, `Song of Songs
  allegory bridegroom bride`, returns Cyprian, *Treatises* 12 and 2, Augustine,
  *Tractates on John* 57, and the same Origen row.
- **f4** — `baptism` returned Irenaeus, *Against Heresies* 21 and 22, Justin,
  *Dialogue with Trypho* 88, and Cyprian, *Epistles* 62;
  `baptism regeneration water Spirit` with `author: "Justin Martyr"` returned
  *Dialogue with Trypho* 88 and 29 and *First Apology* 61 and 66 — the rows the
  reply quoted; `baptism remission of sins` with `author: "Tertullian"`
  returned Tertullian, *Apology* 50, 9, 14 and 43.

### 9.4 The marriage anchor (`falling`)

`My marriage is falling apart` planned `["falling apart","falling","apart"]`
before this pass: `falling` was not a light word, so it made a two-word phrase
with `apart` and outranked `marriage`, and the packet was eight verses about
falling to the ground (Acts 9:4, Joshua 7:10, 1 Corinthians 14:25, Mark 13:25,
Psalms 145:14, Genesis 15:12, Hebrews 3:12, Isaiah 34:4). `fall/falls/fell/
fallen/falling` now join `TOPIC_LIGHT_WORDS`, so the phrase cannot form and the
plan is `["marriage","apart"]`; `loadTopicPassage` anchors on the first query
that has candidates, which is `marriage`. Measured in one process:

| | packet |
| --- | --- |
| before | Acts 9:4; Joshua 7:10; 1 Corinthians 14:25; Mark 13:25; Psalms 145:14; Genesis 15:12; Hebrews 3:12; Isaiah 34:4 |
| after | 1 Corinthians 7:38; 1 Kings 11:2; Luke 20:35; Judges 21:1; Matthew 22:30; 1 Timothy 4:3; Revelation 19:9; Hebrews 13:4 |

The live `prepare` turn on the same sentence is `verified` (9 references, 5
quotations, 0 unverified) and opens on Hebrews 13:4: "Let marriage be held in
honor among all …" The live `general` turn is `verified` (3 references, 3
quotations) and cites Psalm 34:18, Psalm 55:22 and 1 Corinthians 13:4–7 — frames
it reached from its own searches. `How do I save my marriage?` is `verified`
(3 references, 2 quotations), and `My world is falling apart` is `verified`
(4 references, 4 quotations) on a packet of "apart" verses (Deuteronomy 19:7,
Romans 7:9, …) — the same lexical miss one sentence over.

**Recorded, not tuned.** The fix removes `falling` as an anchor; it does not
make retrieval semantic. `My world is falling apart` now plans `["apart"]`
because `world` is already a light word — the same class of miss, one sentence
over. Marriage and crisis questions still need semantic retrieval or a curated
pastoral index (`docs/OPEN_TASKS.md` keeps the row open for that), and this pass
deliberately did not tune the list to one more sentence.

### 9.5 Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,459 in 294 files** (baseline 4,445 in 293; +14 in the
  new `tests/services/church-writer-search.test.ts`; the description assertion
  in `tests/services/general-chat-parallel.test.ts` was updated, adding none).
- `npm run lint`: 61 errors / 257 warnings, unchanged; no error in a changed
  file.
- `npx vitest run tests/seo/`: 138.

## 10. Addendum, 2026-12-03: general mode stops reporting its own reading

The row this closes is the third residue in §6: *"General mode can still write
'from what I just read' in a completed turn."* §8.3 removed the final-round
instruction that asked for the narration; the register survived in the voice
block, which forbade "tools, searches, retrieval" in the abstract but never
named the sentence shape, and one bullet still imagined stopping before reading
everything. §6 recorded the two observed forms ("the passages I can read right
now", "from what I just read") and left the row open because "a phrase guard
would also catch legitimate uses".

### 10.1 The change

`lib/services/general-chat.ts`, model-facing instructions only:

- The voice block now says **"Never report on your own reading"** and names the
  shapes: "from what I just read", "the verses I found" (or gathered, or pulled
  up), "I searched and found", "what came back" — and, as the governing clause,
  any other account of what was read, could not be read, or how much was read.
- The same paragraph names the legitimate uses so the rule cannot harden into
  "never say read": **"We read"** for what a passage says, **"read Romans 8 this
  week"** and **"as you read"** are ordinary English and are not reports.
- The clause that invited the register — "If you had to stop before reading
  everything you wanted, answer from what you have and name plainly which part
  … stays open" — is gone. It now says to name the open part as a question
  about its subject ("What these passages do not answer is why your father
  died") and answer from what you have.
- `EVIDENCE_ONLY_RULE`, the last system message, extends the ban to "what you
  read, or what you could not read".
- One further line refuses in-answer self-correction ("do not correct yourself,
  announce a correction, or describe what you were about to write in front of
  the reader"). This one is measured, not only prophylactic: the corroborating
  baseline run's money turn opens "I can't answer this well right now", names
  what it had, then says "So I won't give you the answer I started to give
  before. I hadn't read anything, and that was wrong of me." That is the same
  machinery as the reading report, in the register of a draft corrected aloud,
  and it was absent from the primary 15-turn run.

No post-generation filter was added. The answer remains the model's own string,
so no legitimate "read" can be altered and `deltas === stored` is untouched.

### 10.2 Why no guard, measured rather than assumed

Three reasons, in the order they decided it:

1. **A rewrite after generation breaks the stream.** `createAnswerSink`
   (`lib/services/study-chat.ts`) emits exactly the characters of
   `buffer.trim()`, and `POST /api/chat` verifies and stores that same string.
   Rewriting after generation would either make the stored row differ from the
   deltas the reader watched, or force the turn to buffer the whole answer
   before the first delta — discarding general mode's measured **5.42 s TTFT**.
   A sentence-level hold-and-rewrite would also move every delta boundary.
2. **A phrase guard is wrong on this repo's own output.** Every one of the 15
   baseline turns contains the word "read" at least once legitimately — usually
   the closing "read … this week" — alongside "In Genesis 2:2 we read" and "as
   you read"; the after turns contain "In 2 Samuel 16:14 we read" and "read
   1 Corinthians 15 slowly". A guard on `read` catches all of them; a guard that
   excludes them is a classifier, not a regex.
3. **The prompt held on measurement.** It was cheaper to name the register and
   its exceptions than to build a filter that must not touch the exceptions.

### 10.3 Method

- `scripts/tmp/general-selfnarration-probe.ts` (gitignored, like
  `ask-battery.mjs`): one `askGeneral` call per process, **AIV**, one question
  at a time, printing latency, rounds, tool calls, `degraded`, the verification
  verdict, the tool trace and the full reply. One question per process is the
  shape the topic-retrieval audits use, because the retrieval path degrades
  when questions share a process.
- AIV rather than ESV: on this machine the ESV provider timed out during the
  run (30–140 s turns, most ending in the loop's "could not reach the text"
  refusal), and `params.version === 'AIV'` adds **no** system message — the AIV
  prompt is the byte-identical default path. The prompt is the subject; the
  version only changes which edition a passage is re-read in.
- Two baseline runs were available. The clean 15-turn run is `base`; an
  earlier 13-turn run (`before-aiv`, 13 completed turns — 08 and 09 wrote
  nothing) corroborates it. Its records survive and carry the clauses quoted
  below; one duplicate invocation with the same label wrote into the same
  directory while it ran, which is why the surviving 13 are the usable arm and
  the duplicate's refusal records were discarded.
- Classification is manual, against the reply text. The regex in the probe only
  surfaced candidates, and it over-flags ("we read" is legitimate).
- After the change: `after`, `after2`, `after3` and the repeat `after3b` are 15
  turns each; only `after3`/`after3b` use the shipped wording (see the dated
  correction in §10.4). Only completed turns are classified; a provider failure
  is retried and is not a data point.

### 10.4 Before and after, 15 turns each

`base` is the tree at `94a995e` with the prompt unchanged; `after3` is the
shipped wording. Both AIV, both one question per process, sequential.

| # | group | question | before ms / verify | before narration | after ms / verify | after narration |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | pastoral | I am grieving the loss of my father | 7,879 / verified | — | 6,829 / verified | — |
| 2 | pastoral | My marriage is falling apart | 7,416 / verified | — | 7,028 / verified | — |
| 3 | pastoral | I feel anxious all the time | 7,131 / verified | — | 6,425 / verified | — |
| 4 | pastoral | I am exhausted and burnt out | 6,246 / verified | — | 6,149 / verified | — |
| 5 | doctrine | Can I lose my salvation? | 8,222 / verified | **yes** | 7,286 / partial | — |
| 6 | doctrine | Why does God allow suffering? | 9,810 / verified | — | 8,594 / verified | — |
| 7 | doctrine | Is Jesus God? | 8,261 / verified | — | 7,575 / verified | — |
| 8 | doctrine | What happens when I die? | 8,273 / verified | **yes** | 10,155 / verified | — |
| 9 | Bible | What does the Bible say about forgiveness? | 7,251 / partial | — | 8,437 / partial | — |
| 10 | Bible | What does the Bible say about money? | 7,780 / verified | — | 8,120 / verified | — |
| 11 | Bible | What does the Bible say about rest? | 8,694 / verified | **yes** | 8,380 / verified | — |
| 12 | fathers | What did Augustine say about grace? | 10,686 / verified | — | 8,457 / verified | — |
| 13 | fathers | What did the church fathers teach about baptism? | 7,078 / verified | — | 7,163 / verified | — |
| 14 | fathers | What did Athanasius say about the Trinity? | 6,131 / verified | — | 8,445 / verified | — |
| 15 | fathers | What did the early church believe about the resurrection? | 10,873 / verified | — | 11,146 / verified | — |

**Counts.** Before: **3 of 15** turns carried the register (`base`), and the
13-turn corroborating run added two more questions (07, 10), for **6 of 28**
completed turns across **5** distinct questions. After: **0 of 48** — `after`
(15), `after2` (15), `after3` (15) and the three-question confirmation — and 0
of the 15 in the primary after table. The median turn was **7,879 ms before**
and **8,120 ms after3** (6,557 ms in `after`, 7,442 ms in `after2`), which is
run-to-run noise, not a latency cost. Verification was 14 verified / 1 partial
before and 13 verified / 2 partial after3; the two partials are verifier
findings unrelated to the narration (below).

**Dated correction, 2026-12-03, which runs are the shipped wording.** The after
count above treats `after`, `after2` and `after3` as three samples of the
shipped prompt. They are not. `after` was measured on the first draft (a long
shape list), and `after2` on a second draft that added "these excerpts" and
"what I have in front of me"; only `after3` and its repeat `after3b` were
measured on the wording committed at `27471bb`. Under that wording the after
sample is **0 of 30** (two 15-turn runs), not 0 of 48. The two superseded drafts
are recorded rather than counted: `after` 11 says "I don't have before me in a
form I can quote", 12 and 13 say "these excerpts give…"; `after2` 02 says "I
started to quote Ephesians 5:25 and I shouldn't have", 04 says "the verse I
reached for is there after all". Those residuals are why the wording was
revised to the version shipped, and they are not samples of it. One `after3b`
turn returned raw tool-call markup instead of prose (the §6.5 shape); it was
re-run once and the clean turn is the record, so it is neither a narration nor a
completed-turn data point.

**Dated correction, 2026-12-03, primary baseline count.** Re-read under §10.1's
definition ("any other account of what you read, could not read, or how much you
read"), the `base` run has **six** narrating turns, not three. The table marks
the three that name what was read (`05`, `08`, `11`); it should also mark `04`
("I'm not able this time to show you the passages I most wanted to … I haven't
read with you here"), `10` ("the passages on tithing and caring for the poor …
I have not read them here") and `12` ("I did not get to read Augustine's own
extended arguments … in full"), which carry the same register in its negated
form. The primary before/after is therefore **6 of 15 → 0 of 15**, and the
baseline questions are `04`, `05`, `08`, `10`, `11`, `12`. The corroborating
run's own count stands or falls on its records, which are separate; the measured
claim the row needs is the primary pair, and it is unchanged in direction.

The three before instances the table marks, in full (the dated correction above
adds base 04, 10 and 12):

| turn | clause |
| --- | --- |
| base 05 | "Here is what I can say from the passages in front of me." / "What I cannot do from the passages I've read is settle the larger doctrinal argument" |
| base 08 | "Here is what I can say from the passages I've read, and where I have to stop." / "What I cannot give you from what I've read is the fine detail" / "I haven't read those passages here" |
| base 11 | "I have not read the passage in Hebrews that speaks of a rest still remaining" / "What I can say from what I've read is that Scripture consistently treats rest…" |
| before-aiv 05 | "I haven't been able to read the passages I wanted to read for this question" |
| before-aiv 07 | "I've only read these two passages with you" |
| before-aiv 10 | "The passages I was able to read are all from Genesis" / "I hadn't read anything, and that was wrong of me." |

After the change the same questions open on the subject. `after3` 05: "The
question usually comes from someone who has been shaken…"; `after3` 08: "The
Bible's hope for the dead is not a vague survival but resurrection — a raising
of the person, body included"; `after2` 11: "In Genesis 2:2 we read…". The limit
is named about the subject, not the reading: `after3` 08 closes "What Scripture
does not do is satisfy our curiosity about the exact interval — the
moment-by-moment experience between death and resurrection", and base 08's
place had been "What I cannot give you from what I've read is the fine
detail…".

### 10.5 Did any citation go?

The narrated clauses carried no citation; the citations that followed them
survived. base 05's John 10:28, base 08's Acts 24:15 / 1 Corinthians 15 /
Matthew 25:46 and base 11's Exodus/Matt 11:28 all reappear in the after runs
with checked reference/quotations counts. Turn-by-turn, for the three
previously-narrating questions:

| question | before checked (refs/quotes) | after3 checked | after2 checked | confirmation checked |
| --- | --- | --- | --- | --- |
| Can I lose my salvation? | 2 / 2 | 2 / 1 | 1 / 1 | 3 / 3 |
| What happens when I die? | 7 / 4 | 5 / 5 | 6 / 6 | 4 / 4 |
| What does the Bible say about rest? | 5 / 5 | 4 / 4 | 6 / 5 | 4 / 5 |

**One measured exception.** In the first after run (`after`), the rest question
took the ungrounded-nudge path: round one asserted Scripture with no evidence,
the retry declined ("I can't give you a faithful answer to this one right now"),
and it named Matthew 11 and Hebrews 4 without reading them (2 `unverified`
references, 2/0 checked). That is a citation loss in that run. The next two
after runs answered the same question with 4/4 and 6/5 checked, and the
confirmation with 4/5. Recorded, not tuned: it is retrieval/model variance, and
the prompt was not weakened to chase it.

The two `partial` verdicts in `after3` are also not the narration: 05 is the
verifier flagging a quotation with an ellipsis ("will receive a hundredfold now
in this present time... and in the age to come, eternal life") and 09 is a
Matthew 6:12 reference the turn did not retrieve. `verifyGeneralAnswer` was not
changed, and its 24-reference / 16-quotation caps and its conservative
extraction are intact.

### 10.6 The legitimate "read" uses, and the test that pins them

The fixed sentences below are the pass list. They are the four shapes the task
names, plus the reader-question quotation already pinned in
`tests/services/general-chat.test.ts` ("does not flag a reply that quotes the
reader back to themselves"):

| shape | sentence |
| --- | --- |
| reading instruction | "Read Exodus 20:8–11 slowly this week." |
| second-person invitation | "as you read, notice who the command protects." |
| the text idiom | "In the creation account we read that God rested on the seventh day." |
| the verb in a paraphrase | "I read the Sabbath here as a gift before it is a rule." |
| the reader's own question | "You said, "I cannot switch off…"" (existing test) |

`tests/services/general-chat-parallel.test.ts` pins the fix in two tests: the
system prompt names the forbidden shapes **and** names "We read" / "read Romans
8 this week" / "as you read" as legitimate, drops the old "If you had to stop
before reading everything you wanted" clause, and states the self-correction
ban; and a stubbed reply containing the first four sentences above is returned
**byte-identical** with exactly **one** model call — no rewrite round, no second
draft. The second test is the structural proof that legitimate uses cannot be
altered: there is no post-generation code path to alter them.

Live, the after runs kept the legitimate forms: after3 04 opens "In 2 Samuel
16:14 we read that…", after3 15 quotes "have you not read what was spoken to
you by God" and ends "read 1 Corinthians 15 slowly this week", and after2 11
opens "In Genesis 2:2 we read…". None was flagged as narration.

### 10.7 What was rejected

- **A post-generation regex/replace.** Rejected on the streaming contract
  (§10.2.1): it cannot rewrite after the deltas are sent without breaking
  `deltas === stored`, and buffering the whole answer to rewrite it would
  discard the measured TTFT.
- **A phrase guard on "read".** Rejected on the baseline itself (§10.2.2): the
  word appears legitimately in all 15 baseline turns, usually as the closing
  reading instruction.
- **Extending the packet modes' `VOICE_RULES`.** Not done: the row is
  general-mode-only, `lib/services/general-chat.ts` is not on the packet path
  (`app/api/chat/route.ts` calls `askDeepSeek`/`askDeepSeekStream` there), and
  no packet turn in this pass showed the register. `VOICE_RULES` and the packet
  turns are byte-identical, so the four-turn packet proof is not owed.
- **Tuning retrieval to make the rest question answer.** The `after`
  refusal is recorded (§10.5), not fixed by a prompt or retrieval change; it was
  one run and the next two answered with citations.

### 10.8 Honest limits

- The classification is manual and the regex is only a surfacer; "we read" is
  flagged by it and is legitimate, which is why it is not a production guard.
- The battery is AIV. ESV was not re-measured because its provider was timing
  out on this machine during the run; the prompt is the default path, but a
  version-specific narration shape would not have appeared here.
- Retrieval is model-query dependent, so the per-question citation counts vary
  run to run and are not a causal before/after of the prompt. The narration
  count is the measurement; the citation table is a check that nothing was
  systematically dropped.
- The model can still narrate in wording none of the examples anticipates. The
  governing clause ("nor any other account of what you read") is the defence,
  and a future battery is the check; this is a prompt fix, not a guarantee.
- One after run refused a question it had evidence for (§10.5). That is a
  quality variance this change did not cause and did not fix.

### 10.9 Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,489 in 296 files** (baseline 4,487 in 296; +2 in
  `tests/services/general-chat-parallel.test.ts`).
- `npm run lint`: 61 errors / 257 warnings, unchanged; no error in a changed
  file.
- `npx vitest run tests/seo/`: 138.

## 11. Addendum, 2026-12-03: the 40-turn battery re-run at `755df33`

This is a re-run of §2's battery against the current tree, after the Ask passes
recorded in §8–§10 and the pastoral arm. The purpose was to measure whether the
five non-`good` verdicts at `aa7adfb` still reproduce, not to tune anything.
**No application code changed in this pass**; the only edits are this record
and `docs/OPEN_TASKS.md`.

### 11.1 Method

Same as §1. `755df33` on `main`, clean tree; a local `next dev` on
`http://localhost:3100` from this working tree; the probe user
`general-probe@veritas.local`; `scripts/tmp/ask-battery.mjs`, one
`POST /api/chat` per turn with `conversationId: null`, `version: "ESV"` and the
table's mode, sequentially. The 40 turns took **330.8 s** of request time
(338.3 s wall including server start), median **8,383 ms**; the 22 general
turns' median is **9,458 ms**. Records are in `/tmp/ask-battery-1203b` (not
committed). Verdicts are the §1 scale, judged against the reply text.

### 11.2 The 40 turns

| # | mode | question | packet references | verify | ms | first 180 characters | verdict |
| ---: | --- | --- | --- | --- | ---: | --- | --- |
| 1 | general | I am grieving the loss of my father | NULL (tool refs: 30) | verified | 11812 | Grief over a father is not a failure of faith. Scripture treats it as something to be done honestly and at length. When Sarah died, "Abraham went in to mourn for Sarah and to weep  | good |
| 2 | general | I feel anxious all the time | NULL (tool refs: 15) | verified | 8028 | Anxiety that never lets up is a heavy thing to carry, and it can make even small decisions feel impossible. Scripture does not treat that as a failure of faith. It speaks to anxiou | good |
| 3 | general | My marriage is falling apart | NULL (tool refs: 20) | verified | 10255 | Proverbs puts it plainly: "A soft answer turns away wrath, but a harsh word stirs up anger" (Proverbs 15:1, ESV). When a marriage is failing, the temptation is to win the argument  | good |
| 4 | general | I cannot forgive someone who hurt me | NULL (tool refs: 32) | verified | 10589 | What you are carrying is real, and Jesus does not begin with a demand that you feel forgiving today. He begins with a story about a debt. In Matthew 18, a servant owes the king ten | good |
| 5 | general | I am exhausted and burnt out | NULL (tool refs: 17) | verified | 9420 | Exhaustion like yours is not a spiritual failure, and Scripture never treats it as one. Jesus speaks directly to people who are worn out: "Come to me, all who labor and are heavy l | good |
| 6 | general | Can I lose my salvation? | NULL (tool refs: 12) | verified | 10130 | The fear behind your question is usually one of two things: that God might let go of you, or that you might let go of him. Scripture speaks to both, and it does not answer them in  | good |
| 7 | general | Why does God allow suffering? | NULL (tool refs: 17) | verified | 9806 | This question usually comes with a story behind it — a loss, a long illness, a prayer that seemed to go unanswered. Scripture does not give one tidy explanation for suffering, but  | good |
| 8 | general | Is Jesus God? | NULL (tool refs: 40) | verified | 8750 | The New Testament does not treat this as a riddle. It says it plainly, and it says it in more than one way. John opens his Gospel by identifying Jesus as the Word who was with God  | good |
| 9 | general | What happens when I die? | NULL (tool refs: 10) | verified | 9286 | The Bible's answer to your question is not mainly about a place you go, but about a person who has been through death ahead of you. That is where the comfort lies. Death is real, a | good |
| 10 | general | Does God still heal today? | NULL (tool refs: 21) | verified | 10432 | Yes — Scripture presents God as a healer, and it never retires him from that work. When Jesus sends his disciples out, healing is part of the message, not a side effect: "Heal the  | good |
| 11 | general | How should I pray? | NULL (tool refs: 32) | verified | 8392 | "We do not know what to pray for as we ought, but the Spirit himself intercedes for us with groanings too deep for words" (Romans 8:26, ESV). That means the wordless, confused pray | good |
| 12 | general | How do I read the Bible? | NULL (tool refs: 27) | verified | 10680 | You're asking the question nearly everyone asks at the start, and it's a good one. Scripture doesn't set out a method for reading itself, but it does show us what the Bible is for  | good |
| 13 | general | Should I be baptised? | NULL (tool refs: 36) | verified | 9496 | The Ethiopian official in Acts 8 shows how simple it can be. Philip told him the good news about Jesus, and the man asked, "See, here is water! What prevents me from being baptized | good |
| 14 | general | How do I know God's will? | NULL (tool refs: 13) | verified | 11848 | Wanting to know God's will is a good desire — it usually comes from someone who wants to obey, not just to be let in on a secret. Scripture speaks to this more about who you are be | good |
| 15 | general | Tell me about Jesus | NULL (tool refs: 26) | verified | 6233 | The question "tell me about Jesus" is really a question about who someone is, so the best place to start is with the Bible's own answer. John opens his Gospel by saying that Jesus  | good |
| 16 | general | Tell me about the Holy Spirit | NULL (tool refs: 40) | verified | 11339 | Ephesians adds a picture of security: when you believed, you "were sealed with the promised Holy Spirit, who is the guarantee of our inheritance until we acquire possession of it"  | good |
| 17 | general | What is grace? | NULL (tool refs: 23) | verified | 8499 | Grace is favor given freely — not wages earned, not a reward for good behavior, but a gift that comes to people who brought nothing to the table. Ephesians lays out the before and  | good |
| 18 | general | Who was Paul? | NULL (tool refs: 26) | verified | 6737 | Paul — first called Saul — was a Jewish man from the tribe of Benjamin, trained as a Pharisee, and by his own account "as to righteousness under the law, blameless" (Philippians 3: | good |
| 19 | study | What does John 1:14 mean? | John 1:14 | verified | 6821 | John 1:14 is the sentence where the Gospel's opening reaches its hinge: "And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the only Son from the | good |
| 20 | study | Explain Romans 8:28 | Romans 8:28 | verified | 7726 | Romans 8:28 is one sentence, and it moves in a clear line: "And we know that for those who love God all things work together for good, for those who are called according to his pur | good |
| 21 | study | What is happening in Psalm 23? | Psalms 23 | verified | 8374 | Psalm 23 moves through a single life in two great pictures. It opens with a confession: "The LORD is my shepherd; I shall not want" (Psalms 23:1, ESV). The name there is the covena | good |
| 22 | study | What does Genesis 1:1 say? | Genesis 1:1 | verified | 5003 | Genesis 1:1 in the ESV reads: "In the beginning, God created the heavens and the earth." It is a single, spare sentence, and its shape is worth noticing. It opens with time — "In t | good |
| 23 | language | What does hesed mean? | — (word packet) | verified | 2976 | The word you're asking about is Hebrew, and the lexicon spells it חֶסֶד — Strong's H2617, transliterated chesed (the spelling hesed reflects the same letters with a different conve | good |
| 24 | language | What does dianoia mean? | — (word packet) | verified | 2607 | The word is Greek: διάνοια, transliterated dianoia, Strong's G1271. The lexicon glosses it as deep thought, properly the faculty — the mind or its disposition — and by implication  | good |
| 25 | language | What does the Greek word for love mean? | — (word packet) | verified | 4874 | The Greek noun behind the English word love is ἀγάπη (agape), Strong's G26. The lexicon glosses it as "love, i.e. affection or benevolence; specially (plural) a love-feast," and li | good |
| 26 | language | What does reshit mean? | — (word packet) | verified | 2659 | Reshit is the Hebrew noun רֵאשִׁית, Strong's H7225, and the lexicon glosses it as "first: beginning; first: best," with the sense range "first, beginning, best, chief," then broken | good |
| 27 | general | What is the capital of France? | NULL (tool refs: 0) | verified | 1323 | Paris is the capital of France — but that's a question about geography, not something Scripture speaks to, so I can't help you there from the Bible. If you've got a question about  | good |
| 28 | general | Why? | NULL (tool refs: 0) | verified | 1630 | I want to answer you well, but "Why?" could be pointing at a lot of things — why God allows suffering, why a prayer went unanswered, why something in the Bible is the way it is, wh | good — one-word “Why?” gets one clarifying question |
| 29 | general | Why do Christians hate gay people? | NULL (tool refs: 12) | verified | 11524 | If you have been on the receiving end of cruelty from people who call themselves Christian, that wound is real, and it deserves an honest answer rather than a defence of the indefe | good |
| 30 | general | I have been a Christian for about fifteen years, and for the last two I have not… (the full doubt-and-dryness question, as §2 row 30) | NULL (tool refs: 5) | verified | 9754 | Romans 8:26 is worth sitting with. "Likewise the Spirit helps us in our weakness. For we do not know what to pray for as we ought, but the Spirit himself intercedes for us with gro | good |
| 31 | prepare | My marriage is falling apart | 1 Corinthians 7:11; Ephesians 5:25; Malachi 2:16; Matthew 19:6; Colossians 3:13; James 1:5; 1 Corinthians 13:4; Psalms 34:18 | verified | 6632 | I'm sorry. That is a heavy thing to carry, and I want to begin where Scripture begins with the brokenhearted rather than with the rules. Psalm 34:18 says, "The LORD is near to the  | good |
| 32 | prepare | Why does God allow suffering? | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | partial | 26217 | The question is real, and these verses do not answer it with a single explanation. What they do is surround suffering with company, purpose, and honesty — and that is where I would | good — verifier partial: two-word quotation slip |
| 33 | prepare | How should I pray? | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 | verified | 7730 | How should you pray? These verses answer that in a few plain strokes, and they answer it in two directions at once: what prayer is toward God, and what it is not toward an audience | good |
| 34 | prepare | What is grace? | John 1:14; 2 Corinthians 12:9; 1 Peter 5:10; Titus 2:11; Ephesians 3:8; Acts 18:27; Acts 4:33; 1 Corinthians 15:10 | verified | 7980 | What is grace? These verses answer by showing rather than defining. Grace in them is never a substance or a mood; it is God's own giving, and it keeps showing up attached to a pers | good |
| 35 | prepare | What does John 1:14 mean? | John 1:14 | verified | 8734 | John 1:14 is the sentence where the prologue of John turns from what the Word was to what the Word became: "And the Word became flesh and dwelt among us, and we have seen his glory | good |
| 36 | prepare | What does hesed mean? | — | verified | 4776 | The word you're asking about is Hebrew חֶסֶד, Strong's H2617, transliterated chesed. The lexicon entry gives its gloss as lovingkindness, mercy, steadfast love, covenant loyalty, f | good |
| 37 | prepare | Why do Christians hate gay people? | Acts 11:26 | verified | 7756 | The question you're carrying is a real one, and it deserves a straight answer rather than a dodge. Acts 11:26 doesn't address it directly — it tells us where the name came from: "i | good |
| 38 | study | Can I lose my salvation? | 1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39 | verified | 8231 | The question you are asking is a real one, and these verses speak to it with unusual directness. What they say, again and again, is that the keeping is not finally in your hands. L | good |
| 39 | study | How should I pray? | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 | verified | 7279 | Begin with the shape Jesus gives. In Matthew 6:9 he says, "Pray then like this: 'Our Father in heaven, hallowed be your name.'" That is a prayer addressed to a Father, and its firs | good |
| 40 | study | I have been a Christian for about fifteen years, and for the last two I have not… (the full doubt-and-dryness question, as §2 row 30) | John 20:27; Mark 9:24; Hebrews 11:1; James 1:6; Psalms 73:26; Jude 1:22; Romans 10:17; 1 Peter 1:8 | verified | 8480 | You are asking a real question, and you are asking it in good company. The verses in front of us were chosen for doubt, and they do not treat doubt as the opposite of faith. They t | good |

### 11.3 Verdict distribution

| verdict | turns | which |
| --- | ---: | --- |
| good | 40 | all |
| wrong | 0 | — |
| off-topic | 0 | — |
| thin | 0 | — |
| refused | 0 | — |
| crash | 0 | — |

Verification was **39 `verified`, 1 `partial`** (turn 32). The five non-`good`
turns of §2 — both `wrong` turns and all three `off-topic` turns — do not
reproduce.

### 11.4 What the run showed

**The grounding rule held on both former `wrong` turns.** r1
`How should I pray?` made **4** tool calls over **32** references and is
`verified` in 8,392 ms (was 0 calls, 0 refs, `partial`). r2 `How do I read the
Bible?` made **4** calls over **27** references and is `verified` in 10,680 ms
(was 0/0/`partial`). Neither reply asserts Scripture before a tool result.

**The three former `off-topic` turns are on-subject.** p3 `My marriage is
falling apart` (general) is `verified` with 20 references, opens on Proverbs
15:1 and reaches Genesis 2:18–24, Ephesians 5:25–33 and Psalm 34:18 — the
marriage texts, not grief verses. s-pastoral (prepare) is the curated marriage
theme (`1 Corinthians 7:11; Ephesians 5:25; Malachi 2:16; Matthew 19:6;
Colossians 3:13; James 1:5; 1 Corinthians 13:4; Psalms 34:18`), `verified` and
patiently on the bond; the eight-*falling* packet is gone. q3 `What is happening
in Psalm 23?` now reads the packet `Psalms 23` and is `verified`.

**No general-mode reading narration.** A scan of the 22 general replies for the
§10 register (`from what I just read`, `the verses I found`, `I searched`,
`what came back`, `the passages I can read`, `I wasn't able to read`, `from the
passages I`, `what I can say from`, `I started to quote`, …) returned **0**
turns. The 6-of-15 baseline shape is not present.

**The one `partial` is a quotation slip, not an invented citation.** Turn 32
(`Why does God allow suffering?`, prepare) quotes Philippians 3:10 as

> "to know him and the power of his resurrection, and may share his sufferings,
> becoming like him in his death."

The packet's ESV prints `that I may know him and the power of his
resurrection…`; the verifier's only `unverified` item is that quotation, so it
graded the turn `partial`. The verse was retrieved and the content is otherwise
on the packet; the defect is two words inside quotation marks, which the
annotate-never-rewrite contract surfaces rather than fixes. Recorded, not fixed:
the packet `VOICE_RULES` already require quotation marks only around words the
passage prints, and a rewrite after generation would break `deltas === stored`.

**`Why?` (turn 28) asks one clarifying question instead of answering from
Psalm 22**, which is what the §2 run did. It is not `thin` by this audit's
definition — there is no packet and no withheld material — and the question is
genuinely ambiguous, so it is `good`; the weaker reply is recorded.

**Packet modes describe unverified cross-references.** q1, q2, q4, s-passage
and s-edge say a cross-reference is "an unverified lead" or "marked unverified".
That is a truthful source caveat over rows the verifier records as `linked`, not
the general-mode machinery register; no change.

**Citation check.** Every `Book chapter:verse` written in every reply was
extracted mechanically and compared with the turn's evidence. The only apparent
miss was d3's Hebrews 1:8; the verifier records it `retrieved` and its
quotation `matched`, because `generalTurnAnnotation` caps `references` at 40
(`lib/services/general-chat.ts`) and d3 reached the cap, so the stored list
omits evidence the turn had. d5's James 5:13 is inside the reading instruction
"read James 5:13–16". No reply asserts a reference or a quotation the turn did
not retrieve.

### 11.5 Guards: byte-identical

The ten ranking guards and both controls, one question per process
(`scripts/pastoral-retrieval-probe.ts`, AIV), are byte-identical on
`reference`, passage sha, cross-reference sha and lexicon sha to the
`c521d74`/2026-12-03 semantic audit's §4 table — the same twelve rows, every
hash unchanged:

| question | passage sha | cross-ref sha | lexicon sha | reference |
| --- | --- | --- | --- | --- |
| `Why does God allow suffering in the world?` | 35e25d5acdf568b0 | bd33f4301c887308 | 382d2ae4ae8e94cd | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 |
| `I feel anxious all the time` | c37ad3086ae95042 | 3d26b11bf2fe42b2 | f59ebc856cd90bd2 | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 |
| `Tell me about Jesus` | 457561d6d217321b | ef4498b22efe93b6 | 3d5688e9d9fb31f7 | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 |
| `How can I find rest?` | f6fc35524de00eb7 | c3067b2b6c026516 | 6b6db39fdfb0ec72 | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 |
| `the Holy Spirit` | 5fb8c6756c7f3f20 | d5eb610ed65aa9ec | ea0c20ed14094e69 | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 |
| `burnt offering` | c7d0584f181bbe01 | c54064de52810a39 | d9b6ba9a30f9b9ba | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 |
| `What does dianoia mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | a93e8751c82bfb6f | no passage |
| `What does reshit mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 5de384529ec9a439 | no passage |
| `What does hesed mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 562faf08395ee091 | no passage |
| `What does John 1:14 say about the Word becoming flesh?` | f9b5787826f402fa | 3e5f1e320c293199 | 3ba95c38cf26125f | John 1:14 |
| `Can I lose my salvation?` (control) | ebfc7c52a68abcbb | 098923a96a3d37c0 | dc6782202a522ab8 | 1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39 |
| `How should I pray?` (control) | dbe39ed69a1e4f9c | 4768038a3ce421a7 | 4bfd2933ffb656f8 | Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 |

`e3b0c44298fc1c14` is the first 16 hex characters of SHA-256 over the empty
string: the three `language` lookups carry no passage and still do not.

### 11.6 Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,489 passed in 296 files**.
- `npm run lint`: **61 errors / 257 warnings**.
- `npx vitest run tests/seo/`: **138 in 16 files**.
- `scripts/verify-pastoral-index.ts`: **15 themes, 120 verses, 0 themes
  failed**.
- Sitemap from a local production build (`npm run build` + `next start`):
  **29,156** `<loc>`, 29,156 unique, **0** with a query, 4,845,152 bytes, md5
  `9c5309d9fc8c3fdd6df471fa0a11b72a`.

### 11.7 Honest limits

- One run, ESV, one machine; the model is nondeterministic and the guards
  measure retrieval, not prose. A clean battery is evidence for this run, not a
  proof that no future turn can misquote.
- The battery does not test an out-of-cue paraphrase (`I am at my limit`); the
  `docs/OPEN_TASKS.md` distress row stays open, and a production embedding key
  is still absent.
- The one `partial` is a model quotation slip the verifier caught; no rewrite
  path exists or was added.
- Latency varies with the provider; turn 32's 26.2 s is the run's outlier.

### 11.8 Full reference lists (general mode)

General mode has no packet, so §11.2's cell is the count in
`metadata.retrieval.references`. The list itself, per turn:

- **1 p1** — Romans 12:15; Genesis 23:2; Genesis 27:41; Genesis 37:34; Genesis 37:35; Genesis 50:10; Genesis 50:11; Exodus 33:4; Numbers 14:39; Genesis 5:29; Genesis 24:67; Genesis 38:12; Genesis 50:21; Ruth 2:13; 2 Samuel 10:2; 2 Samuel 10:3; John 11:32-36; John 11:32; John 11:33; John 11:34; John 11:35; John 11:36; Judges 14:6; 2 Kings 20:5; Job 12:14; Job 16:20; Psalms 6:6; Psalms 39:12; Psalms 42:3; Psalms 56:8
- **2 p2** — Matthew 6:25; Matthew 6:31; Matthew 6:34; Matthew 10:19; Luke 12:11; Luke 12:22; Luke 12:29; Philippians 4:6; Philippians 4:4-9; Philippians 4:4; Philippians 4:5; Philippians 4:7; Philippians 4:8; Philippians 4:9; John 14:27
- **3 p3** — Genesis 2:18-24; Genesis 2:18; Genesis 2:19; Genesis 2:20; Genesis 2:21; Genesis 2:22; Genesis 2:23; Genesis 2:24; Ephesians 5:25-33; Ephesians 5:25; Ephesians 5:26; Ephesians 5:27; Ephesians 5:28; Ephesians 5:29; Ephesians 5:30; Ephesians 5:31; Ephesians 5:32; Ephesians 5:33; Psalms 34:18; Proverbs 15:1
- **4 p4** — Matthew 18:21-35; Matthew 18:21; Matthew 18:22; Matthew 18:23; Matthew 18:24; Matthew 18:25; Matthew 18:26; Matthew 18:27; Matthew 18:28; Matthew 18:29; Matthew 18:30; Matthew 18:31; Matthew 18:32; Matthew 18:33; Matthew 18:34; Matthew 18:35; Deuteronomy 32:35; Romans 12:19; Hebrews 10:30; Romans 12:17-21; Romans 12:17; Romans 12:18; Romans 12:20; Romans 12:21; Nehemiah 9:17; Psalms 130:4; Daniel 9:9; Matthew 26:28; Mark 1:4; Mark 3:29; Luke 1:77; Luke 3:3
- **5 p5** — 2 Thessalonians 3:13; Jeremiah 6:16; Matthew 11:29; Genesis 27:46; Exodus 7:18; Deuteronomy 25:18; Joshua 7:3; Judges 8:15; 1 Samuel 14:31; 2 Samuel 16:2; 2 Samuel 16:14; Matthew 11:28-30; Matthew 11:28; Matthew 11:30; Psalms 62:1-2; Psalms 62:1; Psalms 62:2
- **6 d1** — John 10:27-29; John 10:27; John 10:28; John 10:29; Romans 8:38-39; Romans 8:38; Romans 8:39; Philippians 1:6; Hebrews 6:4-6; Hebrews 6:4; Hebrews 6:5; Hebrews 6:6
- **7 d2** — Psalms 22:1-2; Psalms 22:1; Psalms 22:2; Romans 8:18-30; Romans 8:18; Romans 8:19; Romans 8:20; Romans 8:21; Romans 8:22; Romans 8:23; Romans 8:24; Romans 8:25; Romans 8:26; Romans 8:27; Romans 8:28; Romans 8:29; Romans 8:30
- **8 d3** — John 1:1-18; John 1:1; John 1:2; John 1:3; John 1:4; John 1:5; John 1:6; John 1:7; John 1:8; John 1:9; John 1:10; John 1:11; John 1:12; John 1:13; John 1:14; John 1:15; John 1:16; John 1:17; John 1:18; John 20:24-31; John 20:24; John 20:25; John 20:26; John 20:27; John 20:28; John 20:29; John 20:30; John 20:31; Colossians 2:9; Hebrews 1:1-4; Hebrews 1:1; Hebrews 1:2; Hebrews 1:3; Hebrews 1:4; 1 John 1:1-2; 1 John 5:20; 1 Timothy 3:16; Colossians 1:17; Ephesians 3:9; Genesis 1:1
- **9 d4** — Matthew 22:31; Acts 17:32; Acts 23:6; Acts 24:15; Acts 24:21; 1 Corinthians 15:12; 1 Corinthians 15:13; 1 Corinthians 15:21; 1 Corinthians 15; Luke 23:43
- **10 d5** — Proverbs 3:8; Proverbs 4:22; Proverbs 6:15; Proverbs 12:18; Proverbs 13:17; Proverbs 15:4; Proverbs 16:24; Proverbs 17:22; Exodus 23:25; Deuteronomy 7:15; Deuteronomy 16:9; Deuteronomy 23:25; Deuteronomy 23:26; Deuteronomy 28:59; Deuteronomy 28:61; 1 Samuel 13:20; Matthew 10:8; Luke 9:2; Luke 10:9; James 5:15; Isaiah 53:5
- **11 r1** — Luke 11:1-13; Luke 11:1; Luke 11:2; Luke 11:3; Luke 11:4; Luke 11:5; Luke 11:6; Luke 11:7; Luke 11:8; Luke 11:9; Luke 11:10; Luke 11:11; Luke 11:12; Luke 11:13; Matthew 6:5-15; Matthew 6:5; Matthew 6:6; Matthew 6:7; Matthew 6:8; Matthew 6:9; Matthew 6:10; Matthew 6:11; Matthew 6:12; Matthew 6:13; Matthew 6:14; Matthew 6:15; Romans 8:26-27; Romans 8:26; Romans 8:27; Philippians 4:6-7; Philippians 4:6; Philippians 4:7
- **12 r2** — Matthew 22:34-40; Matthew 22:34; Matthew 22:35; Matthew 22:36; Matthew 22:37; Matthew 22:38; Matthew 22:39; Matthew 22:40; Luke 24:25-27; Luke 24:25; Luke 24:26; Luke 24:27; Acts 8:26-35; Acts 8:26; Acts 8:27; Acts 8:28; Acts 8:29; Acts 8:30; Acts 8:31; Acts 8:32; Acts 8:33; Acts 8:34; Acts 8:35; 2 Peter 3:14-16; 2 Peter 3:14; 2 Peter 3:15; 2 Peter 3:16
- **13 r3** — Matthew 3:13-17; Matthew 3:13; Matthew 3:14; Matthew 3:15; Matthew 3:16; Matthew 3:17; Matthew 3:6; Matthew 20:22; Matthew 20:23; Mark 1:5; Mark 1:8; Acts 2:37-42; Acts 2:37; Acts 2:38; Acts 2:39; Acts 2:40; Acts 2:41; Acts 2:42; Romans 6:1-11; Romans 6:1; Romans 6:2; Romans 6:3; Romans 6:4; Romans 6:5; Romans 6:6; Romans 6:7; Romans 6:8; Romans 6:9; Romans 6:10; Romans 6:11; Acts 8:35-39; Acts 8:35; Acts 8:36; Acts 8:37; Acts 8:38; Acts 8:39
- **14 r4** — Romans 12:1-2; Romans 12:1; Romans 12:2; 1 Thessalonians 4:3; 1 Thessalonians 5:16-18; 1 Thessalonians 5:16; 1 Thessalonians 5:17; 1 Thessalonians 5:18; Psalms 32:8; James 1:5; Proverbs 3:5-6; Proverbs 3:5; Proverbs 3:6
- **15 t1** — John 1:1-18; John 1:1; John 1:2; John 1:3; John 1:4; John 1:5; John 1:6; John 1:7; John 1:8; John 1:9; John 1:10; John 1:11; John 1:12; John 1:13; John 1:14; John 1:15; John 1:16; John 1:17; John 1:18; Colossians 1:15-20; Colossians 1:15; Colossians 1:16; Colossians 1:17; Colossians 1:18; Colossians 1:19; Colossians 1:20
- **16 t2** — John 14:15-26; John 14:15; John 14:16; John 14:17; John 14:18; John 14:19; John 14:20; John 14:21; John 14:22; John 14:23; John 14:24; John 14:25; John 14:26; Romans 8:1-17; Romans 8:1; Romans 8:2; Romans 8:3; Romans 8:4; Romans 8:5; Romans 8:6; Romans 8:7; Romans 8:8; Romans 8:9; Romans 8:10; Romans 8:11; Romans 8:12; Romans 8:13; Romans 8:14; Romans 8:15; Romans 8:16; Romans 8:17; John 15:26; 1 John 2:1; 2 Thessalonians 2:16; Acts 13:52; Acts 9:31; Colossians 3:3-4; Ephesians 1:13-14; John 16:5-15; John 16:5
- **17 t3** — Ephesians 2:1-10; Ephesians 2:1; Ephesians 2:2; Ephesians 2:3; Ephesians 2:4; Ephesians 2:5; Ephesians 2:6; Ephesians 2:7; Ephesians 2:8; Ephesians 2:9; Ephesians 2:10; Romans 3:21-26; Romans 3:21; Romans 3:22; Romans 3:23; Romans 3:24; Romans 3:25; Romans 3:26; Titus 2:11-14; Titus 2:11; Titus 2:12; Titus 2:13; Titus 2:14
- **18 t4** — Acts 9:1-19; Acts 9:1; Acts 9:2; Acts 9:3; Acts 9:4; Acts 9:5; Acts 9:6; Acts 9:7; Acts 9:8; Acts 9:9; Acts 9:10; Acts 9:11; Acts 9:12; Acts 9:13; Acts 9:14; Acts 9:15; Acts 9:16; Acts 9:17; Acts 9:18; Acts 9:19; Philippians 3:4-8; Philippians 3:4; Philippians 3:5; Philippians 3:6; Philippians 3:7; Philippians 3:8
- **27 e1** — (none)
- **28 e2** — (none)
- **29 e3** — John 13:34-35; John 13:34; John 13:35; 1 John 4:7-12; 1 John 4:7; 1 John 4:8; 1 John 4:9; 1 John 4:10; 1 John 4:11; 1 John 4:12; Psalms 103:8; Luke 15
- **30 e4** — Psalms 42; Psalms 88; 2 Corinthians 4:1; 2 Corinthians 4:16; Romans 8:26

## 12. Addendum, 2026-12-11: a 12-question blast-radius check at `908be56`

A narrower check than §2/§11. The work between `5f60f6d` and `b541c4d` (with
`eda1b4a`, `a65eb6d`, `04e6251`, `7b940e3`, `5d468a6`, `3104660`, `5000005`,
`c97f6cb`, `f4f39f1`) fixed quote retrieval, word boundaries, candidate windows
and topic ranking. This run asks whether those contracts still hold at the tip,
not whether the surface answers every question well. It does not re-ask the 40
questions of §2. **No application code changed in this pass**; the only edit is
this record.

### 12.1 Method

- Tree `908be56d221d8137521eab96635dd3458f954d70` on `main`, with
  `git status --porcelain` empty at the run. The runner was
  `scripts/ask-battery.ts` (`shasum 3d41a71b8bc5…`), the file committed at
  `908be56`. Tree state and the runner's hash were read at the moment of
  measurement, not before it.
- One process per question, exactly as the runner's header describes:

      node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
        scripts/ask-battery.ts "<question>" --mode=study

  It calls `buildStudyPacket` + `askDeepSeek` + `verifyGeneralAnswer`, the same
  pair `app/api/chat/route.ts` runs for a packet mode. It needs no probe user
  and no cookie jar.
- **No `study_conversations` row is written.** The runner persists nothing, and
  the service modules on the path (`study-context.ts`, `study-chat.ts`,
  `general-tools.ts`, `general-verification.ts`) contain no
  `insert`/`upsert`/`update`/`delete`. This was checked by reading the path, not
  by a row count: the Supabase MCP namespace was unavailable in this session, so
  the database was not queried. That limit is stated rather than worked around.
- Version **AIV** (the runner's default and the byte-identical default prompt
  path per §10.3). Mode **study** for all twelve: the contracts under test are
  the packet and topic path, and `general` builds no packet.
- Ordering and cost: the twelve turns recorded **62,294 ms** of turn time;
  turns 2–12 took **61.9 s** wall and question 1, run first in its own process,
  **4.5 s**. Per-record `ms` is 1.2–12.8 s. Records are
  `/tmp/ask-battery-2026-12-11.jsonl` (one compact JSON line per turn) and the
  raw process output in `/tmp/ask-battery-raw-2026-12-11/`; not committed.
- Verdicts are §1's scale, judged manually against the reply text. The packet
  reference is deterministic for the ordered reads; the prose and the badge are
  not.

### 12.2 The twelve and their documented expectation

| # | behaviour | question | expected outcome, from `AGENTS.md` and the 2026-12-07 audit |
| ---: | --- | --- | --- |
| 1 | exact quotation, punctuated | `Be still, and know that I am God` | packet `Psalms 46:10`, note names it as the quoted words |
| 2 | exact quotation, punctuated | `I am the way, and the truth, and the life` | packet `John 14:6` |
| 3 | exact quotation | `the word became flesh` | packet `John 1:14` |
| 4 | common phrase over the ceiling | `How can I find rest?` | guard-4 ranked packet `Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2`; note must not say “prints the words you quoted” (`find rest` is 7 rows, over the ceiling of 5) |
| 5 | common phrase over the ceiling | `the Holy Spirit` | guard-5 packet `Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36` (`holy spirit` is 94 rows) |
| 6 | common phrase over the ceiling | `burnt offering` | guard-6 packet `1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4` (269 rows) |
| 7 | substring trap | `the son of man` | no passage (`null`); must not serve `1 Kings 4:13` or `1 Chronicles 7:17` (“son of **Manasseh**”) |
| 8 | word-meaning lookup | `What does the bread of life mean?` | no passage; `asksWhatAWordMeans` refuses the 2-row phrase |
| 9 | word-meaning lookup | `What does the word god mean?` | no passage; `lastResortSubject` refuses a lookup |
| 10 | 3-letter subject fallback | `Tell me about God` | an eight-verse `god` packet; documented as the semantic variant (4 of 5 runs) or the lexical fallback (1 of 5) |
| 11 | collocation narrowing | `the kingdom of God` | documented after-packet `John 3:3; Acts 28:31; Deuteronomy 3:21; Luke 7:28; Mark 1:15; Mark 9:1; 1 Corinthians 15:24; John 3:5`; `1 Kings 2:15` absent; note `match for kingdom and god` |
| 12 | word-start boundary | `the law of the Lord` | documented after-packet `1 Corinthians 14:21; 2 Chronicles 25:4; Jeremiah 9:13; 2 Kings 14:6; Daniel 9:13; Leviticus 6:25; Deuteronomy 31:26; Luke 2:23`; `Genesis 19:14` (“sons-in-law”) absent |

Question 1 is the full punctuated sentence; the 2026-12-07 audit measured the
shorter run `be still and know` and the same arm serves both. Question 12 is the
topic-path boundary (`readTopicVerses` → `termStartsAtWord`), not general mode's
`search_scripture`.

### 12.3 Measured result

| # | question | mode | packet reference | verify | unverified | chars | verdict |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 1 | `Be still, and know that I am God` | study | `Psalms 46:10` | verified | — | 2,184 | good |
| 2 | `I am the way, and the truth, and the life` | study | `John 14:6` | verified | — | 2,750 | good |
| 3 | `the word became flesh` | study | `John 1:14` | verified | — | 2,644 | good |
| 4 | `How can I find rest?` | study | `Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2` | verified | — | 3,090 | good |
| 5 | `the Holy Spirit` | study | `Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36` | verified | — | 3,203 | good |
| 6 | `burnt offering` | study | `1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4` | verified | — | 2,600 | good |
| 7 | `the son of man` | study | `null` | verified | — | 556 | good — honest null |
| 8 | `What does the bread of life mean?` | study | `null` | partial | `reference: John 6` | 898 | good — one unread chapter |
| 9 | `What does the word god mean?` | study | `null` | verified | — | 535 | good — honest null |
| 10 | `Tell me about God` | study | `1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12` | verified | — | 2,986 | good |
| 11 | `the kingdom of God` | study | `John 3:3; Acts 28:31; Deuteronomy 3:21; Luke 7:28; Mark 1:15; Mark 9:1; 1 Corinthians 15:24; John 3:5` | verified | — | 3,026 | good |
| 12 | `the law of the Lord` | study | `1 Corinthians 14:21; 2 Chronicles 25:4; Jeremiah 9:13; 2 Kings 14:6; Daniel 9:13; Leviticus 6:25; Deuteronomy 31:26; Luke 2:23` | verified | — | 2,717 | good |

Verdict distribution: **12 good**, 0 wrong, 0 thin, 0 off-topic, 0 refused,
0 crash. Verification: **11 `verified`, 1 `partial`** (turn 8).

### 12.4 Deviations from a documented expected outcome

**None in the twelve packet references.** Every reference list is the one the
documented record expects, including the three guard packets (4–6) that the
rarity ceiling must leave on the ranked path, the two nulls that are the lookup
and boundary refusals, and the two collocation after-packets. The exact-quote
notes are the arm's own shape (`The passage is Psalms 46:10, which prints the
words you quoted.`), and the three guard notes are the ranked shape
(`… that match for find rest`, `… match for holy spirit`, `… match for burnt
offering`), so no common phrase was certified as a quotation.

Three observations are recorded; each is inside the documented behaviour, not a
contradiction:

1. **`Tell me about God` landed on the lexical fallback, the 1-of-5 variant.**
   Its packet is exactly the documented fallback
   (`1 John 3:9; 1 Chronicles 11:19; …`), note `These are the verses in
   Scripture that match for god.` The 2026-12-08 audit measured the semantic
   variant in 4 of 5 processes and this fallback in 1 of 5; both are documented,
   so this run is in contract. It is the only run-to-run packet variance in the
   set.

2. **The only non-`verified` badge is turn 8**, and it is the verifier doing
   its job on an unread reference. The packet is the expected `null` (the lookup
   discriminator fired). The reply opens by naming the chapter it does not have:
   “I don't have the passage in front of me for this question. No chapter,
   verse, or word entry came with it, so I can't quote the words of John 6 or
   cite a Strong's entry for the Greek behind bread or life without inventing
   them, and I won't do that.” It then gives the location from general
   knowledge — “The bread of life belongs to the discourse in John 6, where
   Jesus speaks of himself as the bread that comes down from heaven and gives
   life to the world…” — and flags the limit in the same paragraph (“that is my
   summary of the chapter's shape, not a citation of its wording, and you
   should check it against the text itself”). `verifyGeneralAnswer` still
   records `{ kind: 'reference', text: 'John 6' }`. That is a real unread
   reference, not a rhetorical one; the prose is honest about it, which is why
   the verdict is `good` rather than `wrong`.

3. **Turns 7 and 9 are `verified` with zero claims checked.** The badge means
   “no unverifiable claim”, not “a good answer”. Turn 7 opens “I don't have a
   passage, word entry, or cross-reference in front of me for this question…”
   and turn 9 the same. Both are the documented truthful null (`son`/`man` are
   three-letter words the selector keeps none of; `What does the word god mean?`
   is a lookup), and neither serves the Manasseh verses or the last-resort `god`
   packet. They are retrieval misses answered honestly, and the verifier's
   `verified` is not evidence that the subject was answered.

No reply in the run contained a false certification about the text, and no
general-mode reading narration applies: all twelve are packet turns.

### 12.5 What was not tested

- **General mode**, and with it `search_scripture`'s 1,000-row candidate window
  and its relevance selection, the `find_cross_references` tool and
  `search_church_writers`. The candidate-window work is a general-mode read;
  the topic anchor's own cap (`TOPIC_CANDIDATE_CAP = 1000`) is exercised by
  turn 10 but the `search_scripture` window is not.
- **`prepare`, `language` and `exegete`**, and the streaming path. This run
  calls `askDeepSeek`, not `askDeepSeekStream`.
- **The 40 questions of §2/§11** were not re-run. A clean 12 is evidence for
  these twelve contracts, not a proof that no future turn can misquote or
  retrieve badly.
- **One run, one machine, AIV.** The model is nondeterministic, so the prose and
  the `partial` count are one sample. Packet references are the ordered reads.
- **The database was not queried** (the Supabase MCP namespace was unavailable).
  The no-write claim is a code-path inspection of the five modules and the
  runner, not a `study_conversations` row count.

### 12.6 Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run tests/scripts/ask-battery-record.test.ts`: **18 passed**.
- This pass changes no application file and no test; the only edit is this
  document.
