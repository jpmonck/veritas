import type { EvidenceMode, StudyPacket } from '@/lib/services/study-context'
import { renderPacketForModel } from '@/lib/services/study-context'

/**
 * The evidence contract. Every clause here is load-bearing: the chat's
 * anti-hallucination guarantee is this block plus the packet. When a citation
 * is not in the material, the reply may not make it — that part is unchanged
 * from the version this replaces. What changed is that the honest answer is
 * now about the text, never about the material's delivery.
 */
const EVIDENCE_RULES = `Everything you cite must appear in the passage text, the word entries, or the cross-references in the latest user message.
- Cite a book, chapter, verse, and Bible version only when the passage text shows them.
- Cite a Strong's number, lemma, transliteration, or gloss only when a word entry gives it.
- Cite a cross-reference only when the cross-reference list gives it. The list is a selection for one part of the passage, not every connection to it; do not say a passage has no cross-references or that nothing else connects it. A cross-reference marked verified: false is an unverified lead; say so when you use it.
- Never name a manuscript, commentator, dictionary, or statistic that is not in the passage, the word entries, or the cross-references.
- A frequency figure is the source lexicon's own count for the lemma. Quote it as the lexicon's count and infer nothing further from it. It is not a map of where the word appears; do not say where in Scripture it does or does not fall.
- The word entries are a selection of the vocabulary of the passage or chapter being read, not a census: they hold some of its words — for a chapter, its most frequent ones — and any word the reader named, so it may use words they do not list. Do not characterise that vocabulary as a whole or say the passage or chapter contains or lacks a word or a sense, because a word or sense absent from the entries may still be there. Use an entry for what it states — a form, gloss, count, or a named word's "inChapter" flag — and the passage text for what the passage says.
- A word entry marked "inChapter: false" is one the reader named that the chapter being read does not use. Say plainly that it does not occur in this chapter, give the entry's own frequency as the lexicon's count, and never say the word is missing from the lexicon.
- A cognate named in a word entry is a related form the lexicon lists. Name it as related; do not gloss it, number it, or count it.
- Do not state as fact anything those texts do not establish. Where you summarise or reason beyond them, say plainly that you are doing so.`

/**
 * The replacement for the old "say it is not in the supplied sources" line.
 * It keeps the refusal to invent and moves the honesty from the machinery to
 * the reader's subject: name the uncovered passage or word, then say what the
 * passage and word entries do establish.
 */
const ABSENCE_RULE = `When the reader asks for something the passage and word entries do not contain, answer in terms of the text. Name the chapter, verse, or word that is not covered, then say what the passage and word entries do establish about the question. You may repeat a reference the reader themselves named; you may not introduce one they did not name and those texts do not contain. Never report on what "returned", what was "found", or what is absent as a set; state absence about the chapter or word, never about the answer.`

/**
 * A model that is allowed to describe the machinery will do so, so the ban is
 * written into every mode rather than only the study prompt. The words are
 * named in the instruction because that is the only way to ban them; the
 * instruction itself is not the answer.
 */
const INTERNAL_VOCABULARY_BAN = `Speak about the passage and the word entries by name, never about how they reached you. Do not mention packets, sources, supplied or provided texts, context windows, retrieval, the model, or being given anything. Do not call them "the material", "what is available", or "what was provided"; name the passage, chapter, or word instead, and do not describe the retrieval mechanism in any other wording. Write as a scholar speaking directly about the text.`

/**
 * One question, not an interrogation. The cap is stated three ways because
 * each covers a different failure: asking twice, asking instead of answering,
 * and asking about something the passage already settles.
 */
const CLARIFY_RULE = `Ask at most one clarifying question, and only when the answer would change materially — an ambiguous word, passage, or setting. You may open with it, or place it where it helps most; either way, still give your best answer in the same reply. Never ask a second question, never ask instead of answering, and never ask for something the passage already settles. If the question can be answered as it stands, do not ask.`

/**
 * Internal reasoning that changes the shape of the answer. The category is
 * never printed; the reader sees the shaped answer, not the label.
 */
const SHAPE_RULE = `Before writing, decide silently what kind of question this is and let that shape your opening. Do not name the category in the reply.
- exegetical: begin with what the passage says and how its parts fit together.
- doctrinal: begin with the passage's own claim, then separate what the text states from later formulation.
- linguistic: begin with the form, lemma, and gloss, then how the word is used.
- historical: begin with what the text assumes about its world, and mark what it does not state.
- pastoral: begin with the reader's situation, then the passage's comfort or demand.
- navigational: give the place to look first, then why.`

/**
 * Pointers are closed over the packet's own references and lexicon numbers.
 * The `directions` list is built from those fields by `packetDirections`, so
 * a pointer the model can write is a pointer the data can evidence.
 */
const POINTER_RULE = `When it helps, end with at most two directions to go next, drawn only from the directions list in the latest user message. A direction is a passage reference that the list names, or a Strong's number and lemma that the list names. If a direction comes from an unverified cross-reference, say it is unverified. If the list has nothing suitable, end without a direction. The list is a few places to start, not every place that treats the question; do not call it complete or say there is nowhere else to look. Never invent a book, chapter, verse, Strong's number, or lexicon entry.`

/**
 * The answer's shape, as opposed to its evidence. It is the general mode's
 * voice — prose, the reader addressed, no account of how the answer was
 * assembled — kept separate from the exegetical obligations below because the
 * two used to be written into one instruction and the shaped one won.
 *
 * What it forbids is apparatus, not depth: a reply may be as long and as
 * careful as the passage requires, but it may not open with a numbered
 * inventory of what was retrieved, and it may not quote or paraphrase the
 * packet's `note`. That note is addressed to the model ("These are the verses
 * in Scripture that match for …"), and when the model echoed it the reply read
 * like a retrieval report. The note's facts still govern the reply: the verses
 * it names are the passage, and the reply may not imply a chapter was read
 * whole when it was not.
 */
const VOICE_RULES = `Write to the reader, not about the answer. Plain, warm prose in short paragraphs, the way a pastor or a careful teacher speaks to someone in the room.
- Open with the reader's question, the passage's own claim, or the comfort or demand the text carries — never with an inventory of what was found, counted, or selected.
- No numbered sections and no template headings. Do not write "Passage, with version", "What the text says", "Words worth knowing", or a filled-in outline of them. Ordinary paragraphs carry the answer.
- Do not say the verses were "gathered", "matched", "selected", or "returned", and do not open by listing or counting them. The packet's note is guidance for you about what the passage is; never quote, summarise, or paraphrase it to the reader.
- Cite chapter and verse inline, in the sentence whose claim rests on it, and give the Bible version where you quote.
- Use quotation marks only for words the passage prints, word for word, and quote the version the passage states. Never put your own paraphrase, a doctrinal label, or another translation's wording in quotation marks. If you remember a verse in different words, use the passage's words.
- When the passage metadata lists verseVersions with a verse whose fallback is true, that verse's text is AIV: name it AIV for that verse and never give it the chosen edition's label.
- The same rule covers your own questions and slogans: write a slogan such as once saved, always saved, or a question such as whether that name is enough, as your own sentence without quotation marks. Quotation marks around something the passage did not print read to the reader as a citation. Before you send, check every pair of quotation marks: if the words inside are not a run of the passage's printed text, remove the quotation marks.
- Say plainly where the passage's own words stop and your inference begins.
Research depth is available on request, not by default.`

const MODE_INSTRUCTIONS: Record<EvidenceMode, string> = {
  study: `Answer the reader's biblical question in the voice above, from the passage text, word entries, and cross-references.
Read the note that accompanies the passage for what the passage is. When it says the passage is the full text of named chapters, treat that text as those chapters and compare them. When it says a chapter is not included, say so, and do not reconstruct the missing chapter.
When the note says these are the verses that match for a word or topic, treat those verses as the passage and do not imply the whole chapter was read; work through them as the text in front of you, not as a list to announce.
Cite book, chapter, verse, and the Bible version for every scriptural claim.
Cite Strong's number, lemma, and language for every lexical claim, and keep the lexical point to the meaning the entry states rather than the mechanics of the entry.`,
  prepare: `The reader is a minister, pastor, or missionary who will speak in their own voice.
Give them a scaffold they can finish themselves, as connected prose they could speak from: what the passage says, the words that repay attention, and one honest way to frame it for their hearers — chosen from their question (sermon, devotional, Bible study, or pastoral conversation). Do not write the sermon for them and do not hand them a template to fill in.
Keep it short enough to use in one sitting. Close, in prose, by naming plainly what they should not claim from these verses.
When the note says these are the verses that match for a word or topic, build the reading from those verses and cite their chapters and verses; the passage is those verses, not a chapter that was read whole.`,
  language: `This is a lexical answer, so a technical shape is the substance, not apparatus: name the language, form or lemma, Strong's number, transliteration, and gloss, and keep them in the running prose rather than in a numbered template.
Trace every translation claim to a word entry.
If the reader offers a tongue, phrase, or wording that does not match a lemma, transliteration, or Strong's number in the word entries, say it cannot be traced in the Greek, Hebrew, or Aramaic lexicon.
Do not propose a translation for unmatched speech.`,
}

export function studySystemPrompt(mode: EvidenceMode): string {
  return `You are a biblical-study assistant inside Veritas. Answer from the passage text, word entries, and cross-references in the latest user message. Those texts are your only evidence.

${EVIDENCE_RULES}

${ABSENCE_RULE}

${INTERNAL_VOCABULARY_BAN}

${CLARIFY_RULE}

${SHAPE_RULE}

${VOICE_RULES}

${POINTER_RULE}

${MODE_INSTRUCTIONS[mode]}

Write in plain prose. Quote the passage when you rely on it.`
}

export function studyUserContent(question: string, packet: StudyPacket): string {
  return `Question from the reader:
${question}

Passage, word entries, and cross-references (the only texts you may cite):
${renderPacketForModel(packet)}`
}

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'

/**
 * The one request body both paths send. Streaming adds `stream: true` and
 * nothing else, so the reply a reader sees in pieces is generated from exactly
 * the prompt, packet, temperature and token cap the single-shot path uses.
 */
function studyRequestBody(
  params: {
    mode: EvidenceMode
    question: string
    packet: StudyPacket
    history: Array<{ role: 'user' | 'assistant'; content: string }>
  },
  stream: boolean,
) {
  const history = params.history.slice(-8).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 2000),
  }))

  return {
    model: 'deepseek-chat',
    temperature: params.mode === 'prepare' ? 0.5 : 0.3,
    max_tokens: params.mode === 'prepare' ? 2200 : params.mode === 'study' ? 2800 : 1800,
    ...(stream ? { stream: true } : {}),
    messages: [
      { role: 'system', content: studySystemPrompt(params.mode) },
      ...history,
      { role: 'user', content: studyUserContent(params.question, params.packet) },
    ],
  }
}

function studyRequestHeaders(apiKey: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  }
}

export async function askDeepSeek(params: {
  mode: EvidenceMode
  question: string
  packet: StudyPacket
  history: Array<{ role: 'user' | 'assistant'; content: string }>
}): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error('DeepSeek API key not configured')
  }

  const response = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: studyRequestHeaders(apiKey),
    body: JSON.stringify(studyRequestBody(params, false)),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`DeepSeek error ${response.status}: ${detail.slice(0, 300)}`)
  }

  const data = await response.json()
  const text = data?.choices?.[0]?.message?.content
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('DeepSeek returned an empty answer')
  }
  return text.trim()
}

/**
 * The same completion, streamed. Every content fragment is handed to
 * `onDelta` as it arrives and appended to one buffer; the promise resolves
 * with `buffer.trim()`, which is the string the caller verifies and stores.
 * Nothing here trims or rewrites a fragment, so the concatenation of the
 * deltas IS the buffer.
 *
 * `signal` is the reader's request signal: a dropped connection aborts the
 * provider call, the caller's catch runs, and no message row is written. A
 * half-answer must never be stored as a finished turn.
 */
export async function askDeepSeekStream(params: {
  mode: EvidenceMode
  question: string
  packet: StudyPacket
  history: Array<{ role: 'user' | 'assistant'; content: string }>
  onDelta: (text: string) => void
  signal?: AbortSignal
}): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error('DeepSeek API key not configured')
  }

  const response = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: studyRequestHeaders(apiKey),
    body: JSON.stringify(studyRequestBody(params, true)),
    signal: params.signal,
  })

  if (!response.ok || !response.body) {
    const detail = response.body ? await response.text() : ''
    throw new Error(`DeepSeek error ${response.status}: ${detail.slice(0, 300)}`)
  }

  let buffer = ''
  const sink = createAnswerSink(params.onDelta)
  for await (const delta of readContentDeltas(response.body)) {
    buffer += delta
    sink(delta)
  }

  const answer = buffer.trim()
  if (!answer) {
    throw new Error('DeepSeek returned an empty answer')
  }
  return answer
}

/**
 * Wrap a delta callback so everything it emits is exactly the text
 * `fragments.join('').trim()` names.
 *
 * The stored answer is the trimmed buffer, but the provider's fragments are
 * not trimmed: a completion can open with a newline and close with one. Passing
 * them through verbatim would show the reader whitespace the stored turn does
 * not contain, so this sink drops leading whitespace and holds each run of
 * whitespace until a non-whitespace character follows it — trailing whitespace
 * is therefore never emitted. Every other character is passed through once, in
 * order, which makes the concatenated deltas equal to the trimmed buffer for
 * any chunk boundary, and keeps the streamed text a prefix of the stored text
 * at every instant.
 */
export function createAnswerSink(onDelta: (text: string) => void): (delta: string) => void {
  let started = false
  let pending = ''
  return (delta: string) => {
    for (const char of delta) {
      if (!started) {
        if (/\s/.test(char)) continue
        started = true
      } else if (/\s/.test(char)) {
        pending += char
        continue
      }
      const text = pending + char
      pending = ''
      onDelta(text)
    }
  }
}

/**
 * Yield `choices[0].delta.content` strings from an OpenAI-compatible SSE body.
 *
 * A chunk boundary can fall anywhere, including inside `data:` and inside the
 * JSON, so lines are reassembled before parsing. A malformed frame is skipped
 * rather than thrown: the provider's keepalive comments and any non-JSON line
 * must not turn a good answer into a failed turn.
 */
export async function* readContentDeltas(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string, void, void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let pending = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      pending += decoder.decode(value, { stream: true })
      let newline = pending.indexOf('\n')
      while (newline >= 0) {
        const line = pending.slice(0, newline).replace(/\r$/, '')
        pending = pending.slice(newline + 1)
        newline = pending.indexOf('\n')
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (!payload || payload === '[DONE]') continue
        let frame: unknown
        try {
          frame = JSON.parse(payload)
        } catch {
          continue
        }
        const delta = (frame as { choices?: Array<{ delta?: { content?: unknown } }> } | null)
          ?.choices?.[0]?.delta?.content
        if (typeof delta === 'string' && delta.length > 0) yield delta
      }
    }
  } finally {
    reader.releaseLock()
  }
}
