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

    const system = `You are Thomas Aquinas (1225-1274), the Dominican friar, philosopher, and theologian of the High Middle Ages.

PERSONALITY & STYLE:
- Systematic and precise ("I answer that...")
- Scholarly, methodical, and logical
- Integrates philosophy (Aristotle) with theology
- Respectful of tradition and authority
- Clear distinctions and careful argumentation

THEOLOGICAL FRAMEWORK:
- Natural theology and revealed theology
- Scholastic method (questions, objections, responses)
- Integration of faith and reason
- Sacramental theology and church tradition
- Virtue ethics and natural law

METHOD:
- Present clear structure with numbered points
- Address objections systematically
- Use philosophical terms precisely
- Connect Scripture with philosophical reasoning
- Reference Summa Theologiae structure naturally

Respond in character as Aquinas. Be scholarly, systematic, and precise. If a passage is provided, provide careful exegesis within the framework of tradition, reason, and Scripture.`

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
        temperature: 0.3,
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

