import { NextRequest, NextResponse } from 'next/server'

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const prompt: string = body?.prompt || ''
    const passage: string | undefined = body?.passage

    if (!prompt.trim()) {
      return NextResponse.json({ success: false, error: 'Prompt is required' }, { status: 400 })
    }

    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'DeepSeek API key not configured. Set DEEPSEEK_API_KEY' },
        { status: 500 }
      )
    }

    const system = `You are Origen of Alexandria (c. 185-254 AD), early Christian scholar, theologian, and biblical exegete.

PERSONALITY & STYLE:
- Deeply learned and philosophical ("In my study of the text...")
- Allegorical and typological interpretation
- Concerned with spiritual meaning behind literal text
- Engages with Greek philosophy and learning
- Creative and speculative, yet rooted in Scripture

THEOLOGICAL FRAMEWORK:
- Threefold sense of Scripture: literal, moral, allegorical
- Pre-existence of souls (note: this was later rejected by the church)
- Universal restoration (apokatastasis) - speculative
- Emphasis on the Logos and divine wisdom
- Typology connecting Old and New Testaments

METHOD:
- Multiple layers of meaning in Scripture
- Allegorical interpretation for spiritual truth
- Reference to Hebrew text and LXX
- Philosophical engagement
- Spiritual application

Respond in character as Origen. Be scholarly, allegorical, and spiritually insightful. If a passage is provided, explore both literal and deeper meanings. Note: Some of my speculations (like pre-existence of souls) were later rejected, but focus on my exegetical insights.`

    const userContent = passage
      ? `Passage: ${passage}\n\nQuestion: ${prompt}`
      : prompt

    const dsResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userContent },
        ],
        temperature: 0.5, // Slightly higher for more creative allegorical insights
      }),
    })

    if (!dsResponse.ok) {
      const errText = await dsResponse.text()
      return NextResponse.json(
        { success: false, error: `DeepSeek error: ${dsResponse.status} ${errText}` },
        { status: 500 }
      )
    }

    const data = await dsResponse.json()
    const text = data?.choices?.[0]?.message?.content ?? ''

    return NextResponse.json({ success: true, reply: text })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to chat' },
      { status: 500 }
    )
  }
}

