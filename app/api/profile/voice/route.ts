import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { DEFAULT_VOICE_ID, VOICE_OPTIONS } from '@/lib/constants/voice-options'

const VoicePreferenceSchema = z.object({
  voiceId: z.string().min(1),
})

export async function GET() {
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
      .from('user_profiles')
      .select('preferred_voice_id')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const voiceId = data?.preferred_voice_id || DEFAULT_VOICE_ID
    return NextResponse.json({ success: true, voiceId, options: VOICE_OPTIONS })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to load voice preference' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { voiceId } = VoicePreferenceSchema.parse(body)

    const allowedVoiceIds = new Set(VOICE_OPTIONS.map((voice) => voice.id))
    if (!allowedVoiceIds.has(voiceId)) {
      return NextResponse.json({ success: false, error: 'Invalid voice selection' }, { status: 400 })
    }

    const { error } = await supabase
      .from('user_profiles')
      .upsert(
        {
          user_id: user.id,
          preferred_voice_id: voiceId,
        },
        { onConflict: 'user_id' },
      )

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, voiceId })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.flatten() },
        { status: 400 },
      )
    }

    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update voice preference' },
      { status: 500 },
    )
  }
}


