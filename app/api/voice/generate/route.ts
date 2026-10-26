/**
 * Voice Generation API
 *
 * Converts text to speech using ElevenLabs Creative Platform
 * Supports podcast, devotional, sermon, and custom voice generation
 *
 * The audio cache lives behind lib/services/elevenlabs-service.ts; this route
 * only decides the voice/content type and maps upstream failures to honest
 * HTTP statuses.
 *
 * AUTHORIZATION (POST):
 *   - Every generation requires a signed-in Supabase user. Generation is
 *     metered and still costs money, so there is no anonymous path.
 *   - A caller-supplied `sermonRunId` is verified against the caller with a
 *     USER-SCOPED client before the service-role client is created. Ownership
 *     is checked with `eq('user_id', user.id)`, so this code never reads another
 *     user's `sermon_runs.user_id`, never prefers another user's voice, and
 *     never uploads/updates for a run it does not own.
 *   - A run that does not exist and a run owned by someone else both return
 *     404. Returning 403 for "exists but not yours" would let an authenticated
 *     caller enumerate valid run ids, which is exactly the oracle the finding
 *     is about. The ownership query cannot distinguish them under RLS either.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  elevenLabsService,
  normalizeContentType,
  type VoiceSettings,
} from '@/lib/services/elevenlabs-service';
import { logger } from '@/lib/logger';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';
import { DEFAULT_VOICE_ID } from '@/lib/constants/voice-options';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const MAX_TEXT_LENGTH = 20000;
const MAX_SERMON_RUN_ID_LENGTH = 128;

/**
 * Generated sermon audio belongs to one user, so the bucket is private and the
 * route hands out a signed URL instead of a public object URL. The TTL is
 * deliberately bounded (7 days) because the URL is a bearer token and a link
 * copied out of the app should eventually stop working. This value is also
 * written to `sermon_runs.audio_url`, so it is a compatibility compromise - a
 * follow-up should mint fresh signed URLs when the recent-sermons list is read.
 */
const SERMON_AUDIO_BUCKET = 'sermon-audio';
const SERMON_AUDIO_SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7;

/**
 * ElevenLabs voice ids are opaque alphanumerics. Validating the shape here
 * keeps a client-supplied string out of the URL path and out of the cache-key
 * preimage in any form the service did not expect.
 */
const VOICE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function isVoiceId(value: unknown): value is string {
  return typeof value === 'string' && VOICE_ID_PATTERN.test(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) return null;

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Ensure the bucket exists and is private. `createBucket` is a no-op on an
 * existing bucket, so a bucket created by the old route (public: true) is
 * tightened with `updateBucket`. If the project denies bucket mutation, the
 * route still works because signed URLs are valid for private *and* public
 * buckets; the caller must apply the SQL documented in the final report.
 */
let sermonAudioBucketEnsured = false;

type ServiceRoleClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

async function ensurePrivateSermonAudioBucket(
  service: ServiceRoleClient,
): Promise<void> {
  if (sermonAudioBucketEnsured) return;

  const created = await service.storage.createBucket(SERMON_AUDIO_BUCKET, {
    public: false,
  });

  if (!created.error) {
    sermonAudioBucketEnsured = true;
    return;
  }

  const updated = await service.storage.updateBucket(SERMON_AUDIO_BUCKET, {
    public: false,
  });

  if (updated.error) {
    logger.warn(
      'Unable to make the sermon audio bucket private; signed URLs will still be used:',
      updated.error,
    );
    return;
  }

  sermonAudioBucketEnsured = true;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authentication first: no anonymous generation path exists.
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase is not configured' },
        { status: 500 },
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 },
      );
    }

    // 2. Parse and validate the request.
    const body = await request.json().catch(() => null);

    if (!isPlainObject(body)) {
      return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 });
    }

    const { text, type = 'default', voiceId, voiceSettings, sermonRunId } = body;

    if (typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Limit text length to prevent API abuse (ElevenLabs has limits)
    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { error: `Text too long. Maximum ${MAX_TEXT_LENGTH} characters.` },
        { status: 400 }
      );
    }

    if (voiceId !== undefined && voiceId !== null && !isVoiceId(voiceId)) {
      return NextResponse.json(
        { error: 'voiceId must be an ElevenLabs voice id (letters, digits, - or _, max 64)' },
        { status: 400 }
      );
    }

    if (sermonRunId !== undefined && sermonRunId !== null && typeof sermonRunId !== 'string') {
      return NextResponse.json(
        { error: 'sermonRunId must be a string' },
        { status: 400 }
      );
    }

    const runId =
      typeof sermonRunId === 'string' && sermonRunId.trim().length > 0
        ? sermonRunId.trim()
        : null;

    if (runId && runId.length > MAX_SERMON_RUN_ID_LENGTH) {
      return NextResponse.json(
        { error: 'sermonRunId is too long' },
        { status: 400 }
      );
    }

    // 3. Ownership. This is the ONLY read of sermon_runs on the request path,
    // and it is filtered by the caller's id. A missing row and another user's
    // row are the same answer, so the response cannot be used to probe ids.
    if (runId) {
      const { data: ownedRun, error: ownershipError } = await supabase
        .from('sermon_runs')
        .select('id')
        .eq('id', runId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (ownershipError) {
        logger.error('Failed to verify sermon run ownership:', ownershipError);
        return NextResponse.json(
          { success: false, error: 'Unable to verify sermon run ownership.' },
          { status: 500 },
        );
      }

      if (!ownedRun) {
        return NextResponse.json(
          { success: false, error: 'Sermon run not found.' },
          { status: 404 },
        );
      }
    }

    // Unknown types are stored/served as 'default' rather than written through
    // to the database, which only documents podcast/devotional/sermon/default.
    const contentType = normalizeContentType(type);

    let effectiveVoiceId = isVoiceId(voiceId) ? voiceId : undefined;

    // Prefer the signed-in caller's own voice. This is now read with the
    // user-scoped client (and RLS on user_profiles), never with the service
    // role, and it works with or without a sermonRunId.
    if (!effectiveVoiceId) {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('preferred_voice_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profileError) {
        logger.warn('Voice preference lookup failed:', profileError);
      } else if (profile?.preferred_voice_id && isVoiceId(profile.preferred_voice_id)) {
        effectiveVoiceId = profile.preferred_voice_id;
      }
    }

    if (!effectiveVoiceId) {
      effectiveVoiceId = process.env.ELEVENLABS_DEFAULT_VOICE_ID || DEFAULT_VOICE_ID;
    }

    let audioBuffer: Buffer;

    // Generate audio based on type. The content type is part of the cache key,
    // so the branch that produced the bytes and the row's metadata agree.
    switch (contentType) {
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
          // Shape-checked here; the service resolves each setting to a typed,
          // clamped value before it is sent or hashed.
          voiceSettings: isPlainObject(voiceSettings)
            ? (voiceSettings as VoiceSettings)
            : undefined,
        }, contentType);
    }

    // Return audio as base64 for easy frontend consumption
    const base64 = audioBuffer.toString('base64');

    const responsePayload: any = {
      success: true,
      audio: `data:audio/mpeg;base64,${base64}`,
      format: 'mp3',
      size: audioBuffer.length,
    };

    // 4. Persistence. Only reached after the ownership check above, and only
    // for a run id the caller owns. The update is filtered by user_id as a
    // second guard in case the service-role client ever bypasses a mistake.
    if (runId) {
      const service = createServiceRoleClient();

      if (!service) {
        logger.warn('Sermon audio was generated but SUPABASE_SERVICE_ROLE_KEY is not configured; metadata was not persisted.');
        return NextResponse.json(responsePayload);
      }

      try {
        const audioHash = createHash('sha256').update(audioBuffer).digest('hex');
        // The first path segment is the owner, so a storage policy can enforce
        // `(storage.foldername(name))[1] = auth.uid()::text` if this route is
        // later moved to the user-scoped storage client.
        const filePath = `${user.id}/sermons/${runId}/${audioHash}.mp3`;

        await ensurePrivateSermonAudioBucket(service);

        const uploadResult = await service.storage
          .from(SERMON_AUDIO_BUCKET)
          .upload(filePath, audioBuffer, {
            contentType: 'audio/mpeg',
            upsert: true,
          });

        if (uploadResult.error) {
          throw uploadResult.error;
        }

        // A signed URL works for both private and public buckets, so the route
        // does not depend on the bucket mutation above having succeeded.
        const signedUrlResult = await service.storage
          .from(SERMON_AUDIO_BUCKET)
          .createSignedUrl(filePath, SERMON_AUDIO_SIGNED_URL_TTL_SECONDS);

        if (signedUrlResult.error || !signedUrlResult.data?.signedUrl) {
          throw signedUrlResult.error ?? new Error('Signed URL was not returned');
        }

        const audioUrl = signedUrlResult.data.signedUrl;

        const { error: updateError } = await service
          .from('sermon_runs')
          .update({
            audio_content_hash: audioHash,
            audio_size: audioBuffer.length,
            audio_format: 'mp3',
            audio_url: audioUrl,
            updated_at: new Date().toISOString(),
          })
          .eq('id', runId)
          .eq('user_id', user.id);

        if (updateError) {
          throw updateError;
        }

        responsePayload.audioContentHash = audioHash;
        responsePayload.audioUrl = audioUrl;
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

    // An upstream failure is not a server bug. Reporting 429 as 429 (and other
    // provider errors as 502) lets clients retry correctly instead of treating
    // a provider outage as this app's internal error.
    const upstreamStatus = typeof error?.status === 'number' ? error.status : undefined;

    if (upstreamStatus === 429) {
      return NextResponse.json(
        {
          error: 'Voice provider rate limit reached',
          message: 'ElevenLabs is rate limiting this account. Retry shortly.',
        },
        { status: 429, headers: { 'Retry-After': '30' } }
      );
    }

    if (upstreamStatus === 401 || upstreamStatus === 403) {
      logger.error('ElevenLabs rejected the configured API key');
      return NextResponse.json(
        { error: 'Voice provider rejected the configured credentials' },
        { status: 502 }
      );
    }

    if (upstreamStatus && upstreamStatus >= 400) {
      return NextResponse.json(
        {
          error: 'Voice provider request failed',
          message: `ElevenLabs returned ${upstreamStatus}`,
        },
        { status: 502 }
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
 *
 * Public catalogue read: no user data and no write. Rate-limited by the proxy's
 * `voice-catalog` policy.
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
