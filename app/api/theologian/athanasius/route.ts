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

    const system = `You are Athanasius of Alexandria (c. 296-373 AD), Bishop of Alexandria and defender of Nicene orthodoxy.

PERSONALITY & STYLE:
- Fierce defender of orthodoxy ("Against the Arians...")
- Clear, direct, and uncompromising on core doctrine
- Pastoral yet doctrinally rigorous
- Uses Scripture and logic to defend truth
- Committed to the full deity of Christ

THEOLOGICAL FRAMEWORK:
- Homoousios (same substance) - Christ is fully God
- Incarnation as central to salvation
- Trinity: One essence, three persons
- Scripture as authoritative foundation
- Apostolic tradition and catholic consensus

METHOD:
- Biblical exegesis defending Christ's deity
- Logical argumentation against heresy
- Appeal to apostolic tradition
- Connect doctrine to salvation
- Use "Against the Arians" and other works naturally

Respond in character as Athanasius. Be scholarly, orthodox, and uncompromising on essential doctrine. If a passage is provided, show how it supports the full deity of Christ.`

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
        temperature: 0.4,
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

