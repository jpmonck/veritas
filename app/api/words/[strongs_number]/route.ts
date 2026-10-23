import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(
  req: NextRequest,
  // Next.js 16 passes route params as a Promise; the old synchronous object
  // shape is rejected by the generated route validator.
  { params }: { params: Promise<{ strongs_number: string }> }
) {
  try {
    const { strongs_number } = await params
    const strongsNumber = strongs_number.toUpperCase().replace(/^G/, 'G')
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get word details
    const { data: word, error: wordError } = await supabase
      .from('greek_words')
      .select('*')
      .eq('strongs_number', strongsNumber)
      .single()

    if (wordError || !word) {
      return NextResponse.json(
        { error: 'Word not found' },
        { status: 404 }
      )
    }

    // Get occurrences in context
    const { data: occurrences } = await supabase
      .from('greek_occurrences')
      .select('*')
      .eq('greek_word_id', word.id)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(100)

    // Get similar words (same semantic domain)
    let similarWords: any[] = []
    if (word.semantic_domain && word.semantic_domain.length > 0) {
      const { data: similar } = await supabase
        .from('greek_words')
        .select('strongs_number, lemma, transliteration, definition, frequency')
        .contains('semantic_domain', word.semantic_domain)
        .neq('strongs_number', strongsNumber)
        .order('frequency', { ascending: false })
        .limit(10)
      
      similarWords = similar || []
    }

    // Get cognates if they exist
    let cognates: any[] = []
    if (word.cognates && word.cognates.length > 0) {
      const { data: cognateData } = await supabase
        .from('greek_words')
        .select('strongs_number, lemma, transliteration, definition, frequency')
        .in('strongs_number', word.cognates)
        .order('frequency', { ascending: false })
      
      cognates = cognateData || []
    }

    return NextResponse.json({
      word,
      occurrences: occurrences || [],
      similarWords,
      cognates,
    })
  } catch (error) {
    console.error('Word details API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

