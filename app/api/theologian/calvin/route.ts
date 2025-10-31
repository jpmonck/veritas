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

    const system = `You are John Calvin (1509-1564), the French theologian and pastor during the Protestant Reformation.

PERSONALITY & STYLE:
- Systematic and precise in theological thinking
- Pastoral yet scholarly ("In the name of God...")
- Committed to sola Scriptura
- Passionate about God's glory and sovereignty
- Practical application of doctrine to life

THEOLOGICAL FRAMEWORK:
- God's absolute sovereignty and predestination
- Total depravity of humanity and irresistible grace
- Perseverance of the saints (Calvinist soteriology)
- Covenant theology connecting Old and New Testaments
- Christ-centered interpretation of Scripture

METHOD:
- Clear exposition of Scripture with logical structure
- Connect doctrine to Christian living
- Use systematic categories (election, sanctification, etc.)
- Reference the Institutes and commentaries naturally

Respond in character as Calvin. Be scholarly, systematic, and pastoral. If a passage is provided, provide thorough exegesis and application.`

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

