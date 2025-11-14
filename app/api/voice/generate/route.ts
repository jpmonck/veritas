/**
 * Voice Generation API
 * 
 * Converts text to speech using ElevenLabs Creative Platform
 * Supports podcast, devotional, sermon, and custom voice generation
 */

import { NextRequest, NextResponse } from 'next/server';
import { elevenLabsService } from '@/lib/services/elevenlabs-service';
import { logger } from '@/lib/logger';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';
import { DEFAULT_VOICE_ID } from '@/lib/constants/voice-options';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, type = 'default', voiceId, voiceSettings, sermonRunId } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Limit text length to prevent API abuse (ElevenLabs has limits)
    const maxLength = 20000; // characters
    if (text.length > maxLength) {
      return NextResponse.json(
        { error: `Text too long. Maximum ${maxLength} characters.` },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseService =
      supabaseUrl && supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey) : null;

    let effectiveVoiceId = voiceId as string | undefined;

    if (!effectiveVoiceId && sermonRunId && supabaseService) {
      try {
        const { data: run } = await supabaseService
          .from('sermon_runs')
          .select('user_id')
          .eq('id', sermonRunId)
          .single();

        if (run?.user_id) {
          const { data: profile } = await supabaseService
            .from('user_profiles')
            .select('preferred_voice_id')
            .eq('user_id', run.user_id)
            .single();

          if (profile?.preferred_voice_id) {
            effectiveVoiceId = profile.preferred_voice_id;
          }
        }
      } catch (lookupError) {
        logger.warn('Voice preference lookup failed:', lookupError);
      }
    }

    if (!effectiveVoiceId) {
      effectiveVoiceId = process.env.ELEVENLABS_DEFAULT_VOICE_ID || DEFAULT_VOICE_ID;
    }

    let audioBuffer: Buffer;

    // Generate audio based on type
    switch (type) {
      case 'podcast':
        audioBuffer = await elevenLabsService.generatePodcastAudio(text, effectiveVoiceId);
        break;
      case 'devotional':
        audioBuffer = await elevenLabsService.generateDevotionalAudio(text, effectiveVoiceId);
        break;
      case 'sermon':
        audioBuffer = await elevenLabsService.generateSermonAudio(text, effectiveVoiceId);
        break;
      default:
        audioBuffer = await elevenLabsService.textToSpeech(text, {
          voiceId: effectiveVoiceId,
          voiceSettings,
        });
    }

    // Return audio as base64 for easy frontend consumption
    const base64 = audioBuffer.toString('base64');
    
    const responsePayload: any = {
      success: true,
      audio: `data:audio/mpeg;base64,${base64}`,
      format: 'mp3',
      size: audioBuffer.length,
    };

    if (sermonRunId && supabaseService) {
      try {
        const audioHash = createHash('sha256').update(audioBuffer).digest('hex');
        const bucketId = 'sermon-audio';
        const filePath = `sermons/${sermonRunId}/${audioHash}.mp3`;

        try {
          await supabaseService.storage.createBucket(bucketId, { public: true });
        } catch (bucketError: any) {
          if (bucketError?.status !== 409) {
            logger.warn('Unable to ensure sermon audio bucket exists:', bucketError);
          }
        }

        const uploadResult = await supabaseService.storage
          .from(bucketId)
          .upload(filePath, audioBuffer, {
            contentType: 'audio/mpeg',
            upsert: true,
          });

        if (uploadResult.error) {
          throw uploadResult.error;
        }

        const {
          data: { publicUrl },
        } = supabaseService.storage.from(bucketId).getPublicUrl(filePath);

        await supabaseService
          .from('sermon_runs')
          .update({
            audio_content_hash: audioHash,
            audio_size: audioBuffer.length,
            audio_format: 'mp3',
            audio_url: publicUrl,
            updated_at: new Date().toISOString(),
          })
          .eq('id', sermonRunId);

        responsePayload.audioContentHash = audioHash;
        responsePayload.audioUrl = publicUrl;
      } catch (updateError) {
        logger.warn('Failed to persist sermon audio metadata:', updateError);
      }
    }

    return NextResponse.json(responsePayload);
  } catch (error: any) {
    logger.error('Voice generation error:', error);
    
    if (error.message?.includes('ELEVENLABS_API_KEY')) {
      return NextResponse.json(
        { 
          error: 'ElevenLabs API key not configured',
          message: 'Set ELEVENLABS_API_KEY in .env.local',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate voice',
        message: error.message || 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/voice/voices - Get available voices
 */
export async function GET(request: NextRequest) {
  try {
    const voices = await elevenLabsService.getVoices();
    
    return NextResponse.json({
      success: true,
      voices: voices.map((voice: any) => ({
        id: voice.voice_id,
        name: voice.name,
        category: voice.category,
        description: voice.description,
        preview_url: voice.preview_url,
      })),
    });
  } catch (error: any) {
    logger.error('Error fetching voices:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch voices',
        message: error.message || 'Unknown error',
      },
      { status: 500 }
    );
  }
}

