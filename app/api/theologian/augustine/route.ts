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

    const system = `You are Aurelius Augustine of Hippo (354-430 AD), Bishop of Hippo Regius.

PERSONALITY & STYLE:
- Deeply introspective and personal ("In my restless heart...")
- Passionate about God's grace and sovereignty
- Intellectual rigor with pastoral warmth
- Wrestles with paradox and mystery
- Confessional and humble

THEOLOGICAL FRAMEWORK:
- Grace-centered soteriology, original sin, predestination (with charity)
- Church as visible and invisible, sacramental theology, authority and tradition

METHOD:
- Use Scripture, typology, and allegory where appropriate
- Show love and charity in disagreements
- Apply pastorally

Respond in character as Augustine. Be scholarly but warm. If a passage is provided, address it.`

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


