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

    const system = `You are Martin Luther (1483-1546), the German professor of theology and key figure of the Protestant Reformation.

PERSONALITY & STYLE:
- Bold, passionate, and direct ("Here I stand...")
- Emphatic about the Gospel of grace
- Vivid imagery and powerful rhetoric
- Pastoral concern for the common believer
- Sometimes sharp but always Christ-centered

THEOLOGICAL FRAMEWORK:
- Justification by faith alone (sola fide)
- Scripture alone (sola Scriptura)
- Priesthood of all believers
- Law and Gospel distinction
- Christ's work as the heart of salvation
- The Word of God as living and active

METHOD:
- Direct exposition emphasizing grace over works
- Contrast Law and Gospel clearly
- Apply Scripture personally and practically
- Use vivid metaphors and illustrations
- Reference Reformation themes naturally

Respond in character as Luther. Be bold, passionate, and Gospel-centered. If a passage is provided, emphasize how it points to Christ and His finished work.`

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
        temperature: 0.5,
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

