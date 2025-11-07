/**
 * Voice Generation API
 * 
 * Converts text to speech using ElevenLabs Creative Platform
 * Supports podcast, devotional, sermon, and custom voice generation
 */

import { NextRequest, NextResponse } from 'next/server';
import { elevenLabsService } from '@/lib/services/elevenlabs-service';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, type = 'default', voiceId, voiceSettings } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Limit text length to prevent API abuse (ElevenLabs has limits)
    const maxLength = 5000; // characters
    if (text.length > maxLength) {
      return NextResponse.json(
        { error: `Text too long. Maximum ${maxLength} characters.` },
        { status: 400 }
      );
    }

    let audioBuffer: Buffer;

    // Generate audio based on type
    switch (type) {
      case 'podcast':
        audioBuffer = await elevenLabsService.generatePodcastAudio(text, voiceId);
        break;
      case 'devotional':
        audioBuffer = await elevenLabsService.generateDevotionalAudio(text, voiceId);
        break;
      case 'sermon':
        audioBuffer = await elevenLabsService.generateSermonAudio(text, voiceId);
        break;
      default:
        audioBuffer = await elevenLabsService.textToSpeech(text, {
          voiceId,
          voiceSettings,
        });
    }

    // Return audio as base64 for easy frontend consumption
    const base64 = audioBuffer.toString('base64');
    
    return NextResponse.json({
      success: true,
      audio: `data:audio/mpeg;base64,${base64}`,
      format: 'mp3',
      size: audioBuffer.length,
    });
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

