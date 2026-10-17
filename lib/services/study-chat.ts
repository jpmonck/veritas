import type { StudyMode, StudyPacket } from '@/lib/services/study-context'
import { renderPacketForModel } from '@/lib/services/study-context'

const MODE_INSTRUCTIONS: Record<StudyMode, string> = {
  study: `Answer the question from the supplied passage, lexicon rows, and cross-references.
Read the note. When it says the passage is the text of named chapters, treat that text as those chapters and compare them. When it says a chapter could not be loaded or was left out, say that, and do not reconstruct the missing chapter.
When the note says the passage is the verses that matched a search, use those verses as the search result.
Cite book, chapter, verse, and the Bible version for every scriptural claim.
Cite Strong's number, lemma, and language for every lexical claim.
If the packet does not contain a fact, say it is not in the supplied sources.
Do not invent citations, manuscripts, or lexicon rows.`,
  prepare: `The reader is a minister, pastor, or missionary who will speak in their own voice.
Produce a scaffold they can finish, not a manuscript they should preach as if it were theirs.
Use these sections:
1. Passage, with version
2. What the text says, only from the supplied passage
3. Words worth knowing, only from the supplied lexicon rows
4. A frame they can use (sermon, devotional, Bible study, or pastoral conversation — choose from their question)
5. What they should not claim
Keep it short enough to use in one sitting.`,
  language: `Trace every translation claim to a lexicon row in the packet.
For each traced word give: language, form or lemma, Strong's number, transliteration, and gloss.
If the user offers a tongue, phrase, or wording that does not match a stored lemma, transliteration, or Strong's number, say it cannot be traced in the Greek, Hebrew, or Aramaic lexicon.
Do not propose a translation for unmatched speech.`,
}

export function studySystemPrompt(mode: StudyMode): string {
  return `You are answering inside Veritas, using only the sources attached to the latest user message.
Those sources come from the user's chosen Bible version and from the Greek, Hebrew, and Aramaic lexicon stored for this app.

${MODE_INSTRUCTIONS[mode]}

Write in plain prose. Quote the supplied text when you rely on it.`
}

export function studyUserContent(question: string, packet: StudyPacket): string {
  return `${question}

SUPPLIED SOURCES (use these; do not cite anything absent from them):
${renderPacketForModel(packet)}`
}

export async function askDeepSeek(params: {
  mode: StudyMode
  question: string
  packet: StudyPacket
  history: Array<{ role: 'user' | 'assistant'; content: string }>
}): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error('DeepSeek API key not configured')
  }

  const history = params.history.slice(-8).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 2000),
  }))

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      temperature: params.mode === 'prepare' ? 0.5 : 0.3,
      max_tokens: params.mode === 'prepare' ? 2200 : params.mode === 'study' ? 2800 : 1800,
      messages: [
        { role: 'system', content: studySystemPrompt(params.mode) },
        ...history,
        { role: 'user', content: studyUserContent(params.question, params.packet) },
      ],
    }),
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
