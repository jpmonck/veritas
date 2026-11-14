import { NextRequest, NextResponse } from 'next/server'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  isWordStudyExportFormat,
  wordStudyExportContent,
  wordStudyExportFilename,
  type WordStudyExportFormat,
} from '@/lib/word-study/export'
import { listWordStudyEntries } from '@/lib/word-study/service'
import { resolveWordStudySession } from '@/lib/word-study/session'
import { isWordStudySort, type WordStudySort } from '@/lib/word-study/sort'

export const dynamic = 'force-dynamic'

/**
 * Download the caller's own words, notes and timestamps.
 *
 * The query runs through the user's cookie-scoped client, so RLS returns only
 * their rows even though the file is assembled on the server. Markdown is the
 * default because it is readable in any editor; JSON is the lossless form.
 */
export async function GET(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const auth = await resolveWordStudySession(supabase)
  if (!auth.ok) {
    return NextResponse.json(
      { success: false, error: auth.error },
      { status: auth.status, headers: { 'Cache-Control': 'no-store, private' } },
    )
  }

  const requestedFormat = request.nextUrl.searchParams.get('format') ?? 'markdown'
  if (!isWordStudyExportFormat(requestedFormat)) {
    return NextResponse.json(
      { success: false, error: 'Export as markdown or json.' },
      { status: 400, headers: { 'Cache-Control': 'no-store, private' } },
    )
  }
  const format: WordStudyExportFormat = requestedFormat

  const requestedSort = request.nextUrl.searchParams.get('sort') ?? 'alphabetical'
  if (!isWordStudySort(requestedSort)) {
    return NextResponse.json(
      { success: false, error: 'Unknown export order.' },
      { status: 400, headers: { 'Cache-Control': 'no-store, private' } },
    )
  }
  const sort: WordStudySort = requestedSort

  try {
    const entries = await listWordStudyEntries(auth.supabase, auth.user.id, sort)
    const exportedAt = new Date().toISOString()
    const body = wordStudyExportContent(format, entries, exportedAt)
    const filename = wordStudyExportFilename(format, exportedAt)

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type':
          format === 'json'
            ? 'application/json; charset=utf-8'
            : 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store, private',
        'X-Content-Type-Options': 'nosniff',
        Vary: 'Cookie',
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not build your export.',
      },
      { status: 500, headers: { 'Cache-Control': 'no-store, private' } },
    )
  }
}
