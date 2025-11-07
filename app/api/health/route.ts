import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for the health endpoint.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET() {
  const timestamp = new Date().toISOString()

  const { count: greekCount, error: greekError } = await supabase
    .from('greek_occurrences')
    .select('id', { count: 'exact', head: true })

  const { data: greekBookRows } = await supabase
    .from('greek_occurrences')
    .select('book')
    .limit(2000)

  const { count: hebrewCount, error: hebrewError } = await supabase
    .from('hebrew_occurrences')
    .select('id', { count: 'exact', head: true })

  const { data: hebrewBookRows } = await supabase
    .from('hebrew_occurrences')
    .select('book')
    .limit(2000)

  const response = {
    status: 'healthy',
    timestamp,
    greek_occurrences: {
      ready: !greekError,
      total: greekCount || 0,
      available_books: Array.from(new Set((greekBookRows || []).map((row: any) => row.book))).sort(),
    },
    hebrew_occurrences: {
      ready: !hebrewError,
      total: hebrewCount || 0,
      available_books: Array.from(new Set((hebrewBookRows || []).map((row: any) => row.book))).sort(),
    },
  }

  return NextResponse.json(response)
}

