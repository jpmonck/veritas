import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { signedAudioUrl } from '@/lib/services/sermon-audio-storage'

export const dynamic = 'force-dynamic'

/**
 * The caller's ten most recent sermon runs.
 *
 * `sermon_runs.audio_url` holds a signed URL that expires, so it is not trusted
 * on read. When a stored audio hash is present, a fresh signed URL is minted
 * from the deterministic object path; when it cannot be minted, `audioUrl` is
 * null and the reader is told the audio is unavailable rather than being given
 * a link that will 403.
 */
export async function GET(_: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 500 })
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('sermon_runs')
      .select('id, passage, duration, style, audience, main_point, created_at, audio_content_hash, audio_size, audio_format, audio_url')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const rows = (data ?? []) as Array<Record<string, any>>

    const sermons = await Promise.all(
      rows.map(async (row) => {
        const hash = typeof row.audio_content_hash === 'string' ? row.audio_content_hash.trim() : ''
        if (!hash) return { ...row, audio_url: null }

        const fresh = await signedAudioUrl(user.id, row.id, hash)
        // `fresh === null` means the object is gone or storage is unconfigured.
        // Passing the stored (expiring or expired) URL through would present a
        // dead link as playable audio.
        return { ...row, audio_url: fresh }
      }),
    )

    return NextResponse.json({ success: true, sermons })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to load recent sermons' },
      { status: 500 },
    )
  }
}
