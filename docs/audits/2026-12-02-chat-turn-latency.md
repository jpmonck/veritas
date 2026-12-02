# Where a chat turn goes, 2026-12-02

Measured on `d6f9077` (the per-chapter breadth cap, item 1 of this session), so
the numbers describe the tree that will ship. The measurement is read-only:
the `CHAT_TIMING` marks below were added behind an env flag, run, and removed
with `git checkout`; the final tree is `d6f9077` plus this document.

## 1. Method

- Local `npm run dev` on this machine, one server per batch, with
  `CHAT_TIMING=1`. One `POST /api/chat` per question through
  `scripts/tmp/chat-probe.mjs` (fresh conversation, `conversationId: null`),
  one question per process in the sense that each probe is its own HTTP turn;
  the server process is shared.
- Five questions per mode (`study`, `prepare`, `general`). One warm-up call per
  mode was discarded; the first request to a route pays Next.js compilation in
  dev and would not be a turn measurement. The `general` warm-up was the same
  string as one measured question, so five measured `general` turns remain.
- Stages are `performance.now()` marks, cumulative at the point named:
  `auth` (end of `requireUser`), `conversation` (after the conversation is
  selected or created), `packet` (after `buildStudyPacket`), `model` (after
  `askDeepSeek`/`askGeneral`), `verify` (after `verifyGeneralAnswer`),
  `save` (after the two message rows are inserted), `update` (after the
  conversation row is stamped), `interpret`/`serialize` (after
  `interpretStudyPacket` and `NextResponse.json`). The table reports deltas.
  For `general`, `verify` is inside `askGeneral`, so it is part of `model`.
- Retry with: `CHAT_TIMING=1 npm run dev`, then one probe per line below;
  the model lines print `usage`, the route line prints `marks` and `total`.
- Model: the request body asks for `deepseek-chat`; the API reports
  **`deepseek-flash`** in `data.model`. **Streaming is not in use**
  (`stream: false` in every call). Study and prepare make exactly **one** model
  call; general makes **two to four** (retrieval rounds plus a final answer).

## 2. The wall clock, per turn (ms)

### study

| question | total | auth | conv | packet | model | verify | save | update | ser | prompt tok | completion tok | model ms | cached tok | calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| How should I pray? | 6,305 | 58 | 70 | 1,024 | 4,957 | 3 | 146 | 45 | 2 | 7,192 | 654 | 4,956 | 7,040 | 1 |
| What happens when I die? | 7,091 | 47 | 41 | 1,089 | 5,700 | 2 | 169 | 42 | 1 | 7,093 | 727 | 5,699 | 1,408 | 1 |
| Can I lose my salvation? | 6,738 | 63 | 50 | 2,122 | 4,291 | 3 | 145 | 62 | 1 | 7,170 | 555 | 4,291 | 7,036 | 1 |
| Why does God allow suffering…? | 6,709 | 46 | 55 | 1,068 | 5,360 | 2 | 127 | 51 | 0 | 7,187 | 706 | 5,359 | 1,408 | 1 |
| What does John 1:14 say…? | 5,864 | 58 | 44 | 1,083 | 4,486 | 1 | 143 | 48 | 1 | 5,908 | 628 | 4,485 | 1,408 | 1 |

Median total **6,709 ms**; median model **4,957 ms** (74 % of the turn).

### prepare

| question | total | auth | conv | packet | model | verify | save | update | ser | prompt tok | completion tok | model ms | cached tok | calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| How should I pray? | 7,876 | 70 | 46 | 970 | 6,566 | 1 | 156 | 66 | 1 | 7,176 | 915 | 6,566 | 1,536 | 1 |
| What happens when I die? | 7,463 | 49 | 41 | 975 | 6,214 | 1 | 131 | 51 | 1 | 7,077 | 801 | 6,213 | 6,912 | 1 |
| Can I lose my salvation? | 9,318 | 60 | 51 | 2,120 | 6,833 | 4 | 171 | 77 | 2 | 7,154 | 837 | 6,833 | 6,912 | 1 |
| Why does God allow suffering…? | 8,877 | 51 | 79 | 1,131 | 7,311 | 4 | 182 | 118 | 1 | 7,171 | 961 | 7,311 | 1,408 | 1 |
| What does John 1:14 say…? | 10,251 | 75 | 47 | 1,138 | 8,741 | 1 | 188 | 60 | 1 | 5,892 | 689 | 8,742 | 1,408 | 1 |

Median total **8,877 ms**; median model **6,833 ms** (77 % of the turn).

### general

`prompt tok` and `completion tok` are sums over the turn's calls; each call
re-sends the accumulated conversation, so they are billable tokens, not one
distinct context.

| question | total | auth | conv | model | save | update | ser | prompt tok | completion tok | model ms | calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Tell me about Jesus | 8,516 | 73 | 69 | 8,098 | 202 | 74 | 0 | 3,168 | 619 | 6,730 | 2 |
| What does the Bible say about money? | 11,924 | 71 | 64 | 11,549 | 165 | 75 | 0 | 6,396 | 795 | 10,532 | 4 |
| How should I pray? | 7,568 | 81 | 65 | 7,167 | 143 | 112 | 0 | 3,090 | 517 | 5,723 | 2 |
| What happens when I die? | 10,854 | 56 | 54 | 10,522 | 167 | 55 | 0 | 10,793 | 864 | 8,702 | 4 |
| Can I lose my salvation? | 11,673 | 89 | 54 | 11,283 | 182 | 65 | 0 | 8,180 | 946 | 8,560 | 4 |

Median total **10,854 ms**. The `model` stage is 95–97 % of a general turn, but
the model calls themselves are only 5,723–10,532 ms of it: **1,017–2,723 ms is
tool execution, evidence assembly and verification between the calls**. That
gap is the only large non-model block in general mode.

## 3. The packet, inside `buildStudyPacket`

Standalone packet builds, one question per process, `CHAT_TIMING=1`, same tree.
`topic` is `loadTopicPassage`; `lexicon` and `cross` are the two reads after it.
They run in sequence and each depends on the topic passage, not on each other.

| question | topic | lexicon | cross | packet total |
| --- | ---: | ---: | ---: | ---: |
| How should I pray? | 960 | 333 | 70 | 1,363 |
| What happens when I die? | 662 | 415 | 74 | 1,151 |
| Can I lose my salvation? | 1,872 | 341 | 77 | 2,290 |
| Why does God allow suffering…? | 892 | 344 | 81 | 1,317 |
| What does John 1:14 say…? | — | 0 | 78 | 1,378 |

The John 1:14 row is the specific-verse branch: it has no topic read, and the
~1,300 ms not shown is `bible.getVerse` followed by
`bible.getOriginalLanguageData` — two independent reads awaited in sequence.

## 4. What the measurements say

1. **The completion is the turn.** Across the ten packet turns, 555–961
   completion tokens take 4,291–8,742 ms, which is **7.1–8.2 ms per
   completion token** (one prepare outlier at 12.7). The 5,892–7,192 prompt
   tokens are mostly cache hits (1,408–7,040 cached); prompt size is not what
   moves the wall clock. Any length change is paid at roughly 7–8 ms/token.
2. **No hidden second model call.** Study and prepare make one call; the
   "next directions" chips are `packetDirections`, computed locally from the
   packet. General's extra calls are its retrieval loop, not a parallel
   suggestion call.
3. **Verification is not a stage.** `verifyGeneralAnswer` is 1–4 ms and
   contains no `await`, `fetch` or Supabase client: it is the regex check, run
   after the answer because it checks the answer. It cannot start earlier.
4. **The packet is mostly the topic read.** In study/prepare it is 11–32 % of
   the turn; `loadTopicPassage` is 57–82 % of the packet, the lexicon read
   15–36 %, cross-references 3–7 %. `Can I lose my salvation?` is the expensive
   packet (2.1–2.3 s) because its promise arm is a 1,000-row read.
5. **Cross-references are fetched serially for the chips and are also put in
   the model prompt** (`renderPacketForModel` includes them, with the
   unverified-lead policy). In these ten turns the replies cited none of the
   six cross-reference rows; the rows still drive `interpretStudyPacket`'s
   chips. They cost 70–81 ms of packet and a small prompt slice, not a stage
   of their own.
6. **Post-model persistence is 2–3.5 %.** Inserting the two message rows is
   127–202 ms; stamping the conversation is 42–118 ms; serialisation is 0–2 ms.
   The insert and the update are independent and currently serial.
7. **Auth and conversation setup are ~1.2–2.2 % combined.** `auth` is a
   Supabase `getUser` round trip (46–89 ms); the conversation select/insert is
   41–79 ms and runs before the packet even though the packet does not need it.

## 5. Ranked opportunities (measurement only; nothing implemented)

Estimates are for this machine and this tree. "Risk" means risk to behaviour,
not implementation effort.

| # | Opportunity | Applies to | Estimate | Risk |
| ---: | --- | --- | --- | --- |
| 1 | **Stream the final answer** (SSE) instead of one non-streaming completion. Total wall time is unchanged, but the reader sees the first token in ~0.3–1 s instead of after 4.3–8.7 s. | all modes | perceived latency −4 to −8 s; total 0 | medium-high: route becomes a stream, the client must render partial text, and verification/storage need the completed text |
| 2 | **Run general tool calls in a round concurrently.** The `for` loop awaits each accepted call in turn; 1.0–2.7 s per turn is spent outside the model calls. | general | −0.5 to −1.5 s when a round calls 2–3 tools | medium: evidence ordering, the 26,000-char cap and the per-round timeout are currently evaluated in call order |
| 3 | **Shorten the reply** (lower `max_tokens` and/or ask for less in the mode instruction). At 7–8 ms/token, 100 fewer completion tokens is ~0.75 s. Caps are 2,800/2,200/1,800 but the measured replies are 555–961 tokens, so only a deliberate length change bites. | all modes | −0.5 to −1.5 s | medium: truncation and voice/quality regressions; needs a packet-quality pass, not just a cap |
| 4 | **Overlap the two specific-verse reads** (`getVerse` and `getOriginalLanguageData`). They are independent and currently serial. | reference questions | −0.4 to −0.9 s of a 1.3 s packet | low: both are reads of the same reference; merge after both settle |
| 5 | **Overlap the lexicon and cross-reference reads** in `buildStudyPacket`. Both depend on the chosen passage, not on each other. | topic/chapter packets | −70 to −80 ms | low |
| 6 | **Start the conversation insert with the packet build**, not before it. The packet does not use the conversation id; the catch block already deletes a conversation created for a failed turn. | all modes | −40 to −80 ms | low |
| 7 | **Insert messages and stamp the conversation concurrently**, or return before the stamp. The response needs the inserted rows; it does not need the stamp. | all modes | −45 to −120 ms | low: the stamp only orders the conversation list |
| 8 | **Lower the promise-arm candidate cap** (1,000 rows). `Can I lose my salvation?` spends 1.9 s in the topic read and 2.1–2.3 s in the packet. | assurance questions | −0.3 to −0.8 s | high: changes which promises survive the rank, i.e. the packet the last two passes tuned |
| 9 | **Verify the JWT locally** instead of `supabase.auth.getUser()`. | all modes | −45 to −90 ms | medium: auth semantics, revocation and clock skew; not worth the risk for the size |
| 10 | **Drop `crossReferences` from the model prompt** and keep them for the chips. | packet modes | ~200–400 prompt tokens; <50 ms | medium: the model loses leads it occasionally cites, and the policy block is part of the current voice |

Items 1–3 are the only ones that can move a turn by a second or more. Item 2 is
the largest *true* serialisation in the measured tree; item 1 changes when the
reader sees the answer rather than when the turn ends. Items 4–7 are safe small
wins (0.1–0.9 s in total if all are taken), and item 8 conflicts with the packet
work already accepted. Items 9–10 are recorded, not recommended.

## 6. Gates

No application code changed for this item; the instrumented working tree was
reverted to `d6f9077`. `npx tsc --noEmit` is clean on the final tree. The item-1
run on the same tree reported `npx vitest run` **4,354 passed in 279 files**
(baseline 4,352), `npm run lint` **61 errors / 257 warnings**, and
`npx vitest run tests/seo/` **122 passed**; item 2 adds only this document.

## 7. Dated addendum, 2026-12-02 — what the ranked list bought once built

The ranked list in §5 was an estimate on `d6f9077`. Items 1, 2 and 4 were
built (`6e6eed8`+`3050158`, `6f9b5c1`, `c16d1b9`); items 3 and 5–10 were not.

### Item 1 — stream the answer (`6e6eed8`+`3050158`)

The contract is structural, not checked after the fact: every provider fragment
goes into one buffer, the visible text is emitted through `createAnswerSink` so
it matches the stored `buffer.trim()` for any chunk boundary, and that same
string is what `verifyGeneralAnswer` checks and what is inserted. Measured on
nine live turns, the concatenated deltas, the stored assistant content and an
independent re-verification of the stored content agree in every one. A
disconnect writes **zero rows**: the reader's abort reaches the provider call
and the catch runs, so a stored row always means a finished, verified turn.

TTFT, median of 3, warm-up discarded, same machine:

| mode | non-streamed total (audit §2 median) | TTFT, streamed | first text vs answer wait |
| --- | ---: | ---: | ---: |
| study | 6.71 s | 2.08 s | −4.63 s |
| prepare | 8.88 s | 2.52 s | −6.36 s |
| general | 10.85 s | 5.42 s | −5.43 s |

The §5 estimate of 0.3–1 s to first token was optimistic: the provider's first
chunk is itself 2.08–5.42 s away on this machine. The gain is real but smaller
than estimated. **The streamed total is not claimed faster than the non-streamed
total** — the turn still takes as long (or slightly longer); what changes is
when the reader first sees the answer. General mode streams only the final
answer after its tool rounds, so its TTFT includes the retrieval loop.

### Item 2 — run a round's tool calls together (`6f9b5c1`)

The tools a round asks for do not consume each other's results, so the round
now launches them through `Promise.all` and appends the settled outcomes in the
model's own order. The tool messages and the evidence list are identical to the
serial loop's, and the per-call 6 s timeout and the shared deadline are per call
as before. Measured in live turns: the round's tool time fell from **3.2 s to
129–442 ms**; the standalone warm median is **766 → 231 ms** (cold client setup
**2.92 → 1.34 s**). The loop itself stays serial: round N+1's calls depend on
round N's results.

### Item 4 — overlap the specific-verse reads (`c16d1b9`)

`getVerse` and `getOriginalLanguageData` take the same reference and neither
consumes the other's result, so they now start together and are awaited as one
pair. The verse and word ceilings are unchanged. Five packets (John 1:14,
Romans 8:1, Psalm 23:1, Genesis 1:1, Matthew 5:3) are byte-identical to
`5e28edc` by SHA-256. Warm saving **33–315 ms**; cold John 1:14 **4,025 → 759
ms**; the whole packet's median **1,165 → 1,019 ms**. The audit's 0.4–0.9 s
projection assumed both reads were slow on every request; the real packet path
also reads cross-references and a lexicon slice, so the saving is bounded by
the shorter of the two reads.

### Not built

- **Item 3, lower `max_tokens`:** not taken; completion length is unchanged,
  because the measured replies (555–961 tokens) sit well below the caps and a
  real length change would need a packet-quality pass.
- **Items 5–7, the small safe wins:** overlapping the lexicon and
  cross-reference reads, starting the conversation insert with the packet, and
  inserting messages and stamping the conversation concurrently are still
  unbuilt; they remain low risk and worth 0.1–0.9 s in total.
- **Item 8, lower the promise-arm cap:** conflicts with the packet work
  already accepted.
- **Items 9–10, local JWT verification and dropping cross-references from the
  prompt:** recorded, not recommended.

### Gates at this addendum

`npx tsc --noEmit` is clean. `npx vitest run` passes **4,390** tests in **285**
files; `npm run lint` reports **61 errors / 257 warnings**, and
`npx vitest run tests/seo/` passes **126**.
