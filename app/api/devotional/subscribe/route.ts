/**
 * Devotional Subscription Management
 * 
 * POST /api/devotional/subscribe - Subscribe or update preferences
 * DELETE /api/devotional/subscribe - Unsubscribe
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // Use the server-side Supabase client helper
    const supabase = await createServerSupabaseClient()
    
    if (!supabase) {
      return NextResponse.json({ 
        success: false,
        error: 'Supabase not configured' 
      }, { status: 500 })
    }

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Auth error:', userError)
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized. Please sign in.' 
      }, { status: 401 })
    }

    const body = await request.json()
    const {
      email,
      enabled = true,
      preferred_time = '08:00:00',
      timezone = 'America/New_York',
      preferred_translation = 'ESV',
      preferred_length = 'medium',
      preferred_style = 'devotional',
    } = body

    // Upsert subscription
    const { data, error } = await supabase
      .from('devotional_subscriptions')
      .upsert({
        user_id: user.id,
        email: email || user.email,
        enabled,
        preferred_time,
        timezone,
        preferred_translation,
        preferred_length,
        preferred_style,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      })
      .select()
      .single()

    if (error) {
      console.error('Subscription error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      subscription: data,
    })
  } catch (error: any) {
    console.error('Subscribe error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to subscribe' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Use the server-side Supabase client helper
    const supabase = await createServerSupabaseClient()
    
    if (!supabase) {
      return NextResponse.json({ 
        success: false,
        error: 'Supabase not configured' 
      }, { status: 500 })
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Auth error:', userError)
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized. Please sign in.' 
      }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('devotional_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single()

    // PGRST116 = "not found" - this is fine, means no subscription yet
    if (error && error.code !== 'PGRST116') {
      console.error('Subscription fetch error:', error)
      return NextResponse.json({ 
        success: false,
        error: error.message 
      }, { status: 500 })
    }

    // Return success even if no subscription (data will be null)
    return NextResponse.json({
      success: true,
      subscription: data || null,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch subscription' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Use the server-side Supabase client helper
    const supabase = await createServerSupabaseClient()
    
    if (!supabase) {
      return NextResponse.json({ 
        success: false,
        error: 'Supabase not configured' 
      }, { status: 500 })
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Auth error:', userError)
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized. Please sign in.' 
      }, { status: 401 })
    }

    const { error } = await supabase
      .from('devotional_subscriptions')
      .update({ enabled: false })
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to unsubscribe' },
      { status: 500 }
    )
  }
}

