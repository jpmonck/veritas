import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const q = searchParams.get('q') || ''
    const domain = searchParams.get('domain') || ''
    const minFrequency = searchParams.get('minFrequency') || '0'
    const partOfSpeech = searchParams.get('partOfSpeech') || ''
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const supabase = createClient(supabaseUrl, supabaseKey)

    let query = supabase
      .from('greek_words')
      .select('*')

    // Text search (lemma, transliteration, definition)
    if (q) {
      query = query.or(`lemma.ilike.%${q}%,transliteration.ilike.%${q}%,definition.ilike.%${q}%,strongs_number.ilike.%${q}%`)
    }

    // Semantic domain filter
    if (domain) {
      query = query.contains('semantic_domain', [domain])
    }

    // Frequency filter
    if (minFrequency) {
      query = query.gte('frequency', parseInt(minFrequency))
    }

    // Part of speech filter
    if (partOfSpeech) {
      query = query.eq('part_of_speech', partOfSpeech)
    }

    // Order by frequency (most common first)
    query = query.order('frequency', { ascending: false })

    // Pagination
    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query

    if (error) {
      console.error('Error searching words:', error)
      return NextResponse.json(
        { error: 'Failed to search words', words: [] },
        { status: 500 }
      )
    }

    return NextResponse.json({
      words: data || [],
      count: data?.length || 0,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Words search API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', words: [] },
      { status: 500 }
    )
  }
}

