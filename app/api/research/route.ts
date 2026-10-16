import { NextRequest, NextResponse } from 'next/server'
import '@/agents/theologians'
import '@/lib/agents/orchestrator'
import { mastra } from '@/agents'
import { SearchQuerySchema } from '@/lib/schemas/theological'
import { extractVerseFromQuery, formatVerseForApi } from '@/lib/utils/verse-parser'
import { BibleDataService } from '@/lib/services/bible-data-service'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const validatedQuery = SearchQuerySchema.parse({
      query: body.query,
      filters: body.filters,
    })

    const verseRef = extractVerseFromQuery(validatedQuery.query)

    const agent = mastra.getAgent('research-orchestrator')
    if (!agent) {
      return NextResponse.json(
        {
          success: false,
          error: 'Research orchestrator agent is not available.',
        },
        { status: 503 },
      )
    }

    const bibleService = new BibleDataService()
    let verseContext: { reference: string; text: string; version: string } | null = null
    if (verseRef) {
      try {
        // Use formatVerseForApi to properly format chapter ranges for Bible APIs
        const apiFormattedRef = formatVerseForApi(verseRef)
        const verse = await bibleService.getVerse(apiFormattedRef, 'ESV')
        if (verse) {
          verseContext = { reference: verseRef.formatted, text: verse.text, version: verse.version }
        }
      } catch (error) {
        console.warn('Research orchestrator: failed to fetch verse context', error)
      }
    }

    const queryLower = validatedQuery.query.toLowerCase().trim()
    const isConceptQuery =
      !verseRef &&
      (queryLower.includes('what is') ||
        queryLower.includes('what are') ||
        queryLower.includes('explain') ||
        queryLower.includes('tell me about') ||
        queryLower.includes('meaning of') ||
        queryLower.includes('what does') ||
        queryLower.includes('how does') ||
        queryLower.includes('why is') ||
        queryLower.includes('define') ||
        queryLower.includes('definition') ||
        /^(grace|salvation|covenant|faith|love|redemption|holiness|justice|mercy|repentance|forgiveness|worship|prayer|sin|righteousness|sanctification|glorification|election|predestination|atonement|justification|reconciliation|adoption|regeneration|conversion|testament|law|gospel|kingdom|church|baptism|communion|eucharist|trinity|incarnation|resurrection|ascension|pentecost|eschatology|heaven|hell|judgment|millennium|rapture|tribulation|antichrist|armageddon|logos|christ|messiah|savior|prophet|priest|king|lord|god|father|son|spirit|holy|blessing|curse|sinner|saint|disciple|apostle|gospel|doctrine|theology|eschatology)$/i.test(
          queryLower,
        ) ||
        /\b(second coming|kingdom of god|kingdom of heaven|new covenant|old testament|new testament|holy spirit|jesus christ|christ jesus|son of god|son of man|word of god|body of christ|blood of christ|resurrection of christ|second coming of christ|day of the lord|day of judgment|last day|last days|end times)\b/i.test(
          queryLower,
        ))

    const systemPrompt = isConceptQuery
      ? 'You are a theological research assistant. The user is asking about a theological concept or theme. Provide a comprehensive explanation that traces how this concept appears across Scripture, its biblical foundations, and key passages that illustrate it. Be scholarly, concise, and respectful of different traditions.'
      : 'You are a theological research assistant. Provide scholarly yet concise insights rooted in Scripture, drawing on lexical, historical, and systematic perspectives. Use verse context when available.'

    const userContent = verseContext
      ? `${validatedQuery.query}\n\nVerse Context (${verseContext.reference} - ${verseContext.version}):\n${verseContext.text}`
      : validatedQuery.query

    const response = await agent.generate({
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: userContent,
        },
      ],
      context: {
        filters: validatedQuery.filters,
        detectedVerse: verseRef?.formatted,
      },
    })

    return NextResponse.json({
      success: true,
      response: response.text,
      query: validatedQuery.query,
      verseReference: verseRef,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Research API error:', error)

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request',
          details: error.message,
        },
        { status: 400 },
      )
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? `Failed to process research query: ${error.message}`
            : 'Failed to process research query',
      },
      { status: 500 },
    )
  }
}
