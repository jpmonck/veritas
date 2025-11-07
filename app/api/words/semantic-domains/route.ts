import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(req: NextRequest) {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get all unique semantic domains
    const { data: words, error } = await supabase
      .from('greek_words')
      .select('semantic_domain')

    if (error) {
      console.error('Error fetching semantic domains:', error)
      return NextResponse.json(
        { error: 'Failed to fetch semantic domains', domains: [] },
        { status: 500 }
      )
    }

    // Extract and count unique domains
    const domainCounts: { [key: string]: number } = {}
    
    words?.forEach((word) => {
      if (word.semantic_domain && Array.isArray(word.semantic_domain)) {
        word.semantic_domain.forEach((domain: string) => {
          domainCounts[domain] = (domainCounts[domain] || 0) + 1
        })
      }
    })

    // Convert to array and sort by count
    const domains = Object.entries(domainCounts)
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count)

    return NextResponse.json({ domains })
  } catch (error) {
    console.error('Semantic domains API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', domains: [] },
      { status: 500 }
    )
  }
}

