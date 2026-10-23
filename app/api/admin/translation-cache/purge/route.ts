import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase credentials are not configured for translation cache admin routes.')
}

const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey)

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = (await request.json().catch(() => ({}))) as {
      id?: unknown
      ids?: unknown
    }
    const id = typeof body.id === 'string' ? body.id : null
    const ids = Array.isArray(body.ids)
      ? body.ids.filter((value: unknown): value is string => typeof value === 'string')
      : []

    const targets = id ? [id, ...ids.filter((item) => item !== id)] : ids

    if (targets.length === 0) {
      return NextResponse.json({ success: false, error: 'No cache entry ids provided.' }, { status: 400 })
    }

    const { error } = await adminClient.from('cached_translations').delete().in('id', targets)

    if (error) {
      logger.warn('Failed to purge cached translations', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    revalidatePath('/admin/cached-translations')

    return NextResponse.json({ success: true, deleted: targets.length })
  } catch (error) {
    logger.error('Translation cache purge error', error)
    const message = error instanceof Error ? error.message : 'Failed to purge translation cache.'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

