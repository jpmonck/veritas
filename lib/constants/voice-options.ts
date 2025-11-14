export interface VoiceOption {
  id: string
  label: string
  description: string
}

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'pNInz6obpgDQGcFmaJgB',
    label: 'Classic Orator',
    description: 'Warm, confident narration with pastoral presence.',
  },
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    label: 'Radiant Storyteller',
    description: 'Bright, expressive delivery ideal for illustrations.',
  },
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    label: 'Scholarly Guide',
    description: 'Clear, measured academic tone for teaching moments.',
  },
  {
    id: 'AZnzlk1XvdvUeBnXmlld',
    label: 'Gentle Shepherd',
    description: 'Soft, compassionate cadence suited for pastoral care.',
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    label: 'Dynamic Herald',
    description: 'Energetic, compelling delivery for visionary calls.',
  },
]

export const DEFAULT_VOICE_ID =
  process.env.NEXT_PUBLIC_DEFAULT_VOICE_ID || VOICE_OPTIONS[0]?.id || 'pNInz6obpgDQGcFmaJgB'


