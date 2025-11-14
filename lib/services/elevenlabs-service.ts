/**
 * ElevenLabs Voice Service
 * 
 * Uses ElevenLabs Creative Platform API for text-to-speech conversion.
 * This service converts generated content (podcasts, devotionals, sermons) into audio.
 * 
 * NOTE: We use the Creative Platform (not Agents Platform) because we need:
 * - Text-to-speech conversion (TTS)
 * - Audio generation for content
 * - Not interactive voice agents
 * 
 * Features:
 * - Audio caching to prevent regenerating same content
 * - Saves ElevenLabs API credits
 * - Checks database cache before generating
 * 
 * API Documentation: https://elevenlabs.io/docs/api-reference/text-to-speech
 * Creative Platform: https://elevenlabs.io/creative-platform
 */

import { logger } from '@/lib/logger';
import { createHash } from 'crypto';
import { DEFAULT_VOICE_ID } from '@/lib/constants/voice-options';

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || '';
const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1';

export interface VoiceSettings {
  stability?: number; // 0.0-1.0, default 0.5
  similarity_boost?: number; // 0.0-1.0, default 0.75
  style?: number; // 0.0-1.0, default 0.0
  use_speaker_boost?: boolean; // default true
}

export interface TTSOptions {
  voiceId?: string; // Default voice ID if not specified
  modelId?: string; // 'eleven_multilingual_v2', 'eleven_turbo_v2', etc.
  voiceSettings?: VoiceSettings;
  outputFormat?: 'mp3_44100_128' | 'mp3_44100_192' | 'mp3_44100_224' | 'mp3_44100_256' | 'pcm_16000' | 'pcm_22050' | 'pcm_24000' | 'pcm_44100' | 'ulaw_8000';
}

export class ElevenLabsService {
  private readonly MAX_TTS_CHARACTERS = 4500;

  /**
   * Generate hash for content caching
   */
  private generateContentHash(text: string, options: TTSOptions): string {
    const hashInput = `${text}|${options.voiceId || 'default'}|${options.modelId || 'default'}|${JSON.stringify(options.voiceSettings || {})}`;
    return createHash('sha256').update(hashInput).digest('hex');
  }

  /**
   * Check cache for existing audio
   */
  private async getCachedAudio(contentHash: string): Promise<Buffer | null> {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        return null;
      }

      const supabase = createClient(supabaseUrl, supabaseKey);
      
      const { data, error } = await supabase
        .from('audio_cache')
        .select('audio_data_base64, last_accessed_at')
        .eq('content_hash', contentHash)
        .single();

      if (error || !data) {
        return null;
      }

      // Update last accessed timestamp
      await supabase
        .from('audio_cache')
        .update({ last_accessed_at: new Date().toISOString() })
        .eq('content_hash', contentHash);

      // Decode base64 audio
      const audioBuffer = Buffer.from(data.audio_data_base64, 'base64');
      logger.info(`✅ Audio cache hit for hash: ${contentHash.substring(0, 8)}...`);
      return audioBuffer;
    } catch (error) {
      logger.warn('Error checking audio cache:', error);
      return null;
    }
  }

  /**
   * Save audio to cache
   */
  private async saveToCache(
    contentHash: string,
    text: string,
    audioBuffer: Buffer,
    contentType: string,
    options: TTSOptions
  ): Promise<void> {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        return;
      }

      const supabase = createClient(supabaseUrl, supabaseKey);
      
      // Estimate duration (rough estimate: ~150 words per minute, ~5 chars per word)
      const estimatedDuration = Math.ceil((text.length / 5) / 150 * 60);

      await supabase
        .from('audio_cache')
        .upsert({
          content_hash: contentHash,
          text_content: text.substring(0, 1000), // Store first 1000 chars for reference
          audio_data_base64: audioBuffer.toString('base64'),
          audio_size: audioBuffer.length,
          content_type: contentType,
          voice_id: options.voiceId,
          model_id: options.modelId || 'eleven_multilingual_v2',
          duration_seconds: estimatedDuration,
        }, {
          onConflict: 'content_hash',
          ignoreDuplicates: false,
        });

      logger.info(`💾 Cached audio for hash: ${contentHash.substring(0, 8)}...`);
    } catch (error) {
      logger.warn('Error saving audio to cache:', error);
      // Don't throw - caching is optional
    }
  }

  /**
   * Convert text to speech
   * @param text - Text to convert to speech
   * @param options - TTS options (voice, model, settings)
   * @param contentType - Type of content (for caching)
   * @returns Audio buffer (MP3 by default)
   */
  async textToSpeech(text: string, options: TTSOptions = {}, contentType: string = 'default'): Promise<Buffer> {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY not configured. Set it in .env.local');
    }

    // Check cache first
    const contentHash = this.generateContentHash(text, options);
    const cached = await this.getCachedAudio(contentHash);
    if (cached) {
      return cached;
    }

    const voiceId = options.voiceId || this.getDefaultVoiceId();
    const modelId = options.modelId || 'eleven_multilingual_v2'; // Good for multiple languages
    const outputFormat = options.outputFormat || 'mp3_44100_192'; // High quality MP3

    try {
      const chunks = this.chunkTextForTts(text, this.MAX_TTS_CHARACTERS);
      const buffers: Buffer[] = [];

      for (let index = 0; index < chunks.length; index++) {
        const chunkText = chunks[index];
        const chunkBuffer = await this.synthesizeChunk(
          chunkText,
          voiceId,
          modelId,
          outputFormat,
          options,
          index,
          chunks.length,
        );
        buffers.push(chunkBuffer);
      }

      const audioBuffer = Buffer.concat(buffers);
      
      // Save to cache (async, don't wait)
      this.saveToCache(contentHash, text, audioBuffer, contentType, options).catch(err => {
        logger.warn('Failed to cache audio:', err);
      });
      
      return audioBuffer;
    } catch (error: any) {
      logger.error('ElevenLabs TTS error:', error);
      throw error;
    }
  }

  private chunkTextForTts(text: string, maxChars: number): string[] {
    const normalized = text.replace(/\r\n/g, '\n').trim();
    if (normalized.length <= maxChars) {
      return [normalized];
    }

    const chunks: string[] = [];
    let remaining = normalized;

    while (remaining.length > maxChars) {
      let sliceEnd = maxChars;
      const candidateBreaks = [
        remaining.lastIndexOf('\n\n', maxChars),
        remaining.lastIndexOf('. ', maxChars),
        remaining.lastIndexOf('! ', maxChars),
        remaining.lastIndexOf('? ', maxChars),
        remaining.lastIndexOf('; ', maxChars),
        remaining.lastIndexOf(' ', maxChars),
      ].filter((idx) => idx >= 0);

      if (candidateBreaks.length > 0) {
        const preferredBreak = Math.max(...candidateBreaks);
        if (preferredBreak > maxChars * 0.4) {
          sliceEnd = preferredBreak + 1;
        }
      }

      const chunk = remaining.slice(0, sliceEnd).trim();
      if (!chunk) {
        break;
      }

      chunks.push(chunk);
      remaining = remaining.slice(sliceEnd).trim();
    }

    if (remaining.length > 0) {
      chunks.push(remaining);
    }

    return chunks.length > 0 ? chunks : [normalized];
  }

  private async synthesizeChunk(
    text: string,
    voiceId: string,
    modelId: string,
    outputFormat: string,
    options: TTSOptions,
    chunkIndex: number,
    totalChunks: number,
  ): Promise<Buffer> {
    const response = await fetch(`${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: options.voiceSettings?.stability ?? 0.5,
          similarity_boost: options.voiceSettings?.similarity_boost ?? 0.75,
          style: options.voiceSettings?.style ?? 0.0,
          use_speaker_boost: options.voiceSettings?.use_speaker_boost ?? true,
        },
        output_format: outputFormat,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `ElevenLabs API error (chunk ${chunkIndex + 1}/${totalChunks}): ${response.status} - ${JSON.stringify(errorData)}`,
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  /**
   * Convert text to speech and return as base64 data URL
   * Useful for embedding audio in HTML or returning to frontend
   */
  async textToSpeechBase64(text: string, options: TTSOptions = {}): Promise<string> {
    const audioBuffer = await this.textToSpeech(text, options);
    const base64 = audioBuffer.toString('base64');
    return `data:audio/mpeg;base64,${base64}`;
  }

  /**
   * Get list of available voices
   */
  async getVoices(): Promise<any[]> {
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    try {
      const response = await fetch(`${ELEVENLABS_API_URL}/voices`, {
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch voices: ${response.status}`);
      }

      const data = await response.json();
      return data.voices || [];
    } catch (error: any) {
      logger.error('Error fetching voices:', error);
      throw error;
    }
  }

  /**
   * Get default voice ID
   * Prefers professional, clear voices suitable for religious content
   */
  private getDefaultVoiceId(): string {
    // Default to a professional male voice
    // User can override via options
    // Common professional voices:
    // - '21m00Tcm4TlvDq8ikWAM' (Rachel - professional female)
    // - 'pNInz6obpgDQGcFmaJgB' (Adam - professional male)
    // - 'EXAVITQu4vr4xnSDxMaL' (Bella - warm female)
    return process.env.ELEVENLABS_DEFAULT_VOICE_ID || DEFAULT_VOICE_ID;
  }

  /**
   * Generate podcast audio from script
   * Optimized settings for podcast narration
   */
  async generatePodcastAudio(script: string, voiceId?: string): Promise<Buffer> {
    return this.textToSpeech(script, {
      voiceId,
      modelId: 'eleven_multilingual_v2',
      outputFormat: 'mp3_44100_192',
      voiceSettings: {
        stability: 0.6, // Slightly more stable for podcast
        similarity_boost: 0.8,
        style: 0.2, // Slight style for engaging narration
        use_speaker_boost: true,
      },
    }, 'podcast');
  }

  /**
   * Generate devotional audio
   * Optimized settings for calm, reflective reading
   */
  async generateDevotionalAudio(text: string, voiceId?: string): Promise<Buffer> {
    return this.textToSpeech(text, {
      voiceId,
      modelId: 'eleven_multilingual_v2',
      outputFormat: 'mp3_44100_192',
      voiceSettings: {
        stability: 0.7, // Very stable for reflective content
        similarity_boost: 0.75,
        style: 0.1, // Subtle style
        use_speaker_boost: true,
      },
    }, 'devotional');
  }

  /**
   * Generate sermon audio
   * Optimized settings for engaging, dynamic preaching
   */
  async generateSermonAudio(text: string, voiceId?: string): Promise<Buffer> {
    return this.textToSpeech(text, {
      voiceId,
      modelId: 'eleven_multilingual_v2',
      outputFormat: 'mp3_44100_192',
      voiceSettings: {
        stability: 0.5, // Moderate stability for dynamic delivery
        similarity_boost: 0.8,
        style: 0.3, // More style for engaging delivery
        use_speaker_boost: true,
      },
    }, 'sermon');
  }
}

export const elevenLabsService = new ElevenLabsService();

